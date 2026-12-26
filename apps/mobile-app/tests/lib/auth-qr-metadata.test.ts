/// <reference types="jest" />

import { getAuthQrLoginRequest } from '../../lib/auth-qr-metadata';

const validMetadata = {
  relyingParty: {
    clientId: 'hashpass-club',
    displayName: 'HashPass Club',
    origin: 'https://hashpass.club',
    audience: 'hashpass-club',
    scopes: ['openid', 'profile'],
    approvalText: 'Sign in to HashPass Club with your Hashpass account.',
  },
};

const responseFor = (payload: unknown, ok = true) => ({
  ok,
  json: async () => payload,
}) as Response;

describe('getAuthQrLoginRequest', () => {
  const originalBaseUrl = process.env.EXPO_PUBLIC_LINKS_API_BASE_URL;
  const originalAppId = process.env.EXPO_PUBLIC_HASHPASS_APP_ID;
  const originalFetch = global.fetch;

  beforeEach(() => {
    process.env.EXPO_PUBLIC_LINKS_API_BASE_URL = 'https://links.hashpass.tech/';
    delete process.env.EXPO_PUBLIC_HASHPASS_APP_ID;
    global.fetch = jest.fn() as unknown as typeof fetch;
  });

  afterEach(() => {
    if (originalBaseUrl === undefined) delete process.env.EXPO_PUBLIC_LINKS_API_BASE_URL;
    else process.env.EXPO_PUBLIC_LINKS_API_BASE_URL = originalBaseUrl;
    if (originalAppId === undefined) delete process.env.EXPO_PUBLIC_HASHPASS_APP_ID;
    else process.env.EXPO_PUBLIC_HASHPASS_APP_ID = originalAppId;
    global.fetch = originalFetch;
    jest.useRealTimers();
  });

  it('rejects when the Links API URL is not configured', async () => {
    delete process.env.EXPO_PUBLIC_LINKS_API_BASE_URL;

    await expect(getAuthQrLoginRequest('challenge-1')).rejects.toThrow('Links API URL is not configured');
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('fetches the encoded challenge metadata and returns the validated relying party', async () => {
    process.env.EXPO_PUBLIC_HASHPASS_APP_ID = 'test-mobile-client';
    (global.fetch as jest.Mock).mockResolvedValue(responseFor(validMetadata));
    const caller = new AbortController();

    await expect(getAuthQrLoginRequest('challenge/with space', caller.signal)).resolves.toEqual(validMetadata.relyingParty);

    expect(global.fetch).toHaveBeenCalledWith(
      new URL('https://links.hashpass.tech/api/v1/auth/qr/challenges/challenge%2Fwith%20space/metadata'),
      expect.objectContaining({
        method: 'GET',
        headers: { accept: 'application/json', 'x-hashpass-app-id': 'test-mobile-client' },
        signal: expect.any(AbortSignal),
      }),
    );
  });

  it('uses the mobile app id fallback when no public app id is configured', async () => {
    (global.fetch as jest.Mock).mockResolvedValue(responseFor(validMetadata));

    await getAuthQrLoginRequest('challenge-1');

    expect(global.fetch).toHaveBeenCalledWith(
      expect.any(URL),
      expect.objectContaining({ headers: { accept: 'application/json', 'x-hashpass-app-id': 'hashpass-mobile-app' } }),
    );
  });

  it('rejects unsuccessful API responses', async () => {
    (global.fetch as jest.Mock).mockResolvedValue(responseFor({}, false));

    await expect(getAuthQrLoginRequest('challenge-1')).rejects.toThrow('Unable to load the login request');
  });

  it.each([
    ['a non-object response', null],
    ['a missing relying party', {}],
    ['a missing client id', { relyingParty: { ...validMetadata.relyingParty, clientId: undefined } }],
    ['a non-string scope', { relyingParty: { ...validMetadata.relyingParty, scopes: ['openid', 7] } }],
    ['a non-string approval message', { relyingParty: { ...validMetadata.relyingParty, approvalText: 7 } }],
  ])('rejects malformed metadata: %s', async (_label, payload) => {
    (global.fetch as jest.Mock).mockResolvedValue(responseFor(payload));

    await expect(getAuthQrLoginRequest('challenge-1')).rejects.toThrow('The login request metadata is invalid');
  });

  it('propagates caller cancellation to the in-flight request', async () => {
    (global.fetch as jest.Mock).mockImplementation((_input: URL, init: RequestInit) => new Promise((_resolve, reject) => {
      init.signal?.addEventListener('abort', () => reject(init.signal?.reason), { once: true });
    }));
    const caller = new AbortController();
    const reason = new Error('screen closed');
    const request = getAuthQrLoginRequest('challenge-1', caller.signal);

    caller.abort(reason);

    await expect(request).rejects.toBe(reason);
  });
});
