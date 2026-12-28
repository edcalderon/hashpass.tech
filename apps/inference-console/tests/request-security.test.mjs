import test from 'node:test';
import assert from 'node:assert/strict';
import { exactOriginMatches, safeEqualText } from '../lib/server/request-security.ts';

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
