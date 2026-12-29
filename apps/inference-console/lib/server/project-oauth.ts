import { NextResponse } from 'next/server';
import { inferenceMcpIssuerUrl, inferenceMcpResourceUrl } from './config';
import { inferenceDb } from './database';
import { safeRedirectUri } from './project-oauth-crypto';
import type { McpInferenceScope, ValidAuthorizationRequest } from './types/ProjectOAuth.types';
export { createOpaqueMcpAccessToken, createOpaqueMcpCode, pkceChallenge, pkceMatches, safeRedirectUri } from './project-oauth-crypto';

export const MCP_INFERENCE_SCOPES = [
  'inference:models:read',
  'inference:keys:read',
  'inference:keys:manage',
] as const;

export async function readBoundedForm(request: Request, maximumBytes = 16_384): Promise<URLSearchParams> {
  const declared = Number(request.headers.get('content-length') ?? 0);
  if (Number.isFinite(declared) && declared > maximumBytes) throw new Error('Request body is too large');
  if (!request.body) throw new Error('Request body is required');
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maximumBytes) {
      await reader.cancel();
      throw new Error('Request body is too large');
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new URLSearchParams(new TextDecoder().decode(bytes));
}

function cleanState(value: string | null): string | null {
  return value && value.length <= 512 && /^[A-Za-z0-9._~-]+$/.test(value) ? value : null;
}

export async function validateAuthorizationRequest(url: URL): Promise<ValidAuthorizationRequest | null> {
  const clientId = url.searchParams.get('client_id') ?? '';
  const redirectUri = safeRedirectUri(url.searchParams.get('redirect_uri'));
  const resource = url.searchParams.get('resource') ?? '';
  const codeChallenge = url.searchParams.get('code_challenge') ?? '';
  const state = cleanState(url.searchParams.get('state'));
  const rawScopes = (url.searchParams.get('scope') ?? '').split(/\s+/).filter(Boolean);
  const scopes = [...new Set(rawScopes)].filter((scope): scope is McpInferenceScope =>
    MCP_INFERENCE_SCOPES.includes(scope as McpInferenceScope),
  );
  if (
    url.searchParams.get('response_type') !== 'code' ||
    !/^mcp_[A-Za-z0-9_-]{32}$/.test(clientId) ||
    !redirectUri ||
    resource !== inferenceMcpResourceUrl() ||
    !/^[A-Za-z0-9_-]{43}$/.test(codeChallenge) ||
    url.searchParams.get('code_challenge_method') !== 'S256' ||
    !state ||
    scopes.length !== rawScopes.length ||
    scopes.length < 1
  ) return null;

  const result = await inferenceDb().query<{ client_name: string; redirect_uris: string[] }>(
    `SELECT client_name, redirect_uris FROM inference_relay.project_mcp_clients WHERE client_id = $1 LIMIT 1`,
    [clientId],
  );
  const client = result.rows[0];
  if (!client || !client.redirect_uris.includes(redirectUri)) return null;
  return { clientId, clientName: client.client_name, redirectUri, resource, codeChallenge, state, scopes };
}

export function oauthJsonError(error: string, status: number, description?: string): NextResponse {
  return NextResponse.json({ error, ...(description ? { error_description: description } : {}) }, {
    status,
    headers: { 'cache-control': 'no-store', pragma: 'no-cache' },
  });
}

