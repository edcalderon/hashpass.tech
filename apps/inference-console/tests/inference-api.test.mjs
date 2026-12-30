import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  InferenceApiBodyTooLargeError,
  applyProfileTokenLimits,
  inferenceApiKeyFingerprint,
  isInferenceModelAlias,
  parseChatCompletionInput,
  parseInferenceBearer,
  providerQualifiedModel,
  providerScopedModel,
  readBoundedInferenceJson,
} from '../lib/server/inference-api-utils.ts';

const appRoot = fileURLToPath(new URL('../', import.meta.url));
const chatRoute = readFileSync(`${appRoot}/app/api/v1/chat/completions/route.ts`, 'utf8');
const modelsRoute = readFileSync(`${appRoot}/app/api/v1/models/route.ts`, 'utf8');
const providerLinkRoute = readFileSync(`${appRoot}/app/api/admin/provider-connections/link/route.ts`, 'utf8');
const projectRoute = readFileSync(`${appRoot}/app/api/admin/projects/route.ts`, 'utf8');
const internalKeyRoute = readFileSync(`${appRoot}/app/api/admin/internal-keys/route.ts`, 'utf8');
const usageRoute = readFileSync(`${appRoot}/app/api/v1/usage/route.ts`, 'utf8');
const modelLimitsRoute = readFileSync(`${appRoot}/app/api/admin/model-limits/route.ts`, 'utf8');
const modelLimitEditor = readFileSync(`${appRoot}/components/ModelLimitEditor.tsx`, 'utf8');
const usageModule = readFileSync(`${appRoot}/lib/server/inference-api-usage.ts`, 'utf8');
const migration = readFileSync(new URL('../../../db/migrations/V193__inference_service_api.sql', import.meta.url), 'utf8');
const unknownReservationsMigration = readFileSync(new URL('../../../db/migrations/V199__inference_usage_unknown_reservations.sql', import.meta.url), 'utf8');
const aQuantOutputOverrideMigration = readFileSync(new URL('../../../db/migrations/V200__a_quant_project_output_override.sql', import.meta.url), 'utf8');
const modelQuotaDefaultsMigration = readFileSync(new URL('../../../db/migrations/V201__inference_model_quota_defaults.sql', import.meta.url), 'utf8');
const databaseProfiles = JSON.parse(readFileSync(new URL('../../../packages/tools/scripts/config/database-profiles.json', import.meta.url), 'utf8'));

test('service credentials accept only a single printable Bearer token', () => {
  const token = 'sk-bf-test_12345678901234567890';
  assert.equal(parseInferenceBearer(`Bearer ${token}`), token);
  assert.equal(parseInferenceBearer(null), null);
  assert.equal(parseInferenceBearer(`Basic ${token}`), null);
  assert.equal(parseInferenceBearer(`Bearer ${token}, another`), null);
  assert.equal(parseInferenceBearer('Bearer too-short'), null);
  assert.equal(parseInferenceBearer(`Bearer ${token} `), null);
});

test('API key fingerprints are stable, secret-bound, and do not expose their raw token', () => {
  const token = 'sk-bf-test_12345678901234567890';
  const secret = Buffer.alloc(32, 7);
  const fingerprint = inferenceApiKeyFingerprint(token, secret);
  assert.match(fingerprint, /^[0-9a-f]{64}$/);
  assert.equal(inferenceApiKeyFingerprint(token, secret), fingerprint);
  assert.notEqual(inferenceApiKeyFingerprint(`${token}-other`, secret), fingerprint);
  assert.notEqual(inferenceApiKeyFingerprint(token, Buffer.alloc(32, 8)), fingerprint);
  assert.equal(fingerprint.includes(token), false);
});

test('client model selection is restricted to stable aliases and maps to the configured provider model', () => {
  assert.equal(isInferenceModelAlias('hashpass-small'), true);
  assert.equal(isInferenceModelAlias('../openai/gpt-4o'), false);
  assert.equal(isInferenceModelAlias('OpenAI/gpt-4o'), false);
  assert.equal(providerQualifiedModel('openai', 'gpt-4o-mini'), 'openai/gpt-4o-mini');
  assert.equal(providerQualifiedModel('openai', 'openai/gpt-4o-mini'), 'openai/gpt-4o-mini');
  assert.equal(providerQualifiedModel('openai', 'OpenAI/gpt-4o-mini'), 'openai/gpt-4o-mini');
  assert.equal(providerScopedModel('openai', 'openai/gpt-6-luna'), 'gpt-6-luna');
  assert.equal(providerScopedModel('openai', 'gpt-6-luna'), 'gpt-6-luna');
  assert.equal(providerScopedModel('openrouter', 'meta-llama/Llama-3-8B'), 'meta-llama/Llama-3-8B');

  assert.deepEqual(parseChatCompletionInput({ model: 'hashpass-small', messages: [{ role: 'user', content: 'OK' }] }), {
    body: { model: 'hashpass-small', messages: [{ role: 'user', content: 'OK' }] },
    alias: 'hashpass-small',
  });
  assert.equal(parseChatCompletionInput({ model: 'hashpass-small', messages: [], stream: true }), null);
  assert.equal(parseChatCompletionInput({ model: 'hashpass-small', messages: [{ role: 'user' }], stream: 'true' }), null);
  assert.equal(parseChatCompletionInput({ model: 'openai/gpt-4o', messages: [{ role: 'user' }] }), null);
  assert.equal(parseChatCompletionInput({ model: 'hashpass-small', messages: Array(101).fill({ role: 'user' }) }), null);
});

