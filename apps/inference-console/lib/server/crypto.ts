import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { sessionEncryptionKey } from './config';

export function hashOpaqueId(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

export function encryptJson(value: unknown): Buffer {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', sessionEncryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(value), 'utf8'), cipher.final()]);
  return Buffer.concat([Buffer.from([1]), iv, cipher.getAuthTag(), encrypted]);
}

export function decryptJson<T>(payload: Buffer): T {
  if (payload.length < 30 || payload[0] !== 1) throw new Error('Encrypted session data is invalid');
  const iv = payload.subarray(1, 13);
  const tag = payload.subarray(13, 29);
  const encrypted = payload.subarray(29);
  const decipher = createDecipheriv('aes-256-gcm', sessionEncryptionKey(), iv);
  decipher.setAuthTag(tag);
  const value = Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf8');
  return JSON.parse(value) as T;
}

export function csrfTokenForSession(sessionId: string): string {
  return createHmac('sha256', sessionEncryptionKey()).update(`hashpass-inference-csrf:${sessionId}`).digest('base64url');
}

export function safeEqualText(actual: string, expected: string): boolean {
  const actualBuffer = Buffer.from(actual);
  const expectedBuffer = Buffer.from(expected);
  return actualBuffer.length === expectedBuffer.length && timingSafeEqual(actualBuffer, expectedBuffer);
}
