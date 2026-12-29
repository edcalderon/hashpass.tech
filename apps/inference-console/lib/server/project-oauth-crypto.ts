import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

export function safeRedirectUri(value: unknown): string | null {
  if (typeof value !== 'string' || value.length > 2048) return null;
  try {
    const url = new URL(value);
    const loopback = url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    if ((url.protocol !== 'https:' && !loopback) || url.username || url.password || url.hash) return null;
    return value;
  } catch {
    return null;
  }
}

export function createOpaqueMcpCode(): string {
  return `hpc_${randomBytes(32).toString('base64url')}`;
}

export function createOpaqueMcpAccessToken(): string {
  return `hpa_${randomBytes(32).toString('base64url')}`;
}

export function pkceChallenge(codeVerifier: string): string {
  return createHash('sha256').update(codeVerifier).digest('base64url');
}

export function pkceMatches(verifier: string, challenge: string): boolean {
  if (!/^[A-Za-z0-9._~-]{43,128}$/.test(verifier)) return false;
  const actual = Buffer.from(pkceChallenge(verifier));
  const expected = Buffer.from(challenge);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
