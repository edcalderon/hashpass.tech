import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, sign } from 'node:crypto';
import {
  GithubOidcVerificationError,
  verifyInferenceSmokeOidcToken,
} from '../lib/server/github-oidc.ts';

const audience = 'https://hash.technology/api/internal/ci/inference-smoke';
const nowMs = Date.UTC(2026, 11, 28, 12, 0, 0);
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const jwk = { ...publicKey.export({ format: 'jwk' }), kid: 'smoke-test-key', alg: 'RS256', use: 'sig' };
const fetcher = async (url) => {
  assert.equal(String(url), 'https://token.actions.githubusercontent.com/.well-known/jwks');
  return new Response(JSON.stringify({ keys: [jwk] }), {
    headers: { 'content-type': 'application/json' },
  });
};

function identityClaims(overrides = {}) {
  return {
    iss: 'https://token.actions.githubusercontent.com',
    aud: audience,
    sub: 'repo:hashpass-tech/hashpass.tech:environment:inference-production',
    repository: 'hashpass-tech/hashpass.tech',
    repository_id: '1231141272',
    repository_owner: 'hashpass-tech',
    repository_owner_id: '245785811',
    environment: 'inference-production',
    event_name: 'push',
    ref: 'refs/tags/inference-console-v0.1.24',
    workflow_ref: 'hashpass-tech/hashpass.tech/.github/workflows/deploy-inference-console.yml@refs/tags/inference-console-v0.1.24',
    run_id: '52338161975',
    run_attempt: '2',
    iat: Math.floor(nowMs / 1000) - 30,
    nbf: Math.floor(nowMs / 1000) - 30,
    exp: Math.floor(nowMs / 1000) + 240,
    ...overrides,
  };
}

function tokenFor(claims, key = privateKey) {
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', kid: 'smoke-test-key', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(JSON.stringify(claims)).toString('base64url');
  const signature = sign('RSA-SHA256', Buffer.from(`${header}.${payload}`), key).toString('base64url');
  return `${header}.${payload}.${signature}`;
}

test('GitHub OIDC verification accepts the exact production deploy workflow identity', async () => {
  const identity = await verifyInferenceSmokeOidcToken(tokenFor(identityClaims()), audience, { nowMs, fetcher });
  assert.deepEqual(identity, {
    runId: '52338161975',
    runAttempt: 2,
    workflowRef: 'hashpass-tech/hashpass.tech/.github/workflows/deploy-inference-console.yml@refs/tags/inference-console-v0.1.24',
    ref: 'refs/tags/inference-console-v0.1.24',
  });
});

test('GitHub OIDC verification accepts the repository immutable subject format', async () => {
  const identity = await verifyInferenceSmokeOidcToken(tokenFor(identityClaims({
    sub: 'repo:hashpass-tech@245785811/hashpass.tech@1231141272:environment:inference-production',
    repository_id: 1231141272,
    repository_owner_id: 245785811,
  })), audience, { nowMs, fetcher });
  assert.equal(identity.runId, '52338161975');
});

test('GitHub OIDC verification rejects a wrong audience, repository, workflow, branch, or environment', async () => {
  for (const claims of [
    identityClaims({ aud: 'https://other.example/test' }),
    identityClaims({ repository: 'attacker/hashpass.tech' }),
    identityClaims({ repository_id: '9999999999' }),
    identityClaims({ repository_owner_id: '9999999999' }),
    identityClaims({ workflow_ref: 'hashpass-tech/hashpass.tech/.github/workflows/untrusted.yml@refs/tags/inference-console-v0.1.24' }),
    identityClaims({ ref: 'refs/heads/develop', workflow_ref: 'hashpass-tech/hashpass.tech/.github/workflows/deploy-inference-console.yml@refs/heads/develop' }),
    identityClaims({ environment: 'development' }),
  ]) {
    await assert.rejects(
      verifyInferenceSmokeOidcToken(tokenFor(claims), audience, { nowMs, fetcher }),
      GithubOidcVerificationError,
    );
  }
});

test('GitHub OIDC verification rejects expired and modified tokens', async () => {
  await assert.rejects(
    verifyInferenceSmokeOidcToken(tokenFor(identityClaims({ exp: Math.floor(nowMs / 1000) - 120 })), audience, { nowMs, fetcher }),
    GithubOidcVerificationError,
  );
  const token = tokenFor(identityClaims());
  const [header, payload, signature] = token.split('.');
  const changedSignature = `${signature.slice(0, -1)}${signature.endsWith('A') ? 'B' : 'A'}`;
  await assert.rejects(
    verifyInferenceSmokeOidcToken(`${header}.${payload}.${changedSignature}`, audience, { nowMs, fetcher }),
    GithubOidcVerificationError,
  );
});
