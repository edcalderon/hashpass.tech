import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const route = readFileSync(new URL('../app/api/internal/ci/inference-smoke/route.ts', import.meta.url), 'utf8');
const workflow = readFileSync(new URL('../../../.github/workflows/deploy-inference-console.yml', import.meta.url), 'utf8');
const smokeScript = readFileSync(new URL('../scripts/ci-openai-smoke.mjs', import.meta.url), 'utf8');
const migration = readFileSync(new URL('../../../db/migrations/V194__inference_ci_smoke_identity.sql', import.meta.url), 'utf8');
const databaseProfiles = JSON.parse(readFileSync(new URL('../../../packages/tools/scripts/config/database-profiles.json', import.meta.url), 'utf8'));

test('the internal smoke route verifies signed OIDC before setup or provider access', () => {
  const handler = route.slice(route.indexOf('export async function POST'));
  assert.match(handler, /verifyInferenceSmokeOidcToken\(token, `\$\{consoleOrigin\(\)\}\/api\/internal\/ci\/inference-smoke`\)/);
  assert.ok(handler.indexOf('verifyInferenceSmokeOidcToken') < handler.indexOf('readRequestBody'));
  assert.ok(handler.indexOf('verifyInferenceSmokeOidcToken') < handler.indexOf('resolveProviderInventory'));
  assert.ok(handler.indexOf('reserveSmokeRun(identity)') < handler.indexOf('resolveProviderInventory'));
  assert.match(route, /pg_advisory_xact_lock\(hashtext\(\$1\)\)/);
  assert.match(route, /action = 'inference_smoke\.started'[\s\S]*?target_type = 'github_workflow_run'[\s\S]*?target_id = \$1/);
  assert.match(route, /actor_user_id, actor_workflow, action/);
  assert.match(route, /const AUTOMATION_ACTOR = 'github-actions:hashpass-tech\/hashpass\.tech:/);
  assert.doesNotMatch(handler, /requireAdminRequest|createInferenceSession/);
  assert.doesNotMatch(handler, /adminUserId/);
});

test('the smoke key is one request, one model, one provider key, and cleaned up after the request', () => {
  assert.match(route, /allow_all_providers:\s*false/);
  assert.match(route, /allowed_models:\s*\[scope\.providerModelId\]/);
  assert.match(route, /key_ids:\s*\[scope\.providerKeyId\]/);
  assert.match(route, /const providerCode = 'openai'/);
  assert.doesNotMatch(route, /INFERENCE_SMOKE_PROVIDER_CODE/);
  assert.match(route, /request_max_limit:\s*1/);
  assert.match(route, /token_max_limit:\s*64/);
  assert.match(route, /disable_content_logging:\s*true/);
  assert.ok(route.indexOf('callPublicInferenceApi(temporaryKey.value') < route.indexOf('cleanupTemporaryKey(temporaryKey'));
  assert.match(route, /cleanup: 'complete'/);
  assert.match(route, /ON CONFLICT \(project_id, profile_id\) DO NOTHING/);
  assert.doesNotMatch(route, /ON CONFLICT \(project_id, profile_id\) DO UPDATE/);
  const keyCreation = route.slice(route.indexOf('async function createTemporaryKey'), route.indexOf('async function callPublicInferenceApi'));
  assert.match(keyCreation, /let client: PoolClient;[\s\S]*?catch \{[\s\S]*?await deleteBifrostVirtualKey\(created\.id\)/);
  assert.doesNotMatch(route, /apiKey:\s*created\.value|apiKey:\s*temporaryKey\.value/);
});

test('the smoke scope has a reserved identity separate from user-managed inference projects', () => {
  assert.match(route, /const SMOKE_PROJECT_SLUG = 'hashpass-inference-ci-smoke'/);
  assert.match(route, /const SMOKE_PROJECT_APP_KEY = 'hashpass-inference-ci-smoke'/);
  assert.match(route, /const SMOKE_PROFILE_ALIAS = 'hashpass-inference-ci-smoke'/);
  assert.doesNotMatch(route, /inference-openai-smoke|openai-smoke/);
});

test('the live completion, not the Bifrost admin model catalog, decides whether the configured model routes', () => {
  const inventory = route.slice(route.indexOf('async function resolveProviderInventory'), route.indexOf('async function ensureSmokeScope'));
  assert.doesNotMatch(inventory, /gateway\.models|model_unavailable/);
  assert.match(inventory, /providerModelId = process\.env\.INFERENCE_SMOKE_MODEL_ID[\s\S]*?gpt-6-luna/);
  assert.match(inventory, /key\.models\.length > 0[\s\S]*?provider_key_unavailable/);
  assert.match(route, /providerModelId: scope\.providerModelId/);
  assert.match(route, /providerScopedModel\(inventory\.providerCode, profileRow\.provider_model_id\)[\s\S]*?providerScopedModel\(inventory\.providerCode, inventory\.providerModelId\)/);
  assert.match(smokeScript, /model=\$\{model\}/);
});

test('the release deploy workflow calls the smoke script only from its protected OIDC-enabled job', () => {
  const deployStart = workflow.indexOf('  deploy:');
  const smokeStep = workflow.indexOf('Verify OpenAI routing through the HASHPASS API');
  const cleanupStep = workflow.indexOf('Remove temporary secret files and disconnect the ephemeral tailnet identity');
  assert.ok(deployStart >= 0 && smokeStep > deployStart && cleanupStep > smokeStep);
  assert.match(workflow.slice(deployStart, smokeStep), /environment:\s*\n\s+name: inference-production/);
  assert.match(workflow.slice(deployStart, smokeStep), /id-token:\s*write/);
  assert.match(workflow.slice(deployStart, smokeStep), /actions\/setup-node@[\da-f]+[\s\S]*?node-version-file: \.nvmrc/);
  assert.match(workflow.slice(smokeStep, cleanupStep), /node apps\/inference-console\/scripts\/ci-openai-smoke\.mjs/);
  assert.match(smokeScript, /audience\.*/);
  assert.doesNotMatch(smokeScript, /console\.log\([^\n]*oidcToken|console\.log\([^\n]*requestToken/);
});

test('the smoke route records the fixed workflow principal without requiring a human admin session', () => {
  assert.match(route, /INSERT INTO inference_relay\.provider_connections[\s\S]*?terms_reviewed_by_user_id, terms_review_recorded_by_workflow, terms_reviewed_at/);
  assert.match(route, /INSERT INTO inference_relay\.projects[\s\S]*?created_by_user_id\)[\s\S]*?NULL\)/);
  assert.match(migration, /ADD COLUMN actor_workflow text/);
  assert.match(migration, /terms_review_recorded_by_workflow = 'github-actions:hashpass-tech\/hashpass\.tech:/);
  assert.match(route, /https:\/\/github\.com\/hashpass-tech\/hashpass\.tech\/issues\/667#issuecomment-8075002365/);
  assert.match(migration, /AND COALESCE\([\s\S]*?\),\s*false\s*\)/);
  assert.ok(databaseProfiles.groups['inference-relay-domain'].includes('db/migrations/V194__inference_ci_smoke_identity.sql'));
  assert.ok(databaseProfiles.profileGroups['core-production'].includes('inference-relay-domain'));
});
