import { NextResponse } from 'next/server';
import { consoleOrigin, inferenceMcpIssuerUrl } from '@/lib/server/config';
import { hashOpaqueId } from '@/lib/server/crypto';
import { inferenceDb } from '@/lib/server/database';
import {
  createOpaqueMcpCode,
  oauthJsonError,
  readBoundedForm,
  validateAuthorizationRequest,
} from '@/lib/server/project-oauth';
import {
  requestHasProjectOrigin,
  resolveProjectAccountSession,
} from '@/lib/server/project-auth';
import { safeEqualText } from '@/lib/server/request-security';

export const runtime = 'nodejs';

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!);
}

function loginRedirect(continueTo: string): NextResponse {
  const loginUrl = new URL('/', consoleOrigin());
  loginUrl.searchParams.set('project_login', '1');
  loginUrl.searchParams.set('continue', continueTo);
  return NextResponse.redirect(loginUrl, 302);
}

function callbackError(redirectUri: string, state: string, error: string): NextResponse {
  const callback = new URL(redirectUri);
  callback.searchParams.set('error', error);
  callback.searchParams.set('state', state);
  callback.searchParams.set('iss', inferenceMcpIssuerUrl());
  return NextResponse.redirect(callback, 302);
}

function consentHtml(input: {
  clientId: string;
  clientName: string;
  redirectUri: string;
  resource: string;
  codeChallenge: string;
  state: string;
  scopes: string[];
  csrfToken: string;
  username: string;
  projectName: string;
}): string {
  const fields = {
    response_type: 'code',
    client_id: input.clientId,
    redirect_uri: input.redirectUri,
    resource: input.resource,
    code_challenge: input.codeChallenge,
    code_challenge_method: 'S256',
    scope: input.scopes.join(' '),
    state: input.state,
  };
  const hidden = Object.entries(fields).map(([name, value]) => `<input type="hidden" name="${name}" value="${escapeHtml(value)}">`).join('');
  let redirectOrigin = 'Unknown';
  try { redirectOrigin = new URL(input.redirectUri).origin; } catch { /* validateAuthorizationRequest already rejects this */ }
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Authorize MCP access</title><style>body{font:16px system-ui,sans-serif;max-width:36rem;margin:10vh auto;padding:1.5rem;color:#17211c;background:#f4f7f5}main{background:#fff;border:1px solid #d5ded8;border-radius:1rem;padding:2rem}p,li{line-height:1.55;color:#52615a}button{border:0;border-radius:.6rem;padding:.8rem 1.1rem;font:inherit;cursor:pointer}button[value=approve]{background:#078254;color:#fff}button[value=deny]{background:#e9efeb;color:#17211c}footer{display:flex;gap:.8rem;margin-top:1.5rem}</style></head><body><main><h1>Authorize MCP connection</h1><p><strong>${escapeHtml(input.clientName)}</strong> wants to connect to the <strong>${escapeHtml(input.projectName)}</strong> inference project as <strong>${escapeHtml(input.username)}</strong>.</p><p>Client ID: <code>${escapeHtml(input.clientId)}</code><br>Callback origin: <code>${escapeHtml(redirectOrigin)}</code></p><p>Requested access:</p><ul>${input.scopes.map((scope) => `<li>${escapeHtml(scope)}</li>`).join('')}</ul><p>The client can perform only the actions listed above. A project API key value is returned only when a key is created.</p><form method="post" action="/api/oauth/authorize">${hidden}<input type="hidden" name="csrf" value="${escapeHtml(input.csrfToken)}"><footer><button name="consent" value="approve">Authorize</button><button name="consent" value="deny">Cancel</button></footer></form></main></body></html>`;
}

export async function GET(request: Request) {
  let authorization;
  try {
    authorization = await validateAuthorizationRequest(new URL(request.url));
  } catch {
    return oauthJsonError('server_error', 503);
  }
  if (!authorization) return oauthJsonError('invalid_request', 400);
  const session = await resolveProjectAccountSession(request).catch(() => null);
  if (!session) return loginRedirect(request.url);
  if (session.mustChangePassword) {
    const dashboard = new URL('/', consoleOrigin());
    dashboard.searchParams.set('continue', request.url);
    return NextResponse.redirect(dashboard, 302);
  }

  const project = await inferenceDb().query<{ display_name: string }>(
    `SELECT display_name FROM inference_relay.projects p
     JOIN inference_relay.project_accounts a ON a.project_id = p.project_id
     WHERE a.account_id = $1 AND a.status = 'active' AND p.status = 'active' LIMIT 1`,
    [session.accountId],
  );
  const html = consentHtml({
    ...authorization,
    csrfToken: session.csrfToken,
    username: session.username,
    projectName: project.rows[0]?.display_name ?? session.projectName,
  });
  return new Response(html, {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'no-referrer',
    },
  });
}

