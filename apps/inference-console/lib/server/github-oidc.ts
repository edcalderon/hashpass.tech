import { createPublicKey, verify } from 'node:crypto';
import type {
  GithubOidcClaims,
  GithubOidcHeader,
  GithubOidcJwk,
  VerifiedInferenceSmokeIdentity,
} from './types/GithubOidc.types';

const GITHUB_ISSUER = 'https://token.actions.githubusercontent.com';
const GITHUB_JWKS_URL = `${GITHUB_ISSUER}/.well-known/jwks`;
const TRUSTED_REPOSITORY = 'hashpass-tech/hashpass.tech';
const TRUSTED_REPOSITORY_ID = '1231141272';
const TRUSTED_OWNER_ID = '245785811';
const TRUSTED_SUBJECTS = new Set([
  `repo:${TRUSTED_REPOSITORY}:environment:inference-production`,
  `repo:hashpass-tech@${TRUSTED_OWNER_ID}/hashpass.tech@${TRUSTED_REPOSITORY_ID}:environment:inference-production`,
]);
const TRUSTED_WORKFLOW = `${TRUSTED_REPOSITORY}/.github/workflows/deploy-inference-console.yml`;
const MAX_TOKEN_BYTES = 16 * 1024;
const JWKS_MAX_BYTES = 64 * 1024;
const JWKS_CACHE_TTL_MS = 10 * 60 * 1000;
const CLOCK_SKEW_MS = 30 * 1000;
const MAX_TOKEN_LIFETIME_SECONDS = 15 * 60;

let cachedJwks: { keys: GithubOidcJwk[]; expiresAt: number } | null = null;

export class GithubOidcVerificationError extends Error {
  constructor() {
    super('GitHub Actions identity is not authorized for the inference smoke test');
    this.name = 'GithubOidcVerificationError';
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function decodeSegment<T extends Record<string, unknown>>(segment: string): T {
  if (!/^[A-Za-z0-9_-]+$/.test(segment) || segment.length > MAX_TOKEN_BYTES) {
    throw new GithubOidcVerificationError();
  }
  try {
    const value: unknown = JSON.parse(Buffer.from(segment, 'base64url').toString('utf8'));
    if (!isRecord(value)) throw new GithubOidcVerificationError();
    return value as T;
  } catch {
    throw new GithubOidcVerificationError();
  }
}

function audienceMatches(value: unknown, expected: string): boolean {
  return value === expected || (Array.isArray(value) && value.includes(expected));
}

function safeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function matchesRepositoryId(value: unknown, expected: string): boolean {
  return (
    (typeof value === 'string' && value === expected) ||
    (typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 && String(value) === expected)
  );
}

async function readBoundedJwks(response: Response): Promise<GithubOidcJwk[]> {
  if (!response.ok || !response.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    throw new GithubOidcVerificationError();
  }
  const contentLength = Number(response.headers.get('content-length'));
  if (Number.isFinite(contentLength) && contentLength > JWKS_MAX_BYTES) {
    await response.body?.cancel().catch(() => undefined);
    throw new GithubOidcVerificationError();
  }
  if (!response.body) throw new GithubOidcVerificationError();

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > JWKS_MAX_BYTES) {
        await reader.cancel();
        throw new GithubOidcVerificationError();
      }
      chunks.push(value);
    }
  } catch {
    throw new GithubOidcVerificationError();
  } finally {
    reader.releaseLock();
  }

  try {
    const value: unknown = JSON.parse(Buffer.concat(chunks.map((chunk) => Buffer.from(chunk))).toString('utf8'));
    if (!isRecord(value) || !Array.isArray(value.keys) || value.keys.length < 1 || value.keys.length > 64) {
      throw new GithubOidcVerificationError();
    }
    const keys = value.keys.filter((candidate): candidate is GithubOidcJwk =>
      isRecord(candidate) &&
      typeof candidate.kid === 'string' &&
      candidate.kty === 'RSA' &&
      typeof candidate.n === 'string' &&
      typeof candidate.e === 'string' &&
      (candidate.use === undefined || candidate.use === 'sig') &&
      (candidate.alg === undefined || candidate.alg === 'RS256'),
    );
    if (keys.length === 0) throw new GithubOidcVerificationError();
    return keys;
  } catch {
    throw new GithubOidcVerificationError();
  }
}

async function loadJwks(
  nowMs: number,
  fetcher: typeof fetch,
): Promise<GithubOidcJwk[]> {
  if (cachedJwks && cachedJwks.expiresAt > nowMs) return cachedJwks.keys;
  let response: Response;
  try {
    response = await fetcher(GITHUB_JWKS_URL, {
      method: 'GET',
      headers: { accept: 'application/json' },
      redirect: 'error',
      signal: AbortSignal.timeout(5_000),
    });
  } catch {
    throw new GithubOidcVerificationError();
  }
  const keys = await readBoundedJwks(response);
  cachedJwks = { keys, expiresAt: nowMs + JWKS_CACHE_TTL_MS };
  return keys;
}