test('completion requests enforce model-profile output and conservative context limits', () => {
  const base = { model: 'hashpass-small', messages: [{ role: 'user', content: 'hello' }] };
  const defaults = applyProfileTokenLimits(base, 4096, 1024);
  assert.equal(defaults.ok, true);
  if (defaults.ok) assert.equal(defaults.body.max_completion_tokens, 1024);
  assert.equal(applyProfileTokenLimits({ ...base, max_tokens: 1025 }, 4096, 1024).reason, 'output_limit_exceeded');
  assert.equal(applyProfileTokenLimits({ ...base, max_completion_tokens: 128 }, 4096, 1024).ok, true);
  assert.equal(applyProfileTokenLimits({ ...base, n: 2 }, 4096, 1024).reason, 'unsupported_choice_count');
  assert.equal(applyProfileTokenLimits({ ...base, best_of: 2 }, 4096, 1024).reason, 'unsupported_choice_count');
  assert.equal(applyProfileTokenLimits({ ...base, max_tokens: 128, max_completion_tokens: 128 }, 4096, 1024).reason, 'invalid_output_limit');
  assert.equal(applyProfileTokenLimits({ ...base, messages: [{ role: 'user', content: 'x'.repeat(2000) }] }, 1024, 128).reason, 'context_limit_exceeded');
  assert.equal(applyProfileTokenLimits({ ...base, messages: [{ role: 'user', content: [{ type: 'image_url', image_url: { url: 'https://example.invalid/image' } }] }] }, 4096, 1024).reason, 'unsupported_media_input');
  assert.equal(applyProfileTokenLimits({ ...base, messages: [{ role: 'user', content: [{ type: 'image', source: { type: 'base64', data: 'AA==' } }] }] }, 4096, 1024).reason, 'unsupported_media_input');
  assert.equal(applyProfileTokenLimits(base, 1024, 1024).reason, 'invalid_profile_limits');
});

test('unknown inference outcomes release concurrency while retaining reserved token charges', () => {
  assert.match(usageModule, /SET request_status = 'unknown', completed_at = now\(\), total_tokens = reserved_tokens/);
  assert.match(usageModule, /WHEN request_status IN \('in_flight', 'unknown'\) THEN reserved_tokens/);
  assert.match(usageModule, /WHERE request_id = \$1 AND request_status IN \('in_flight', 'unknown'\)/);
  assert.match(usageModule, /CASE WHEN \$2 = 'failed' THEN 0/);
  assert.match(usageRoute, /WHEN u\.request_status IN \('in_flight', 'unknown'\) THEN u\.reserved_tokens/);
  assert.match(usageRoute, /u\.request_status IN \('completed', 'unknown'\)/);
  assert.match(chatRoute, /Leave its reservation in flight so stale-reservation cleanup can release/);
  assert.match(chatRoute, /finishInferenceApiRequest\(inferenceDb\(\), reservation\.reservation\.requestId, null, upstream\.ok\)/);
  assert.match(unknownReservationsMigration, /request_status IN \('in_flight', 'completed', 'failed', 'unknown'\)/);
  assert.deepEqual(databaseProfiles.groups['inference-relay-domain'].slice(-4), [
    'db/migrations/V198__inference_api_alias_limits_and_usage.sql',
    'db/migrations/V199__inference_usage_unknown_reservations.sql',
    'db/migrations/V200__a_quant_project_output_override.sql',
    'db/migrations/V201__inference_model_quota_defaults.sql',
  ]);
});

