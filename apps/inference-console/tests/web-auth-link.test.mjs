import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildHashpassWebConnectUrl } from '../lib/hashpass-web-login.ts';

const routePath = fileURLToPath(new URL('../app/api/auth/qr/start/route.ts', import.meta.url));
const componentPath = fileURLToPath(new URL('../components/SignInPanel.tsx', import.meta.url));
const route = readFileSync(routePath, 'utf8');
const component = readFileSync(componentPath, 'utf8');

test('builds the production browser approval URL with the active QR challenge', () => {
  const url = new URL(buildHashpassWebConnectUrl('challenge_id-1234567890', 'hash.technology'));

  assert.equal(url.origin, 'https://hashpass.tech');
  assert.equal(url.pathname, '/auth/connect/');
  assert.equal(url.searchParams.get('source'), 'web');
  assert.equal(url.searchParams.get('ref'), 'inference-console');
  assert.equal(url.searchParams.get('challengeId'), 'challenge_id-1234567890');
});

test('uses the matching HASHPASS web app for local and dev environments', () => {
  assert.equal(
    new URL(buildHashpassWebConnectUrl('challenge_id-1234567890', 'localhost')).origin,
    'http://localhost:8081',
  );
  assert.equal(
    new URL(buildHashpassWebConnectUrl('challenge_id-1234567890', 'console-dev.hash.technology')).origin,
    'https://dev.hashpass.tech',
  );
});

test('rejects malformed challenge ids before building a cross-site link', () => {
  assert.throws(() => buildHashpassWebConnectUrl('../unexpected', 'hash.technology'), /challenge is invalid/);
  assert.throws(() => buildHashpassWebConnectUrl('', 'hash.technology'), /challenge is invalid/);
});

test('returns the public challenge id and reuses that challenge for browser approval', () => {
  assert.match(route, /challengeId:\s*challenge\.id/);
  assert.match(component, /buildHashpassWebConnectUrl\(pending\.challengeId, window\.location\.hostname\)/);
  assert.match(component, /label="Continue in browser"/);
});
