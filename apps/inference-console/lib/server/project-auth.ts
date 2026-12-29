import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { isIP } from 'node:net';
import { inferenceDb } from './database';
import { csrfTokenForSession, hashOpaqueId } from './crypto';
import {
  inferenceMcpResourceUrl,
  isProduction,
  partnerAccountProvisioningConfigured,
  partnerAccountProvisioningEnabled,
  partnerAccountProvisioningProjectSlugs,
  sessionEncryptionKey,
} from './config';
import { parseInferenceBearer } from './inference-api-utils';
import { exactOriginMatches, readCookieValue } from './request-security';
export { checkUnknownProjectPassword, hashProjectPassword, verifyProjectPassword } from './project-password';
import type { ProjectAccountSession } from './types/ProjectAuth.types';

export function projectSessionCookieName(): string {
  return isProduction() ? '__Host-hashpass-inference-project' : 'hashpass-inference-project';
}

export function projectAccountSessionCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: isProduction(),
    sameSite: 'lax' as const,
    path: '/',
    maxAge,
  };
}

function loginUsernameHash(username: string): string {
  return createHmac('sha256', sessionEncryptionKey())
    .update(`hashpass-inference-login:${username}`)
    .digest('hex');
}

function passwordResetIdentifierHash(identifier: string): string {
  return createHmac('sha256', sessionEncryptionKey())
    .update(`hashpass-inference-password-reset:${identifier}`)
    .digest('hex');
}

export function projectLoginSourceHash(request: Request): string {
  const candidate = request.headers.get('x-real-ip')?.trim() ?? '';
  const sourceAddress = isIP(candidate) ? candidate : 'unknown';
  return createHmac('sha256', sessionEncryptionKey())
    .update(`hashpass-inference-login-source:${sourceAddress}`)
    .digest('hex');
}

export async function projectLoginLocked(username: string, sourceHash: string): Promise<boolean> {
  const result = await inferenceDb().query<{ locked: boolean }>(
    `SELECT COALESCE(locked_until > now(), false) AS locked
     FROM inference_relay.project_login_attempts WHERE username_hash = $1 AND source_hash = $2 LIMIT 1`,
    [loginUsernameHash(username), sourceHash],
  );
  return result.rows[0]?.locked === true;
}

export async function recordProjectLoginFailure(username: string, sourceHash: string): Promise<void> {
  await inferenceDb().query(
    `INSERT INTO inference_relay.project_login_attempts
       (username_hash, source_hash, failed_attempts, window_started_at, locked_until, updated_at)
     VALUES ($1, $2, 1, now(), NULL, now())
     ON CONFLICT (username_hash, source_hash) DO UPDATE SET
       failed_attempts = CASE
         WHEN inference_relay.project_login_attempts.window_started_at <= now() - interval '15 minutes' THEN 1
         ELSE LEAST(inference_relay.project_login_attempts.failed_attempts + 1, 8)
       END,
       window_started_at = CASE
         WHEN inference_relay.project_login_attempts.window_started_at <= now() - interval '15 minutes' THEN now()
         ELSE inference_relay.project_login_attempts.window_started_at
       END,
       locked_until = CASE
         WHEN inference_relay.project_login_attempts.window_started_at <= now() - interval '15 minutes' THEN NULL
         WHEN inference_relay.project_login_attempts.failed_attempts + 1 >= 8 THEN now() + interval '15 minutes'
         ELSE inference_relay.project_login_attempts.locked_until
       END,
       updated_at = now()`,
    [loginUsernameHash(username), sourceHash],
  );
}

export async function clearProjectLoginFailures(username: string, sourceHash: string): Promise<void> {
  await inferenceDb().query(
    'DELETE FROM inference_relay.project_login_attempts WHERE username_hash = $1 AND source_hash = $2',
    [loginUsernameHash(username), sourceHash],
  );
}

