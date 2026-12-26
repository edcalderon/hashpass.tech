import type { AuthQrLoginRequest, AuthQrMetadataResponse } from '../types/auth-qr';

const API_PATH = 'api/v1/auth/qr/challenges';
const REQUEST_TIMEOUT_MS = 15_000;

export async function getAuthQrLoginRequest(
  challengeId: string,
  signal?: AbortSignal,
): Promise<AuthQrLoginRequest> {
  const baseUrl = process.env.EXPO_PUBLIC_LINKS_API_BASE_URL;
  if (!baseUrl) throw new Error('Links API URL is not configured');

  const url = new URL(
    `${API_PATH}/${encodeURIComponent(challengeId)}/metadata`,
    `${baseUrl.replace(/\/$/, '')}/`,
  );
  const controller = new AbortController();
  const abortFromCaller = () => controller.abort(signal?.reason);
  if (signal?.aborted) abortFromCaller();
  else signal?.addEventListener('abort', abortFromCaller, { once: true });
  const timeout = setTimeout(() => controller.abort(new Error('Links API request timed out')), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        accept: 'application/json',
        'x-hashpass-app-id': process.env.EXPO_PUBLIC_HASHPASS_APP_ID || 'hashpass-mobile-app',
      },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error('Unable to load the login request');

    const payload: unknown = await response.json();
    if (!isAuthQrMetadataResponse(payload)) {
      throw new Error('The login request metadata is invalid');
    }
    return payload.relyingParty;
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener('abort', abortFromCaller);
  }
}

function isAuthQrMetadataResponse(value: unknown): value is AuthQrMetadataResponse {
  if (!value || typeof value !== 'object' || !('relyingParty' in value)) return false;
  const relyingParty = value.relyingParty;
  return Boolean(
    relyingParty &&
      typeof relyingParty === 'object' &&
      'clientId' in relyingParty && typeof relyingParty.clientId === 'string' &&
      'displayName' in relyingParty && typeof relyingParty.displayName === 'string' &&
      'origin' in relyingParty && typeof relyingParty.origin === 'string' &&
      'audience' in relyingParty && typeof relyingParty.audience === 'string' &&
      'scopes' in relyingParty && Array.isArray(relyingParty.scopes) &&
      relyingParty.scopes.every((scope) => typeof scope === 'string') &&
      'approvalText' in relyingParty && typeof relyingParty.approvalText === 'string',
  );
}
