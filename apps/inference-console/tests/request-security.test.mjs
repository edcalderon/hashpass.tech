import test from 'node:test';
import assert from 'node:assert/strict';
import { adminRequestStatus, exactOriginMatches, readCookieValue, safeEqualText } from '../lib/server/request-security.ts';

test('accepts only the exact configured browser origin', () => {
  const expected = 'https://hash.technology';

  assert.equal(exactOriginMatches(expected, expected), true);
  assert.equal(exactOriginMatches(null, expected), false);
  assert.equal(exactOriginMatches('https://hash.technology.attacker.invalid', expected), false);
  assert.equal(exactOriginMatches('http://hash.technology', expected), false);
  assert.equal(exactOriginMatches('https://www.hash.technology', expected), false);
  assert.equal(exactOriginMatches(`${expected}/`, expected), false);
});

test('compares CSRF values exactly and safely for unequal byte lengths', () => {
  assert.equal(safeEqualText('session-csrf-value', 'session-csrf-value'), true);
  assert.equal(safeEqualText('session-csrf-value', 'session-csrf-valuf'), false);
  assert.equal(safeEqualText('short', 'a-longer-token'), false);
  assert.equal(safeEqualText('', ''), true);
});

test('treats malformed or duplicate session cookies as absent', () => {
  assert.equal(readCookieValue('other=value; session=abc_def-123', 'session'), 'abc_def-123');
  assert.equal(readCookieValue('session=abc%2Ddef', 'session'), 'abc-def');
  assert.equal(readCookieValue('session=%E0%A4%A', 'session'), null);
  assert.equal(readCookieValue('session=first; session=second', 'session'), null);
  assert.equal(readCookieValue(null, 'session'), null);
});

test('denies unauthenticated and non-admin requests before mutation checks', () => {
  let checks = 0;
  const evaluateMutation = () => {
    checks += 1;
    return true;
  };

  assert.equal(adminRequestStatus(false, true, evaluateMutation, evaluateMutation), 401);
  assert.equal(adminRequestStatus(true, false, evaluateMutation, evaluateMutation), null);
  assert.equal(checks, 0);
});

test('requires both the configured Origin and CSRF token for admin mutations', () => {
  const valid = () => true;
  const invalid = () => false;

  assert.equal(adminRequestStatus(true, true, invalid, valid), 403);
  assert.equal(adminRequestStatus(true, true, valid, invalid), 403);
  assert.equal(adminRequestStatus(true, true, valid, valid), null);
});