test('A-quant can override a shared model output cap without changing other projects', () => {
  assert.match(aQuantOutputOverrideMigration, /ADD COLUMN max_output_tokens integer/);
  assert.match(aQuantOutputOverrideMigration, /SELECT p\.project_id, m\.profile_id, 20, 8, 500, 3000000, 50000000, 4096/);
  assert.match(aQuantOutputOverrideMigration, /WHERE p\.slug = 'a-quant'/);
  assert.match(aQuantOutputOverrideMigration, /m\.provider_model_id IN \('chat-latest', 'openai\/chat-latest'\)/);
  assert.match(aQuantOutputOverrideMigration, /m\.max_output_tokens = 16/);
  assert.match(modelQuotaDefaultsMigration, /DROP TRIGGER IF EXISTS inference_model_profiles_refresh_a_quant_limits[\s\S]*?ON inference_relay\.model_profiles/i);
  assert.match(modelQuotaDefaultsMigration, /DROP FUNCTION IF EXISTS inference_relay\.refresh_a_quant_api_limits_for_profile\(\)/i);
  assert.match(modelQuotaDefaultsMigration, /DROP TRIGGER IF EXISTS inference_project_model_grants_a_quant_limits[\s\S]*?ON inference_relay\.project_model_grants/i);
  assert.match(modelQuotaDefaultsMigration, /DROP FUNCTION IF EXISTS inference_relay\.apply_a_quant_api_limits\(\)/i);
  assert.doesNotMatch(modelQuotaDefaultsMigration, /DELETE FROM inference_relay\.project_model_api_limits/i);
  assert.match(modelsRoute, /COALESCE\(l\.max_output_tokens, m\.max_output_tokens\) AS max_output_tokens/);
  assert.match(chatRoute, /COALESCE\(l\.max_output_tokens, m\.max_output_tokens\) AS max_output_tokens/);
  assert.match(internalKeyRoute, /COALESCE\(l\.max_output_tokens, m\.max_output_tokens\) AS max_output_tokens/);
  assert.match(chatRoute, /selected project model maximum/);
});

