import { createHmac, hkdfSync } from 'node:crypto';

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
  const prefix = `${providerCode}/`;
  return providerModelId.startsWith(prefix) ? providerModelId : `${prefix}${providerModelId}`;
}

export function parseChatCompletionInput(value: unknown): { body: Record<string, unknown>; alias: string } | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const body = value as Record<string, unknown>;
  if (!isInferenceModelAlias(body.model)) return null;
  if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 100) return null;
  if (body.stream !== undefined && typeof body.stream !== 'boolean') return null;
  return { body, alias: body.model };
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
