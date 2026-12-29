import { randomBytes } from 'node:crypto';
import { NextResponse } from 'next/server';
import { readBoundedJson } from '@/lib/server/admin-http';
import { partnerAccountProvisioningEnabled } from '@/lib/server/config';
import { inferenceDb } from '@/lib/server/database';
import { safeRedirectUri } from '@/lib/server/project-oauth';

export const runtime = 'nodejs';

function cleanText(value: unknown, maximum: number): string | null {
  if (typeof value !== 'string') return null;
  const cleaned = value.trim();
  return cleaned.length > 0 && cleaned.length <= maximum && !/[\r\n\u0000]/.test(cleaned) ? cleaned : null;
}

export async function POST(request: Request) {
  if (!partnerAccountProvisioningEnabled()) {
    return NextResponse.json({ error: 'Partner MCP registration is disabled until the production security gates are cleared' }, { status: 503, headers: { 'cache-control': 'no-store' } });
  }
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return NextResponse.json({ error: 'invalid_client_metadata' }, { status: 400, headers: { 'cache-control': 'no-store' } });
  }
  let input: {
    client_name?: unknown;
    redirect_uris?: unknown;
    grant_types?: unknown;
    response_types?: unknown;
    token_endpoint_auth_method?: unknown;
  };
  try {
    input = await readBoundedJson(request, 16_384) as typeof input;
  } catch {
    return NextResponse.json({ error: 'invalid_client_metadata' }, { status: 400, headers: { 'cache-control': 'no-store' } });
  }
  const clientName = cleanText(input.client_name, 120);
  const rawRedirects = input.redirect_uris;
  if (
    !clientName ||
    !Array.isArray(rawRedirects) || rawRedirects.length < 1 || rawRedirects.length > 10 ||
    (input.token_endpoint_auth_method !== undefined && input.token_endpoint_auth_method !== 'none') ||
    (input.grant_types !== undefined && (!Array.isArray(input.grant_types) || input.grant_types.length !== 1 || input.grant_types[0] !== 'authorization_code')) ||
    (input.response_types !== undefined && (!Array.isArray(input.response_types) || input.response_types.length !== 1 || input.response_types[0] !== 'code'))
  ) return NextResponse.json({ error: 'invalid_client_metadata' }, { status: 400, headers: { 'cache-control': 'no-store' } });

  const redirectUris = rawRedirects.map(safeRedirectUri);
  if (redirectUris.some((uri) => !uri) || new Set(redirectUris).size !== redirectUris.length) {
    return NextResponse.json({ error: 'invalid_redirect_uri' }, { status: 400, headers: { 'cache-control': 'no-store' } });
  }
  const clientId = `mcp_${randomBytes(24).toString('base64url')}`;
  try {
    await inferenceDb().query(
      `INSERT INTO inference_relay.project_mcp_clients (client_id, client_name, redirect_uris)
       VALUES ($1, $2, $3)`,
      [clientId, clientName, redirectUris],
    );
  } catch {
    return NextResponse.json({ error: 'server_error' }, { status: 503, headers: { 'cache-control': 'no-store' } });
  }
  return NextResponse.json({
    client_id: clientId,
    client_name: clientName,
    redirect_uris: redirectUris,
    grant_types: ['authorization_code'],
    response_types: ['code'],
    token_endpoint_auth_method: 'none',
  }, { status: 201, headers: { 'cache-control': 'no-store' } });
}
