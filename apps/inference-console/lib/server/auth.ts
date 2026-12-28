import { createClient, type Session, type User } from '@supabase/supabase-js';
import { randomBytes } from 'node:crypto';
import { consoleOrigin, isProduction, supabaseConfig } from './config';
import { csrfTokenForSession, decryptJson, encryptJson, hashOpaqueId, safeEqualText } from './crypto';
import { inferenceDb } from './database';
import { registeredInferenceContext } from './relying-party';
import { exactOriginMatches } from './request-security';
import type { InferenceSession, JwtClaims, StoredTokens, VerifiedIdentity } from './types/Auth.types';
import type { InferenceClientContext } from './types';

const IDLE_TTL_MS = 30 * 60 * 1000;
const ABSOLUTE_TTL_MS = 8 * 60 * 60 * 1000;
const REVALIDATE_AFTER_MS = 5 * 60 * 1000;

export class InferenceAdminAccessDeniedError extends Error {
  constructor() {
    super('This HASHPASS account is not authorized for the inference console');
    this.name = 'InferenceAdminAccessDeniedError';
  }
}

function authClient() {
  const config = supabaseConfig();
  return createClient(config.url, config.anonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

function decodeClaims(accessToken: string): JwtClaims {
  const segments = accessToken.split('.');
  if (segments.length !== 3) throw new Error('HASHPASS access token is malformed');
  const decoded = Buffer.from(segments[1]!, 'base64url').toString('utf8');
  const value = JSON.parse(decoded) as unknown;
  if (!value || typeof value !== 'object') throw new Error('HASHPASS access token claims are invalid');
  return value as JwtClaims;
}

function hasAudience(value: unknown, expected: string): boolean {
  return value === expected || (Array.isArray(value) && value.includes(expected));
}

async function verifyAccessToken(accessToken: string): Promise<VerifiedIdentity | null> {
  const config = supabaseConfig();
  const claims = decodeClaims(accessToken);
  const response = await authClient().auth.getUser(accessToken);
  const user = response.data.user;
  if (response.error || !user) return null;
  const expiry = typeof claims.exp === 'number' ? claims.exp * 1000 : 0;
  if (
    claims.iss !== config.issuer ||
    !hasAudience(claims.aud, config.supabaseTokenAudience) ||
    typeof claims.sub !== 'string' ||
    claims.sub !== user.id ||
    expiry <= Date.now()
  ) {
    return null;
  }
  return identityFromUser(user, config.issuer, claims.sub);
}

function identityFromUser(user: User, issuer: string, subject: string): VerifiedIdentity {
  return {
    userId: user.id,
    issuer,
    subject,
    email: user.email ?? null,
    // Only Supabase's server-maintained confirmation timestamp is trusted for
    // the one-time administrator bootstrap; user_metadata is user-editable.
    emailVerified: Boolean(user.email_confirmed_at),
  };
}

export async function verifyQrSession(session: Pick<Session, 'access_token' | 'refresh_token'>): Promise<{
  identity: VerifiedIdentity;
  tokens: StoredTokens;
} | null> {
  const identity = await verifyAccessToken(session.access_token);
  if (!identity) return null;
  return {
    identity,
    tokens: { accessToken: session.access_token, refreshToken: session.refresh_token },
  };
}

async function claimGlobalAdmin(identity: VerifiedIdentity): Promise<boolean> {
  const result = await inferenceDb().query<{ is_global_admin: boolean }>(
    'SELECT inference_relay.claim_global_admin($1, $2, $3, $4) AS is_global_admin',
    [identity.issuer, identity.subject, identity.email, identity.emailVerified],
  );
  return result.rows[0]?.is_global_admin === true;
}

export async function createInferenceSession(
  session: Pick<Session, 'access_token' | 'refresh_token'>,
  clientContext: InferenceClientContext,
): Promise<{
  id: string;
  identity: VerifiedIdentity;
  globalAdmin: boolean;
  csrfToken: string;
}> {
  const registeredContext = registeredInferenceContext(clientContext);
  if (!registeredContext) throw new Error('HASHPASS Inference relying-party context is invalid');
  const verified = await verifyQrSession(session);
  if (!verified) throw new Error('HASHPASS identity validation failed');

  const id = randomBytes(32).toString('base64url');
  const now = new Date();
  const absoluteExpiry = new Date(now.getTime() + ABSOLUTE_TTL_MS);
  const client = await inferenceDb().connect();
  try {
    await client.query('BEGIN');
    const adminResult = await client.query<{ is_global_admin: boolean }>(
      'SELECT inference_relay.claim_global_admin($1, $2, $3, $4) AS is_global_admin',
      [
        verified.identity.issuer,
        verified.identity.subject,
        verified.identity.email,
        verified.identity.emailVerified,
      ],
    );
    const globalAdmin = adminResult.rows[0]?.is_global_admin === true;
    if (!globalAdmin) throw new InferenceAdminAccessDeniedError();

    const userResult = await client.query(
      `INSERT INTO inference_relay.users (hashpass_user_id, issuer, subject, email)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (hashpass_user_id) DO UPDATE
       SET email = EXCLUDED.email, updated_at = now()
       WHERE inference_relay.users.issuer = EXCLUDED.issuer
         AND inference_relay.users.subject = EXCLUDED.subject
         AND inference_relay.users.status = 'active'`,
      [verified.identity.userId, verified.identity.issuer, verified.identity.subject, verified.identity.email],
    );
    if (userResult.rowCount !== 1) throw new InferenceAdminAccessDeniedError();
    const sessionResult = await client.query(
      `INSERT INTO inference_relay.auth_sessions
        (session_id_hash, hashpass_user_id, issuer, subject, client_id, client_audience, client_scopes,
         email, email_verified,
         token_ciphertext, created_at, last_seen_at, last_validated_at, absolute_expires_at)
       SELECT $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $11, $11, $12
       WHERE EXISTS (
         SELECT 1 FROM inference_relay.users u
         WHERE u.hashpass_user_id = $2 AND u.issuer = $3 AND u.subject = $4 AND u.status = 'active'
       )`,
      [
        hashOpaqueId(id),
        verified.identity.userId,
        verified.identity.issuer,
        verified.identity.subject,
        registeredContext.clientId,
        registeredContext.audience,
        registeredContext.scopes,
        verified.identity.email,
        verified.identity.emailVerified,
        encryptJson(verified.tokens),
        now,
        absoluteExpiry,
      ],
    );
    if (sessionResult.rowCount !== 1) throw new Error('Inference admin session could not be persisted');
    await client.query('COMMIT');
    return {
      id,
      identity: verified.identity,
      globalAdmin,
      csrfToken: csrfTokenForSession(id),
    };
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

function readCookie(request: Request, name: string): string | null {
  const cookieHeader = request.headers.get('cookie');
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(';')) {
    const separator = part.indexOf('=');
    if (separator < 0 || part.slice(0, separator).trim() !== name) continue;
    return decodeURIComponent(part.slice(separator + 1).trim());
  }
  return null;
}

export function sessionCookieName(): string {
  return isProduction() ? '__Host-hashpass-inference' : 'hashpass-inference-session';
}

export function flowCookieName(): string {
  return isProduction() ? '__Host-hashpass-inference-flow' : 'hashpass-inference-flow';
}

export function sessionCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: isProduction(),
    sameSite: 'lax' as const,
    path: '/',
    maxAge,
  };
}

export function requestHasAllowedOrigin(request: Request): boolean {
  return exactOriginMatches(request.headers.get('origin'), consoleOrigin());
}

export function requestHasCsrf(request: Request, session: InferenceSession): boolean {
  const supplied = request.headers.get('x-hashpass-csrf');
  return Boolean(supplied && safeEqualText(supplied, session.csrfToken));
}

async function refreshTokens(tokens: StoredTokens): Promise<{ identity: VerifiedIdentity; tokens: StoredTokens } | null> {
  const response = await authClient().auth.refreshSession({ refresh_token: tokens.refreshToken });
  if (response.error || !response.data.session) return null;
  return verifyQrSession(response.data.session);
}

export async function resolveInferenceSession(request: Request): Promise<InferenceSession | null> {
  const id = readCookie(request, sessionCookieName());
  if (!id || id.length < 32) return null;
  const pool = inferenceDb();
  const result = await pool.query<{
    hashpass_user_id: string;
    issuer: string;
    subject: string;
    client_id: string;
    client_audience: string;
    client_scopes: string[];
    email: string | null;
    email_verified: boolean;
    token_ciphertext: Buffer;
    created_at: Date;
    last_seen_at: Date;
    last_validated_at: Date;
    absolute_expires_at: Date;
    revoked_at: Date | null;
  }>(
    `SELECT s.hashpass_user_id, s.issuer, s.subject, s.client_id, s.client_audience, s.client_scopes,
            s.email, s.email_verified, s.token_ciphertext,
            s.created_at, s.last_seen_at, s.last_validated_at, s.absolute_expires_at, s.revoked_at
     FROM inference_relay.auth_sessions s
     JOIN inference_relay.users u ON u.hashpass_user_id = s.hashpass_user_id AND u.status = 'active'
     WHERE s.session_id_hash = $1
     LIMIT 1`,
    [hashOpaqueId(id)],
  );
  const row = result.rows[0];
  if (!row || row.revoked_at) return null;

  const clientContext = registeredInferenceContext({
    clientId: row.client_id,
    audience: row.client_audience,
    scopes: row.client_scopes,
  });
  if (!clientContext) {
    await pool.query(
      'UPDATE inference_relay.auth_sessions SET revoked_at = now() WHERE session_id_hash = $1 AND revoked_at IS NULL',
      [hashOpaqueId(id)],
    );
    return null;
  }

  const now = Date.now();
  if (now >= new Date(row.absolute_expires_at).getTime() || now - new Date(row.last_seen_at).getTime() >= IDLE_TTL_MS) {
    await pool.query(
      'UPDATE inference_relay.auth_sessions SET revoked_at = now() WHERE session_id_hash = $1 AND revoked_at IS NULL',
      [hashOpaqueId(id)],
    );
    return null;
  }

  let tokens = decryptJson<StoredTokens>(row.token_ciphertext);
  let identity: VerifiedIdentity | null = null;
  if (now - new Date(row.last_validated_at).getTime() >= REVALIDATE_AFTER_MS) {
    identity = await verifyAccessToken(tokens.accessToken);
    if (!identity) {
      const refreshed = await refreshTokens(tokens);
      if (!refreshed) {
        await pool.query(
          'UPDATE inference_relay.auth_sessions SET revoked_at = now() WHERE session_id_hash = $1 AND revoked_at IS NULL',
          [hashOpaqueId(id)],
        );
        return null;
      }
      identity = refreshed.identity;
      tokens = refreshed.tokens;
    }
    if (identity.userId !== row.hashpass_user_id || identity.issuer !== row.issuer || identity.subject !== row.subject) {
      await pool.query(
        'UPDATE inference_relay.auth_sessions SET revoked_at = now() WHERE session_id_hash = $1 AND revoked_at IS NULL',
        [hashOpaqueId(id)],
      );
      return null;
    }
    await pool.query(
      `UPDATE inference_relay.auth_sessions
       SET token_ciphertext = $2, email = $3, email_verified = $4, last_validated_at = now(), last_seen_at = now()
       WHERE session_id_hash = $1 AND revoked_at IS NULL`,
      [hashOpaqueId(id), encryptJson(tokens), identity.email, identity.emailVerified],
    );
  } else {
    await pool.query(
      'UPDATE inference_relay.auth_sessions SET last_seen_at = now() WHERE session_id_hash = $1 AND revoked_at IS NULL',
      [hashOpaqueId(id)],
    );
    identity = {
      userId: row.hashpass_user_id,
      issuer: row.issuer,
      subject: row.subject,
      email: row.email,
      emailVerified: row.email_verified,
    };
  }

  if (!identity) return null;
  const globalAdmin = await claimGlobalAdmin(identity);
  if (!globalAdmin) {
    await pool.query(
      'UPDATE inference_relay.auth_sessions SET revoked_at = now() WHERE session_id_hash = $1 AND revoked_at IS NULL',
      [hashOpaqueId(id)],
    );
    return null;
  }
  return {
    sessionId: id,
    userId: identity.userId,
    issuer: identity.issuer,
    subject: identity.subject,
    clientId: clientContext.clientId,
    clientAudience: clientContext.audience,
    clientScopes: clientContext.scopes,
    email: identity.email,
    emailVerified: identity.emailVerified,
    globalAdmin,
    csrfToken: csrfTokenForSession(id),
  };
}

export async function revokeInferenceSession(request: Request): Promise<void> {
  const id = readCookie(request, sessionCookieName());
  if (!id) return;
  await inferenceDb().query(
    'UPDATE inference_relay.auth_sessions SET revoked_at = now() WHERE session_id_hash = $1 AND revoked_at IS NULL',
    [hashOpaqueId(id)],
  );
}

export function clearCookieHeader(name: string): string {
  const secure = isProduction() ? '; Secure' : '';
  return `${name}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax${secure}`;
}