function workflowRefIsTrusted(claims: GithubOidcClaims): claims is GithubOidcClaims & {
  workflow_ref: string;
  ref: string;
  run_id: string;
  run_attempt: string;
} {
  if (
    typeof claims.workflow_ref !== 'string' ||
    typeof claims.ref !== 'string' ||
    typeof claims.run_id !== 'string' ||
    typeof claims.run_attempt !== 'string'
  ) return false;

  const tagPattern = /^refs\/tags\/inference-console-v\d+\.\d+\.\d+$/;
  return (
    claims.workflow_ref.startsWith(`${TRUSTED_WORKFLOW}@`) &&
    claims.workflow_ref.slice(TRUSTED_WORKFLOW.length + 1) === claims.ref &&
    tagPattern.test(claims.ref) &&
    /^\d{1,20}$/.test(claims.run_id) &&
    /^\d{1,3}$/.test(claims.run_attempt) &&
    Number(claims.run_attempt) >= 1
  );
}

export async function verifyInferenceSmokeOidcToken(
  token: string,
  expectedAudience: string,
  options: { nowMs?: number; fetcher?: typeof fetch } = {},
): Promise<VerifiedInferenceSmokeIdentity> {
  if (!token || Buffer.byteLength(token, 'utf8') > MAX_TOKEN_BYTES || !expectedAudience.startsWith('https://')) {
    throw new GithubOidcVerificationError();
  }
  const parts = token.split('.');
  if (parts.length !== 3) throw new GithubOidcVerificationError();
  const [encodedHeader, encodedClaims, encodedSignature] = parts;
  const header = decodeSegment<GithubOidcHeader>(encodedHeader!);
  const claims = decodeSegment<GithubOidcClaims>(encodedClaims!);
  if (header.alg !== 'RS256' || typeof header.kid !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(header.kid)) {
    throw new GithubOidcVerificationError();
  }
  if (!/^[A-Za-z0-9_-]+$/.test(encodedSignature!)) throw new GithubOidcVerificationError();

  const nowMs = options.nowMs ?? Date.now();
  const nowSeconds = Math.floor(nowMs / 1000);
  if (
    claims.iss !== GITHUB_ISSUER ||
    !audienceMatches(claims.aud, expectedAudience) ||
    typeof claims.sub !== 'string' ||
    !TRUSTED_SUBJECTS.has(claims.sub) ||
    claims.repository !== TRUSTED_REPOSITORY ||
    !matchesRepositoryId(claims.repository_id, TRUSTED_REPOSITORY_ID) ||
    claims.repository_owner !== 'hashpass-tech' ||
    !matchesRepositoryId(claims.repository_owner_id, TRUSTED_OWNER_ID) ||
    claims.environment !== 'inference-production' ||
    claims.event_name !== 'push' ||
    !safeInteger(claims.exp) ||
    !safeInteger(claims.iat) ||
    (claims.nbf !== undefined && !safeInteger(claims.nbf)) ||
    claims.exp <= nowSeconds - CLOCK_SKEW_MS / 1000 ||
    claims.iat > nowSeconds + CLOCK_SKEW_MS / 1000 ||
    claims.exp - claims.iat > MAX_TOKEN_LIFETIME_SECONDS ||
    (typeof claims.nbf === 'number' && claims.nbf > nowSeconds + CLOCK_SKEW_MS / 1000) ||
    !workflowRefIsTrusted(claims)
  ) {
    throw new GithubOidcVerificationError();
  }

  const fetcher = options.fetcher ?? fetch;
  let keys = await loadJwks(nowMs, fetcher);
  let key = keys.find((candidate) => candidate.kid === header.kid);
  if (!key) {
    cachedJwks = null;
    keys = await loadJwks(nowMs, fetcher);
    key = keys.find((candidate) => candidate.kid === header.kid);
    if (!key) throw new GithubOidcVerificationError();
  }
  let validSignature = false;
  try {
    const publicKey = createPublicKey({ key, format: 'jwk' });
    validSignature = verify(
      'RSA-SHA256',
      Buffer.from(`${encodedHeader}.${encodedClaims}`, 'ascii'),
      publicKey,
      Buffer.from(encodedSignature!, 'base64url'),
    );
  } catch {
    validSignature = false;
  }
  if (!validSignature) throw new GithubOidcVerificationError();

  return {
    runId: claims.run_id,
    runAttempt: Number(claims.run_attempt),
    workflowRef: claims.workflow_ref,
    ref: claims.ref,
  };
}
