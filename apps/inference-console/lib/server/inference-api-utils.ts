import { createHmac, hkdfSync } from 'node:crypto';
import type { ProfileTokenLimitResult } from './types/InferenceApi.types';

const API_KEY_FINGERPRINT_SALT = Buffer.from('hashpass-inference-api-key-fingerprint-v1', 'utf8');
const API_KEY_FINGERPRINT_INFO = Buffer.from('hmac-sha256', 'utf8');
const MODEL_ALIAS_PATTERN = /^[a-z0-9][a-z0-9._-]{1,119}$/;

export class InferenceApiBodyTooLargeError extends Error {
  constructor() {
    super('Inference API request body is too large');
    this.name = 'InferenceApiBodyTooLargeError';
  }
}

export function parseInferenceBearer(header: string | null): string | null {
  if (!header) return null;
  const match = /^Bearer ([A-Za-z0-9._~+\/=\-]{16,4096})$/i.exec(header);
  return match?.[1] ?? null;
}

export function inferenceApiKeyFingerprint(token: string, secret: Uint8Array): string {
  const derivedKey = Buffer.from(hkdfSync('sha256', secret, API_KEY_FINGERPRINT_SALT, API_KEY_FINGERPRINT_INFO, 32));
  return createHmac('sha256', derivedKey).update(token, 'utf8').digest('hex');
}

export function isInferenceModelAlias(value: unknown): value is string {
  return typeof value === 'string' && MODEL_ALIAS_PATTERN.test(value);
}

export function providerQualifiedModel(providerCode: string, providerModelId: string): string {
  const prefix = `${providerCode.toLowerCase()}/`;
  return providerModelId.toLowerCase().startsWith(prefix)
    ? `${prefix}${providerModelId.slice(prefix.length)}`
    : `${prefix}${providerModelId}`;
}

export function providerScopedModel(providerCode: string, providerModelId: string): string {
  const prefix = `${providerCode.toLowerCase()}/`;
  return providerModelId.toLowerCase().startsWith(prefix)
    ? providerModelId.slice(prefix.length)
    : providerModelId;
}

export function parseChatCompletionInput(value: unknown): { body: Record<string, unknown>; alias: string } | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const body = value as Record<string, unknown>;
  if (!isInferenceModelAlias(body.model)) return null;
  if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 100) return null;
  if (body.stream !== undefined && typeof body.stream !== 'boolean') return null;
  return { body, alias: body.model };
}

function containsUncountableMedia(value: unknown): boolean {
  const mediaTypes = new Set(['image', 'image_url', 'input_image', 'image_file', 'audio', 'audio_url', 'input_audio', 'output_audio', 'video', 'video_url', 'input_video', 'file', 'file_id']);
  const pending = [value];
  while (pending.length > 0) {
    const current = pending.pop();
    if (Array.isArray(current)) {
      for (const child of current) pending.push(child);
      continue;
    }
    if (!current || typeof current !== 'object') continue;
    const record = current as Record<string, unknown>;
    if (typeof record.type === 'string' && mediaTypes.has(record.type.toLowerCase())) return true;
    for (const [key, child] of Object.entries(record)) {
      if (mediaTypes.has(key.toLowerCase())) return true;
      pending.push(child);
    }
  }
  return false;
}

export function applyProfileTokenLimits(
  input: Record<string, unknown>,
  maxContextTokens: number,
  maxOutputTokens: number,
): ProfileTokenLimitResult {
  if (
    !Number.isSafeInteger(maxContextTokens) || !Number.isSafeInteger(maxOutputTokens) ||
    maxContextTokens < 1 || maxOutputTokens < 1 || maxOutputTokens >= maxContextTokens
  ) return { ok: false, reason: 'invalid_profile_limits' };

  if (containsUncountableMedia(input)) return { ok: false, reason: 'unsupported_media_input' };
  if ((input.n !== undefined && input.n !== 1) || (input.best_of !== undefined && input.best_of !== 1)) {
    return { ok: false, reason: 'unsupported_choice_count' };
  }
  const hasMaxTokens = Object.hasOwn(input, 'max_tokens');
  const hasMaxCompletionTokens = Object.hasOwn(input, 'max_completion_tokens');
  if (hasMaxTokens && hasMaxCompletionTokens) return { ok: false, reason: 'invalid_output_limit' };
  const outputField = hasMaxCompletionTokens ? 'max_completion_tokens' : 'max_tokens';
  const requestedOutput = hasMaxCompletionTokens
    ? input.max_completion_tokens
    : hasMaxTokens
      ? input.max_tokens
      : maxOutputTokens;
  if (!Number.isSafeInteger(requestedOutput) || (requestedOutput as number) < 1) {
    return { ok: false, reason: 'invalid_output_limit' };
  }
  const outputTokens = requestedOutput as number;
  if (outputTokens > maxOutputTokens) return { ok: false, reason: 'output_limit_exceeded' };

  const body = { ...input, [outputField]: outputTokens };
  const messageCount = Array.isArray(input.messages) ? input.messages.length : 0;
  // UTF-8 bytes bound text token count conservatively; the margin covers chat
  // framing and provider-added message overhead. Media payload tokenization is
  // provider-specific, so it fails closed above instead of bypassing the cap.
  const conservativeInputTokens = Buffer.byteLength(JSON.stringify(body), 'utf8') + (messageCount * 32) + 256;
  if (conservativeInputTokens + outputTokens > maxContextTokens) {
    return { ok: false, reason: 'context_limit_exceeded' };
  }
  return { ok: true, body, outputTokens, conservativeInputTokens };
}

export async function readBoundedInferenceJson(request: Request, maximumBytes = 1_048_576): Promise<unknown> {
  const contentLength = Number(request.headers.get('content-length') ?? 0);
  if (Number.isFinite(contentLength) && contentLength > maximumBytes) throw new InferenceApiBodyTooLargeError();
  if (!request.body) throw new Error('Inference API request body is required');

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maximumBytes) {
      await reader.cancel();
      throw new InferenceApiBodyTooLargeError();
    }
    chunks.push(value);
  }

  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  const value = JSON.parse(new TextDecoder().decode(bytes)) as unknown;
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Inference API request must be a JSON object');
  return value;
}