test('reselecting the active quota scope, model, or project preserves the loaded editor', () => {
  assert.match(modelLimitEditor, /function changeScope\(nextScope: ModelLimitScope\) \{\s*if \(nextScope === scope\) return;/);
  assert.match(modelLimitEditor, /function selectProfile\(profileId: string\) \{\s*if \(profileId === selectedProfileId\) return;/);
  assert.match(modelLimitEditor, /function selectProject\(projectId: string\) \{\s*if \(projectId === selectedProjectId\) return;/);
});

test('admins can set per-model defaults and field-level project overrides that enforce and display consistently', () => {
  assert.match(modelQuotaDefaultsMigration, /CREATE TABLE inference_relay\.model_profile_api_limits/i);
  assert.match(modelQuotaDefaultsMigration, /ALTER COLUMN requests_per_minute DROP NOT NULL/i);
  assert.match(modelQuotaDefaultsMigration, /ADD COLUMN max_context_tokens integer/i);
  assert.match(modelQuotaDefaultsMigration, /inherited by each project unless overridden/i);
  assert.match(modelLimitsRoute, /requireAdminRequest\(request\)/);
  assert.match(modelLimitsRoute, /requireAdminRequest\(request, true\)/);
  assert.match(modelLimitsRoute, /project_model_limits\.updated/);
  assert.match(modelLimitsRoute, /project_model_limits\.reset/);
  assert.match(modelLimitsRoute, /COALESCE\(max_context_tokens, \$2\) <= COALESCE\(max_output_tokens, \$3\)/);
  assert.match(usageModule, /COALESCE\(project\.requests_per_minute, defaults\.requests_per_minute\)/);
  assert.match(usageModule, /COALESCE\(project\.tokens_per_month, defaults\.tokens_per_month\)/);
  assert.match(usageModule, /project_model_grants[\s\S]*?FOR UPDATE/);
  assert.match(chatRoute, /COALESCE\(l\.max_context_tokens, m\.max_context_tokens\) AS max_context_tokens/);
  assert.match(modelsRoute, /LEFT JOIN inference_relay\.model_profile_api_limits defaults/);
  assert.match(internalKeyRoute, /COALESCE\(l\.max_output_tokens, m\.max_output_tokens\)/);
  assert.match(usageRoute, /COALESCE\(l\.requests_per_minute, defaults\.requests_per_minute\)/);
});

test('service API request JSON is bounded and must be a JSON object', async () => {
  const valid = new Request('https://hash.technology/api/v1/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ model: 'hashpass-small', messages: [{ role: 'user', content: 'OK' }] }),
  });
  assert.deepEqual(await readBoundedInferenceJson(valid), {
    model: 'hashpass-small',
    messages: [{ role: 'user', content: 'OK' }],
  });

  const tooLarge = new Request('https://hash.technology/api/v1/chat/completions', {
    method: 'POST',
    body: JSON.stringify({ payload: 'x'.repeat(64) }),
  });
  await assert.rejects(readBoundedInferenceJson(tooLarge, 32), InferenceApiBodyTooLargeError);

  const array = new Request('https://hash.technology/api/v1/chat/completions', { method: 'POST', body: '[]' });
  await assert.rejects(readBoundedInferenceJson(array), /JSON object/);
});

test('inference requests authenticate active keys, resolve a project alias, and forward only to Bifrost chat completions', () => {
  assert.match(chatRoute, /authenticateInferenceApiKey\(request\.headers\.get\('authorization'\)\)/);
  assert.match(chatRoute, /\$2 = ANY\(k\.allowed_model_aliases\)/);
  assert.match(chatRoute, /COALESCE\(l\.max_context_tokens, m\.max_context_tokens\) AS max_context_tokens,\s+COALESCE\(l\.max_output_tokens, m\.max_output_tokens\) AS max_output_tokens/);
  assert.match(chatRoute, /applyProfileTokenLimits\(parsed\.body, model\.max_context_tokens, model\.max_output_tokens\)/);
  assert.match(chatRoute, /g\.status = 'active'/);
  assert.match(chatRoute, /c\.status = 'active' AND c\.terms_review_status = 'approved'/);
  assert.match(chatRoute, /providerQualifiedModel\(model\.provider_code, model\.provider_model_id\)/);
  assert.match(chatRoute, /forwardBifrostChatCompletion\(auth\.token/);
  assert.match(chatRoute, /AbortSignal\.timeout\(120_000\)/);
  assert.doesNotMatch(chatRoute, /request\.url.*fetch|new URL\(.*request/);
  assert.match(modelsRoute, /unnest\(k\.allowed_model_aliases\)/);
  assert.match(modelsRoute, /c\.terms_review_status = 'approved'/);
});

test('provider linking accepts an existing enabled Bifrost key ID without accepting credential material', () => {
  assert.match(providerLinkRoute, /listBifrostProviderKeys\(provider\.id\)/);
  assert.match(providerLinkRoute, /candidate\.id === bifrostProviderKeyId && candidate\.enabled/);
  assert.match(providerLinkRoute, /termsReviewReference/);
  assert.doesNotMatch(providerLinkRoute, /input\.credential/);
});

test('admin key creation rejects a Bifrost secret the public API cannot authenticate', () => {
  assert.match(internalKeyRoute, /parseInferenceBearer\(`Bearer \$\{created\.value\}`\)/);
  assert.match(internalKeyRoute, /deleteBifrostVirtualKey\(created\.id\)/);
});

test('key revocation disables local access before Bifrost cleanup and allows safe retry', () => {
  const disableIndex = internalKeyRoute.indexOf("SET status = 'disabled'");
  const cleanupIndex = internalKeyRoute.indexOf('await deleteBifrostVirtualKey(bifrostKeyId)');
  const finalizeIndex = internalKeyRoute.indexOf("SET status = 'revoked', revoked_at = COALESCE(revoked_at, now())");
  assert.ok(disableIndex >= 0 && cleanupIndex > disableIndex && finalizeIndex > cleanupIndex);
  assert.match(internalKeyRoute, /key\.status !== 'active' && key\.status !== 'disabled'/);
  assert.match(internalKeyRoute, /status: 'disabled', cleanup: 'pending'/);
  assert.match(internalKeyRoute, /status: 'disabled', cleanup: 'complete'/);
  assert.match(internalKeyRoute, /internal_virtual_key\.revocation_requested/);
  assert.match(internalKeyRoute, /internal_virtual_key\.revoked/);
  assert.match(internalKeyRoute, /if \(key\.status === 'revoked'\)/);
  assert.match(internalKeyRoute, /if \(current\.status === 'revoked'\)/);
});

test('partner project registration requires and audits an admin approval reference', () => {
  assert.match(projectRoute, /projectKind === 'partner' && !partnerApprovalReference/);
  assert.match(projectRoute, /WHERE u\.hashpass_user_id = \$7 AND u\.status = 'active'/);
  assert.match(projectRoute, /partner_approved_by_user_id/);
  assert.match(projectRoute, /'partner_project\.approved'/);
  assert.match(projectRoute, /partner_approval_reference/);
});

test('V193 records partner approval and stores only a one-way API key fingerprint', () => {
  assert.match(migration, /project_kind text NOT NULL DEFAULT 'first_party'/);
  assert.match(migration, /partner_approval_reference/);
  assert.match(migration, /partner_approved_by_user_id/);
  assert.match(migration, /api_key_fingerprint text/);
  assert.match(migration, /CREATE UNIQUE INDEX inference_internal_virtual_keys_api_fingerprint_idx/);
});