export async function reserveProjectPasswordResetRequest(identifier: string, sourceHash: string): Promise<boolean> {
  const result = await inferenceDb().query<{ allowed: boolean }>(
    `INSERT INTO inference_relay.project_password_reset_attempts
       (identifier_hash, source_hash, request_count, window_started_at, updated_at)
     VALUES ($1, $2, 1, now(), now())
     ON CONFLICT (identifier_hash, source_hash) DO UPDATE SET
       request_count = CASE
         WHEN inference_relay.project_password_reset_attempts.window_started_at <= now() - interval '15 minutes' THEN 1
         ELSE LEAST(inference_relay.project_password_reset_attempts.request_count + 1, 4)
       END,
       window_started_at = CASE
         WHEN inference_relay.project_password_reset_attempts.window_started_at <= now() - interval '15 minutes' THEN now()
         ELSE inference_relay.project_password_reset_attempts.window_started_at
       END,
       updated_at = now()
     RETURNING request_count <= 3 AS allowed`,
    [passwordResetIdentifierHash(identifier), sourceHash],
  );
  return result.rows[0]?.allowed === true;
}

export async function createProjectAccountSession(accountId: string): Promise<ProjectAccountSession | null> {
  const sessionId = randomBytes(32).toString('base64url');
  const result = await inferenceDb().query<{
    account_id: string;
    username: string;
    project_id: string;
    project_slug: string;
    project_name: string;
    must_change_password: boolean;
  }>(
    `WITH eligible AS MATERIALIZED (
       SELECT a.account_id, a.username, a.project_id, a.must_change_password,
              p.slug AS project_slug, p.display_name AS project_name
       FROM inference_relay.project_accounts a
       JOIN inference_relay.projects p ON p.project_id = a.project_id AND p.status = 'active'
       WHERE a.account_id = $2 AND a.status = 'active' AND p.project_kind = 'partner'
         AND p.partner_approval_reference IS NOT NULL AND length(btrim(p.partner_approval_reference)) > 0
         AND ($3::boolean OR lower(p.slug) = ANY($4::text[]))
     ), inserted AS (
       INSERT INTO inference_relay.project_account_sessions
         (session_id_hash, account_id, absolute_expires_at)
       SELECT $1, eligible.account_id, now() + interval '8 hours'
       FROM eligible
       RETURNING account_id
     )
     SELECT eligible.account_id, eligible.username, eligible.project_id,
            eligible.project_slug, eligible.project_name, eligible.must_change_password
     FROM eligible JOIN inserted USING (account_id)`,
    [hashOpaqueId(sessionId), accountId, partnerAccountProvisioningEnabled(), partnerAccountProvisioningProjectSlugs()],
  );
  const row = result.rows[0];
  if (!row) return null;
  return {
    sessionId,
    accountId: row.account_id,
    username: row.username,
    projectId: row.project_id,
    projectSlug: row.project_slug,
    projectName: row.project_name,
    mustChangePassword: row.must_change_password,
    csrfToken: csrfTokenForSession(sessionId),
  };
}

export function requestHasProjectCsrf(request: Request, session: ProjectAccountSession): boolean {
  const supplied = request.headers.get('x-hashpass-csrf');
  return Boolean(supplied && Buffer.byteLength(supplied) === Buffer.byteLength(session.csrfToken) && timingSafeEqual(Buffer.from(supplied), Buffer.from(session.csrfToken)));
}

export function requestHasProjectOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  const expected = process.env.INFERENCE_CONSOLE_ORIGIN?.trim();
  return Boolean(expected && exactOriginMatches(origin, expected));
}

function readProjectCookie(request: Request): string | null {
  return readCookieValue(request.headers.get('cookie'), projectSessionCookieName());
}

