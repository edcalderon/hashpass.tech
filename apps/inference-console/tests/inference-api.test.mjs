import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  InferenceApiBodyTooLargeError,
  inferenceApiKeyFingerprint,
  isInferenceModelAlias,
  parseChatCompletionInput,
  parseInferenceBearer,
  providerQualifiedModel,
  readBoundedInferenceJson,
} from '../lib/server/inference-api-utils.ts';

const appRoot = fileURLToPath(new URL('../', import.meta.url));
const chatRoute = readFileSync(`${appRoot}/app/api/v1/chat/completions/route.ts`, 'utf8');
const modelsRoute = readFileSync(`${appRoot}/app/api/v1/models/route.ts`, 'utf8');
const providerLinkRoute = readFileSync(`${appRoot}/app/api/admin/provider-connections/link/route.ts`, 'utf8');
const projectRoute = readFileSync(`${appRoot}/app/api/admin/projects/route.ts`, 'utf8');
const internalKeyRoute = readFileSync(`${appRoot}/app/api/admin/internal-keys/route.ts`, 'utf8');
const migration = readFileSync(new URL('../../../db/migrations/V193__inference_service_api.sql', import.meta.url), 'utf8');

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

  assert.deepEqual(parseChatCompletionInput({ model: 'hashpass-small', messages: [{ role: 'user', content: 'OK' }] }), {
    body: { model: 'hashpass-small', messages: [{ role: 'user', content: 'OK' }] },
    alias: 'hashpass-small',
  });
  assert.equal(parseChatCompletionInput({ model: 'hashpass-small', messages: [], stream: true }), null);
  assert.equal(parseChatCompletionInput({ model: 'hashpass-small', messages: [{ role: 'user' }], stream: 'true' }), null);
  assert.equal(parseChatCompletionInput({ model: 'openai/gpt-4o', messages: [{ role: 'user' }] }), null);
  assert.equal(parseChatCompletionInput({ model: 'hashpass-small', messages: Array(101).fill({ role: 'user' }) }), null);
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
