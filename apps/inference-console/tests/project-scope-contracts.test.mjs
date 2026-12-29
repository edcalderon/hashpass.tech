import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const routeRoot = fileURLToPath(new URL('../app/api/admin/', import.meta.url));
const internalKeys = readFileSync(`${routeRoot}/internal-keys/route.ts`, 'utf8');
const projectGrants = readFileSync(`${routeRoot}/project-grants/route.ts`, 'utf8');
const projectKeyGuard = readFileSync(new URL('../lib/server/project-key-http.ts', import.meta.url), 'utf8');
const projectAuth = readFileSync(new URL('../lib/server/project-auth.ts', import.meta.url), 'utf8');
const projectConsole = readFileSync(new URL('../components/ProjectConsole.tsx', import.meta.url), 'utf8');
const projectKeysRoute = readFileSync(new URL('../app/api/project/keys/route.ts', import.meta.url), 'utf8');
const projectPasswordRoute = readFileSync(new URL('../app/api/project/account/password/route.ts', import.meta.url), 'utf8');
const projectAccountsMigration = readFileSync(new URL('../../../db/migrations/V195__inference_project_accounts.sql', import.meta.url), 'utf8');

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
  assert.match(internalKeys, /allowed_model_aliases, status,[\s\S]*created_by_user_id, created_by_project_account_id/);
  assert.match(internalKeys, /selected\.rows\.map\(\(row\) => row\.public_alias\)/);
});

test('project key requests take the project from a session or scoped OAuth token', () => {
  assert.match(internalKeys, /access\.kind !== 'admin' && requestedProjectId && requestedProjectId !== access\.projectId/);
  assert.match(internalKeys, /const projectId = access\.kind === 'admin' \? requestedProjectId : access\.projectId/);
  assert.match(internalKeys, /WHERE binding_id = \$1 AND \(\$2::uuid IS NULL OR project_id = \$2\)/);
  assert.match(projectKeyGuard, /resolveProjectMcpIdentity/);
  assert.match(projectKeyGuard, /inference:keys:manage/);
  assert.match(projectKeyGuard, /requestHasProjectCsrf/);
  assert.match(projectConsole, /fetch\('\/api\/project\/keys'/);
  assert.match(projectKeysRoute, /export \{ GET, POST, DELETE \} from '\.\.\/\.\.\/admin\/internal-keys\/route'/);
});

test('project password change writes a typed audit target and actor', () => {
  assert.match(projectPasswordRoute, /VALUES \(\$1::uuid, 'project_account\.password_changed', 'project_account', \$2::text\)/);
  assert.match(projectPasswordRoute, /\[session\.accountId, session\.accountId\]/);
});

test('partner account auth and MCP OAuth data stay project-scoped and hash one-time secrets', () => {
  assert.match(projectAccountsMigration, /password_hash text NOT NULL/);
  assert.match(projectAccountsMigration, /must_change_password boolean NOT NULL DEFAULT true/);
  assert.match(projectAccountsMigration, /project_id uuid NOT NULL REFERENCES inference_relay\.projects/);
  assert.match(projectAccountsMigration, /code_hash text PRIMARY KEY/);
  assert.match(projectAccountsMigration, /token_hash text PRIMARY KEY/);
  assert.match(projectAccountsMigration, /consumed_at timestamptz/);
  assert.match(projectAccountsMigration, /expires_at timestamptz NOT NULL/);
  assert.match(projectAccountsMigration, /actor_project_account_id uuid/);
  assert.match(projectAccountsMigration, /GRANT DELETE ON inference_relay\.project_login_attempts TO inference_relay_console/);
  assert.match(projectAuth, /t\.project_id = a\.project_id AND a\.project_id = p\.project_id/);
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
  assert.match(internalKeys, /'internal_virtual_key\.revocation_requested'/);
  assert.match(internalKeys, /'internal_virtual_key\.revoked'/);
  assert.match(projectGrants, /'model_profile\.granted'/);
  assert.match(projectGrants, /'model_profile\.revoked'/);
  assert.match(internalKeys, /if \(audit\.rowCount !== 1\) throw new Error/);
  assert.match(projectGrants, /INSERT INTO inference_relay\.audit_events/);
});
