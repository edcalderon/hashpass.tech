import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const routeRoot = fileURLToPath(new URL('../app/api/admin/', import.meta.url));
const internalKeys = readFileSync(`${routeRoot}/internal-keys/route.ts`, 'utf8');
const projectGrants = readFileSync(`${routeRoot}/project-grants/route.ts`, 'utf8');

function queryBlock(source, start, end) {
  const startIndex = source.indexOf(start);
  assert.notEqual(startIndex, -1, `expected to find query start: ${start}`);
  const endIndex = source.indexOf(end, startIndex + start.length);
  assert.notEqual(endIndex, -1, `expected to find query end: ${end}`);
  return source.slice(startIndex, endIndex + end.length);
}

test('internal-key selection is limited to the requested active project and approved granted profiles', () => {
  const selection = queryBlock(
    internalKeys,
    'FROM inference_relay.projects p',
    'ORDER BY m.public_alias',
  );

  assert.match(selection, /JOIN inference_relay\.project_model_grants g ON g\.project_id = p\.project_id AND g\.status = 'active'/);
  assert.match(selection, /JOIN inference_relay\.model_profiles m ON m\.profile_id = g\.profile_id AND m\.status = 'active'/);
  assert.match(selection, /JOIN inference_relay\.provider_connections c ON c\.connection_id = m\.connection_id/);
  assert.match(selection, /c\.status = 'active' AND c\.terms_review_status = 'approved'/);
  assert.match(selection, /WHERE p\.project_id = \$1 AND p\.status = 'active' AND m\.profile_id = ANY\(\$2::uuid\[\]\)/);
  assert.match(internalKeys, /selected\.rowCount !== profileIds\.length/);
});

test('Bifrost keys deny provider-wide access and receive only the selected project grants', () => {
  assert.match(internalKeys, /allow_all_providers:\s*false/);
  assert.match(internalKeys, /provider_configs:\s*providerConfigs/);
  assert.match(internalKeys, /current\.allowedModels\.add\(row\.provider_model_id\)/);
  assert.match(internalKeys, /current\.keyIds\.add\(row\.bifrost_provider_key_id\)/);
  assert.match(internalKeys, /allowed_model_aliases, status, created_by_user_id/);
  assert.match(internalKeys, /selected\.rows\.map\(\(row\) => row\.public_alias\)/);
});

test('key creation rechecks and locks project grants before persisting the binding', () => {
  const recheck = queryBlock(
    internalKeys,
    'SELECT g.profile_id',
    'FOR UPDATE OF p, g',
  );

  assert.match(recheck, /g\.project_id = p\.project_id AND g\.status = 'active'/);
  assert.match(recheck, /m\.profile_id = g\.profile_id AND m\.status = 'active'/);
  assert.match(recheck, /c\.status = 'active' AND c\.terms_review_status = 'approved'/);
  assert.match(recheck, /WHERE p\.project_id = \$1 AND p\.status = 'active' AND g\.profile_id = ANY\(\$2::uuid\[\]\)/);
  assert.match(internalKeys, /currentGrants\.rowCount !== profileIds\.length/);
  assert.match(internalKeys, /deleteBifrostVirtualKey\(created\.id\)/);
});

test('a model grant cannot be revoked while an active project key still includes it', () => {
  const activeKeyCheck = queryBlock(
    projectGrants,
    'FROM inference_relay.internal_virtual_keys',
    'LIMIT 1',
  );

  assert.match(activeKeyCheck, /WHERE project_id = \$1 AND status = 'active' AND \$2 = ANY\(allowed_model_aliases\)/);
  assert.match(projectGrants, /if \(activeKeys\.rowCount\)[\s\S]*?status: 409/);
});

test('key creation, key revocation, and grant changes persist audit records', () => {
  assert.match(internalKeys, /'internal_virtual_key\.created'/);
  assert.match(internalKeys, /'internal_virtual_key\.revoked'/);
  assert.match(projectGrants, /'model_profile\.granted'/);
  assert.match(projectGrants, /'model_profile\.revoked'/);
  assert.match(internalKeys, /if \(audit\.rowCount !== 1\) throw new Error/);
  assert.match(projectGrants, /INSERT INTO inference_relay\.audit_events/);
});