export async function resolveProjectAccountSession(request: Request): Promise<ProjectAccountSession | null> {
  if (!partnerAccountProvisioningConfigured()) return null;
  const sessionId = readProjectCookie(request);
  if (!sessionId || sessionId.length < 32) return null;
  const result = await inferenceDb().query<{
    account_id: string;
    username: string;
    project_id: string;
    project_slug: string;
    project_name: string;
    must_change_password: boolean;
    last_seen_at: Date;
    absolute_expires_at: Date;
  }>(
    `UPDATE inference_relay.project_account_sessions s SET last_seen_at = now()
     FROM inference_relay.project_accounts a, inference_relay.projects p
     WHERE s.session_id_hash = $1 AND s.account_id = a.account_id
       AND a.project_id = p.project_id
       AND s.revoked_at IS NULL AND a.status = 'active' AND p.status = 'active'
       AND p.project_kind = 'partner' AND p.partner_approval_reference IS NOT NULL
       AND length(btrim(p.partner_approval_reference)) > 0
       AND ($2::boolean OR lower(p.slug) = ANY($3::text[]))
       AND s.absolute_expires_at > now()
       AND s.last_seen_at > now() - interval '30 minutes'
     RETURNING a.account_id, a.username, p.project_id, p.slug AS project_slug,
               p.display_name AS project_name, a.must_change_password, s.last_seen_at, s.absolute_expires_at`,
    [hashOpaqueId(sessionId), partnerAccountProvisioningEnabled(), partnerAccountProvisioningProjectSlugs()],
  );
  const row = result.rows[0];
  if (!row) {
    await inferenceDb().query(
      `UPDATE inference_relay.project_account_sessions SET revoked_at = now()
       WHERE session_id_hash = $1 AND revoked_at IS NULL
         AND (absolute_expires_at <= now() OR last_seen_at <= now() - interval '30 minutes')`,
      [hashOpaqueId(sessionId)],
    );
    return null;
  }
  return {
    sessionId,
    accountId: row.account_id,
    username: row.username,
    projectId: row.project_id,
    projectSlug: row.project_slug,
    projectName: row.project_name,
    mustChangePassword: row.must_change_password,
    csrfToken: csrfTokenForSession(sessionId),
  };
}

export async function revokeProjectAccountSession(request: Request): Promise<void> {
  const sessionId = readProjectCookie(request);
  if (!sessionId) return;
  await inferenceDb().query(
    `UPDATE inference_relay.project_account_sessions SET revoked_at = now()
     WHERE session_id_hash = $1 AND revoked_at IS NULL`,
    [hashOpaqueId(sessionId)],
  );
}

export async function resolveProjectMcpIdentity(request: Request): Promise<{
  tokenId: string;
  accountId: string;
  username: string;
  projectId: string;
  projectSlug: string;
  clientId: string;
  scopes: string[];
} | null> {
  const token = parseInferenceBearer(request.headers.get('authorization'));
  if (!token || !/^hpa_[A-Za-z0-9_-]{43}$/.test(token)) return null;
  const result = await inferenceDb().query<{
    client_id: string;
    account_id: string;
    username: string;
    project_id: string;
    project_slug: string;
    scopes: string[];
  }>(
    `WITH used_token AS (
       UPDATE inference_relay.project_mcp_access_tokens t SET last_used_at = now()
       FROM inference_relay.project_accounts a, inference_relay.projects p
       WHERE t.token_hash = $1 AND t.revoked_at IS NULL AND t.expires_at > now()
         AND t.resource = $2
         AND t.account_id = a.account_id AND a.status = 'active' AND a.must_change_password = false
         AND t.project_id = a.project_id AND a.project_id = p.project_id
         AND p.status = 'active' AND p.project_kind = 'partner'
         AND p.partner_approval_reference IS NOT NULL AND length(btrim(p.partner_approval_reference)) > 0
         AND ($3::boolean OR lower(p.slug) = ANY($4::text[]))
       RETURNING t.client_id, a.account_id, a.username, p.project_id, p.slug AS project_slug, t.scopes
     ), client_activity AS (
       UPDATE inference_relay.project_mcp_clients c SET last_used_at = now()
       FROM used_token u WHERE c.client_id = u.client_id
       RETURNING c.client_id
     )
     SELECT u.client_id, u.account_id, u.username, u.project_id, u.project_slug, u.scopes
     FROM used_token u JOIN client_activity activity USING (client_id)`,
    [hashOpaqueId(token), inferenceMcpResourceUrl(), partnerAccountProvisioningEnabled(), partnerAccountProvisioningProjectSlugs()],
  );
  const row = result.rows[0];
  return row ? {
    tokenId: hashOpaqueId(token),
    accountId: row.account_id,
    username: row.username,
    projectId: row.project_id,
    projectSlug: row.project_slug,
    clientId: row.client_id,
    scopes: row.scopes,
  } : null;
}