export async function POST(request: Request) {
  if (!requestHasProjectOrigin(request)) return oauthJsonError('invalid_request', 403, 'Origin is not allowed');
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/x-www-form-urlencoded')) {
    return oauthJsonError('invalid_request', 415, 'Form content type is required');
  }
  let form: URLSearchParams;
  try {
    form = await readBoundedForm(request);
  } catch {
    return oauthJsonError('invalid_request', 400);
  }
  const session = await resolveProjectAccountSession(request).catch(() => null);
  if (!session) return oauthJsonError('login_required', 401);
  if (session.mustChangePassword) return oauthJsonError('invalid_request', 403, 'Change the initial project password before authorizing MCP access');
  const csrf = form.get('csrf') ?? '';
  if (!safeEqualText(csrf, session.csrfToken)) {
    return oauthJsonError('invalid_request', 403, 'CSRF validation failed');
  }

  const authorizationUrl = new URL('/api/oauth/authorize', request.url);
  for (const key of ['response_type', 'client_id', 'redirect_uri', 'resource', 'code_challenge', 'code_challenge_method', 'scope', 'state']) {
    const value = form.get(key);
    if (value !== null) authorizationUrl.searchParams.set(key, value);
  }
  let authorization;
  try {
    authorization = await validateAuthorizationRequest(authorizationUrl);
  } catch {
    return oauthJsonError('server_error', 503);
  }
  if (!authorization) return oauthJsonError('invalid_request', 400);
  const consent = form.get('consent');
  if (consent === 'deny') return callbackError(authorization.redirectUri, authorization.state, 'access_denied');
  if (consent !== 'approve') return oauthJsonError('invalid_request', 400);

  const code = createOpaqueMcpCode();
  const db = inferenceDb();
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const touchedClient = await client.query(
      `UPDATE inference_relay.project_mcp_clients SET last_used_at = now() WHERE client_id = $1`,
      [authorization.clientId],
    );
    if (touchedClient.rowCount !== 1) throw new Error('MCP client is not registered');
    const inserted = await client.query(
      `INSERT INTO inference_relay.project_mcp_authorization_codes
         (code_hash, client_id, account_id, redirect_uri, resource, code_challenge, scopes, state, expires_at)
       SELECT $1, $2, a.account_id, $3, $4, $5, $6, $7, now() + interval '5 minutes'
       FROM inference_relay.project_accounts a
       JOIN inference_relay.projects p ON p.project_id = a.project_id
       WHERE a.account_id = $8 AND a.status = 'active' AND p.status = 'active' AND p.project_kind = 'partner'`,
      [hashOpaqueId(code), authorization.clientId, authorization.redirectUri, authorization.resource, authorization.codeChallenge, authorization.scopes, authorization.state, session.accountId],
    );
    if (inserted.rowCount !== 1) throw new Error('Project is not active');
    const audit = await client.query(
      `INSERT INTO inference_relay.audit_events
         (actor_project_account_id, action, target_type, target_id, safe_metadata)
       VALUES ($1, 'project_mcp.authorized', 'mcp_client', $2,
               jsonb_build_object('scopes', $3::text[]))`,
      [session.accountId, authorization.clientId, authorization.scopes],
    );
    if (audit.rowCount !== 1) throw new Error('Audit record failed');
    await client.query('COMMIT');
  } catch {
    await client.query('ROLLBACK').catch(() => undefined);
    return oauthJsonError('server_error', 503);
  } finally {
    client.release();
  }
  const callback = new URL(authorization.redirectUri);
  callback.searchParams.set('code', code);
  callback.searchParams.set('state', authorization.state);
  callback.searchParams.set('iss', inferenceMcpIssuerUrl());
  return NextResponse.redirect(callback, 302);
}
