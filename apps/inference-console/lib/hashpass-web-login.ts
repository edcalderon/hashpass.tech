const CHALLENGE_ID_PATTERN = /^[A-Za-z0-9_-]{16,128}$/;

export function buildHashpassWebConnectUrl(challengeId: string, hostname: string): string {
  if (!CHALLENGE_ID_PATTERN.test(challengeId)) {
    throw new Error('HASHPASS sign-in challenge is invalid');
  }

  const appOrigin = hostname === 'localhost' || hostname === '127.0.0.1'
    ? 'http://localhost:8081'
    : hostname.startsWith('dev.') || hostname.includes('-dev.')
      ? 'https://dev.hashpass.tech'
      : 'https://hashpass.tech';
  const params = new URLSearchParams({ source: 'web', ref: 'inference-console', challengeId });

  // The slash is required: the static web export drops query parameters when
  // S3 redirects /auth/connect to /auth/connect/.
  return `${appOrigin}/auth/connect/?${params.toString()}`;
}
