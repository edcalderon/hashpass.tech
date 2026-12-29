import test from 'node:test';
import assert from 'node:assert/strict';
import { isBifrostModelAvailable } from '../lib/server/bifrost-model-availability.ts';

function snapshot(model, provider = { id: 'openai', enabled: true }) {
  return {
    status: { status: 'available', data: { healthy: true } },
    providers: { status: 'available', data: [provider] },
    models: { status: 'available', data: [model] },
  };
}

test('accepts both raw and provider-qualified Bifrost model IDs', () => {
  assert.equal(isBifrostModelAvailable(snapshot({ id: 'openai/gpt-6-luna', provider: null }), 'openai', 'gpt-6-luna'), true);
  assert.equal(isBifrostModelAvailable(snapshot({ id: 'gpt-6-luna', provider: 'openai' }), 'openai', 'gpt-6-luna'), true);
  assert.equal(isBifrostModelAvailable(snapshot({ id: 'openai/gpt-6-luna', provider: 'openai' }), 'openai', 'openai/gpt-6-luna'), true);
});

test('rejects provider mismatches and disabled providers', () => {
  assert.equal(isBifrostModelAvailable(snapshot({ id: 'openai/gpt-6-luna', provider: 'anthropic' }), 'openai', 'gpt-6-luna'), false);
  assert.equal(isBifrostModelAvailable(snapshot({ id: 'openai/gpt-6-luna', provider: 'openai' }, { id: 'openai', enabled: false }), 'openai', 'gpt-6-luna'), false);
});

test('accepts provider-native model IDs that contain a slash', () => {
  assert.equal(isBifrostModelAvailable(snapshot({ id: 'meta-llama/Llama-3-8B', provider: 'openrouter' }, { id: 'openrouter', enabled: true }), 'openrouter', 'meta-llama/Llama-3-8B'), true);
});
