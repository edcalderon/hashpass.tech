import { timingSafeEqual } from 'node:crypto';

export function exactOriginMatches(origin: string | null, expectedOrigin: string): boolean {
  return origin === expectedOrigin;
}

export function readCookieValue(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  let matched: string | null = null;
  for (const part of cookieHeader.split(';')) {
    const separator = part.indexOf('=');
    if (separator < 0 || part.slice(0, separator).trim() !== name) continue;
    if (matched !== null) return null;
    try {
      matched = decodeURIComponent(part.slice(separator + 1).trim());
    } catch {
      return null;
    }
  }
  return matched;
}

export function safeEqualText(actual: string, expected: string): boolean {
  const actualBuffer = Buffer.from(actual);
  const expectedBuffer = Buffer.from(expected);
  return actualBuffer.length === expectedBuffer.length && timingSafeEqual(actualBuffer, expectedBuffer);
}

export function adminRequestStatus(
  isGlobalAdmin: boolean,
  mutation: boolean,
  originAllowed: () => boolean,
  csrfValid: () => boolean,
): number | null {
  if (!isGlobalAdmin) return 401;
  if (mutation && (!originAllowed() || !csrfValid())) return 403;
  return null;
}
