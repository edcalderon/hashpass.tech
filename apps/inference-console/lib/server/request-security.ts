import { timingSafeEqual } from 'node:crypto';

export function exactOriginMatches(origin: string | null, expectedOrigin: string): boolean {
  return origin === expectedOrigin;
}

export function safeEqualText(actual: string, expected: string): boolean {
  const actualBuffer = Buffer.from(actual);
  const expectedBuffer = Buffer.from(expected);
  return actualBuffer.length === expectedBuffer.length && timingSafeEqual(actualBuffer, expectedBuffer);
}
