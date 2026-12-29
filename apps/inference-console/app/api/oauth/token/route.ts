import { NextResponse } from 'next/server';
import { partnerAccountProvisioningConfigured, partnerAccountProvisioningEnabled } from '@/lib/server/config';
import { hashOpaqueId } from '@/lib/server/crypto';
import { inferenceDb } from '@/lib/server/database';
import {
  createOpaqueMcpAccessToken,
  oauthJsonError,
  pkceMatches,
  readBoundedForm,
} from '@/lib/server/project-oauth';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  if (!partnerAccountProvisioningConfigured()) {
    return oauthJsonError('temporarily_unavailable', 503, 'Project MCP access is disabled');
  }
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/x-www-form-urlencoded')) {
    return oauthJsonError('invalid_request', 415, 'Form content type is required');
  }
  let form: URLSearchParams;
  try {
    form = await readBoundedForm(request);
  } catch {
    return oauthJsonError('invalid_request', 400);
  }
  const grantType = form.get('grant_type');
  const clientId = form.get('client_id') ?? '';
  const redirectUri = form.get('redirect_uri') ?? '';
  const code = form.get('code') ?? '';
  const verifier = form.get('code_verifier') ?? '';
  const resource = form.get('resource') ?? '';
  if (grantType !== 'authorization_code' || !/^mcp_[A-Za-z0-9_-]{32}$/.test(clientId) || !code || code.length > 128 || !redirectUri || !resource) {
    return oauthJsonError('invalid_request', 400);
  }

  const db = inferenceDb();
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const lookup = await client.query<{
      client_id: string;
      account_id: string;
      project_id: string;
      redirect_uri: string;
      project_slug: string;
      resource: string;
      code_challenge: string;
      scopes: string[];
      consumed_at: Date | null;
    }>(
      `SELECT c.client_id, c.account_id, a.project_id, p.slug AS project_slug, c.redirect_uri, c.resource,
              c.code_challenge, c.scopes, c.consumed_at
       FROM inference_relay.project_mcp_authorization_codes c
       JOIN inference_relay.project_accounts a ON a.account_id = c.account_id
         AND a.status = 'active' AND a.must_change_password = false
       JOIN inference_relay.projects p ON p.project_id = a.project_id AND p.status = 'active' AND p.project_kind = 'partner'
         AND p.partner_approval_reference IS NOT NULL AND length(btrim(p.partner_approval_reference)) > 0
      WHERE c.code_hash = $1 AND c.client_id = $2 AND c.expires_at > now()
       FOR UPDATE OF c`,
      [hashOpaqueId(code), clientId],
    );
    const authorization = lookup.rows[0];
    if (authorization && !partnerAccountProvisioningEnabled(authorization.project_slug)) {
      await client.query('ROLLBACK');
      return oauthJsonError('temporarily_unavailable', 503, 'Project MCP access is disabled');
    }
    if (
      !authorization || authorization.consumed_at ||
      authorization.redirect_uri !== redirectUri || authorization.resource !== resource ||
      !pkceMatches(verifier, authorization.code_challenge)
    ) {
      await client.query('ROLLBACK');
      return oauthJsonError('invalid_grant', 400);
    }

    const token = createOpaqueMcpAccessToken();
    const inserted = await client.query(
      `INSERT INTO inference_relay.project_mcp_access_tokens
         (token_hash, client_id, account_id, project_id, resource, scopes, expires_at)
       SELECT $1, $2, a.account_id, a.project_id, $3, $4, now() + interval '1 hour'
       FROM inference_relay.project_accounts a
       JOIN inference_relay.projects p ON p.project_id = a.project_id
       WHERE a.account_id = $5 AND a.status = 'active' AND p.status = 'active' AND p.project_kind = 'partner'`,
      [hashOpaqueId(token), authorization.client_id, authorization.resource, authorization.scopes, authorization.account_id],
    );
    if (inserted.rowCount !== 1) throw new Error('Project account is not active');
    const touchedClient = await client.query(
      `UPDATE inference_relay.project_mcp_clients SET last_used_at = now() WHERE client_id = $1`,
      [authorization.client_id],
    );
    if (touchedClient.rowCount !== 1) throw new Error('MCP client is not registered');
    const consumed = await client.query(
      `UPDATE inference_relay.project_mcp_authorization_codes
       SET consumed_at = now() WHERE code_hash = $1 AND consumed_at IS NULL`,
      [hashOpaqueId(code)],
    );
    if (consumed.rowCount !== 1) throw new Error('Authorization code was already used');
    await client.query('COMMIT');
    return NextResponse.json({
      access_token: token,
      token_type: 'Bearer',
      expires_in: 3600,
      scope: authorization.scopes.join(' '),
      resource: authorization.resource,
    }, { headers: { 'cache-control': 'no-store', pragma: 'no-cache' } });
  } catch {
    await client.query('ROLLBACK').catch(() => undefined);
    return oauthJsonError('server_error', 503);
  } finally {
    client.release();
  }
}
