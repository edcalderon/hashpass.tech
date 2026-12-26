import { timingSafeEqual } from 'node:crypto';
import type { AuthQrRelyingParty, ClientRegistration } from './types';

function parseOrigins(value: string | undefined): string[] {
  if (!value) return [];
  return [...new Set(value.split(',').map((origin) => origin.trim()).filter(isExactOrigin))];
}

function isExactOrigin(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      url.origin === value &&
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash &&
      (url.protocol === 'https:' || (process.env.NODE_ENV !== 'production' && url.hostname === 'localhost'))
    );
  } catch {
    return false;
  }
}

function registrations(): Map<string, ClientRegistration> {
  const clubOrigins = parseOrigins(process.env.HASHPASS_CLUB_AUTH_ORIGINS);
  const registeredClubOrigins = [...new Set(['https://hashpass.club', ...clubOrigins])];
  const inferenceOrigins = parseOrigins(process.env.HASHPASS_INFERENCE_AUTH_ORIGINS);

  return new Map([
    [
      'hashpass-club',
      {
        clientId: 'hashpass-club',
        displayName: 'HashPass Club',
        defaultOrigin: 'https://hashpass.club',
        allowedOrigins: process.env.NODE_ENV === 'production'
          ? registeredClubOrigins
          : [...new Set([...registeredClubOrigins, 'http://localhost:3000'])],
        audience: 'hashpass-club',
        scopes: ['openid', 'profile', 'email'],
        approvalText: 'Sign in to HashPass Club with your Hashpass account.',
        confidential: false,
      },
    ],
    [
      'hashpass-inference-console',
      {
        clientId: 'hashpass-inference-console',
        displayName: 'Hashpass Inference',
        allowedOrigins: inferenceOrigins,
        audience: 'hashpass-inference',
        scopes: ['openid', 'profile', 'email', 'inference:console'],
        approvalText: 'Sign in to the Hashpass Inference console with your Hashpass account.',
        confidential: true,
      },
    ],
  ]);
}

export function resolveAuthQrRelyingParty(clientId: unknown, origin?: unknown): AuthQrRelyingParty | null {
  const resolvedClientId = typeof clientId === 'string' && clientId ? clientId : 'hashpass-club';
  const registration = registrations().get(resolvedClientId);
  if (!registration) return null;

  const resolvedOrigin = typeof origin === 'string' && origin ? origin : registration.defaultOrigin;
  if (!resolvedOrigin || !registration.allowedOrigins.includes(resolvedOrigin)) return null;

  return {
    clientId: registration.clientId,
    displayName: registration.displayName,
    origin: resolvedOrigin,
    audience: registration.audience,
    scopes: registration.scopes,
    approvalText: registration.approvalText,
    confidential: registration.confidential,
  };
}

export function isRelyingPartyRequestAuthorized(request: Request, relyingParty: AuthQrRelyingParty): boolean {
  if (!relyingParty.confidential) return true;

  const expectedSecret = process.env.HASHPASS_INFERENCE_AUTH_CLIENT_SECRET;
  if (!expectedSecret) return false;

  const authorization = request.headers.get('authorization');
  if (!authorization?.startsWith('Basic ')) return false;

  let supplied: string;
  try {
    supplied = Buffer.from(authorization.slice('Basic '.length), 'base64').toString('utf8');
  } catch {
    return false;
  }

  const separator = supplied.indexOf(':');
  if (separator < 0 || supplied.slice(0, separator) !== relyingParty.clientId) return false;
  const actualSecret = Buffer.from(supplied.slice(separator + 1));
  const expected = Buffer.from(expectedSecret);
  return actualSecret.length === expected.length && timingSafeEqual(actualSecret, expected);
}

export function publicRelyingParty(relyingParty: AuthQrRelyingParty) {
  return {
    clientId: relyingParty.clientId,
    displayName: relyingParty.displayName,
    origin: relyingParty.origin,
    audience: relyingParty.audience,
    scopes: relyingParty.scopes,
    approvalText: relyingParty.approvalText,
  };
}
