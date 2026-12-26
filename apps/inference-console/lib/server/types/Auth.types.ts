export interface StoredTokens {
  accessToken: string;
  refreshToken: string;
}

export interface VerifiedIdentity {
  userId: string;
  issuer: string;
  subject: string;
  email: string | null;
  emailVerified: boolean;
}

export interface JwtClaims {
  iss?: unknown;
  sub?: unknown;
  aud?: unknown;
  exp?: unknown;
}

export interface InferenceSession {
  sessionId: string;
  userId: string;
  issuer: string;
  subject: string;
  clientId: string;
  clientAudience: string;
  clientScopes: string[];
  email: string | null;
  emailVerified: boolean;
  globalAdmin: boolean;
  csrfToken: string;
}
