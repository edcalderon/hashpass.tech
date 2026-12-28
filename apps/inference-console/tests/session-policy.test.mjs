import test from 'node:test';
import assert from 'node:assert/strict';
import { inferenceSessionExpired } from '../lib/server/session-policy.ts';

test('keeps a session alive strictly inside both expiry windows', () => {
  assert.equal(inferenceSessionExpired(10_000, 9_000, 20_000, 5_000), false);
});

test('expires an idle session at the exact idle TTL boundary', () => {
  assert.equal(inferenceSessionExpired(14_000, 9_000, 20_000, 5_000), true);
});

test('expires an active session at the exact absolute TTL boundary', () => {
  assert.equal(inferenceSessionExpired(20_000, 19_000, 20_000, 5_000), true);
});

test('tolerates small future last-seen skew but still enforces absolute expiry', () => {
  assert.equal(inferenceSessionExpired(10_000, 10_500, 20_000, 5_000), false);
  assert.equal(inferenceSessionExpired(10_000, 70_001, 20_000, 5_000), true);
  assert.equal(inferenceSessionExpired(20_000, 20_500, 20_000, 5_000), true);
});

test('fails closed for invalid timestamps or TTLs', () => {
  assert.equal(inferenceSessionExpired(Number.NaN, 9_000, 20_000, 5_000), true);
  assert.equal(inferenceSessionExpired(10_000, 9_000, 20_000, -1), true);
});
