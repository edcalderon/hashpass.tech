import type { StepUpProofStore } from "./auth/step-up.js";
import type { AuthSessionStore } from "./auth/types.js";

export type HashpassEnvironment = "production" | "development" | "local";

export interface AuthQrRelyingPartyOptions {
  /** Registered Hashpass Auth client identifier. Defaults to the public HashPass Club client. */
  clientId?: string | undefined;
  /** Exact registered origin for a confidential server-side relying party. */
  clientOrigin?: string | undefined;
}

export interface HashpassSdkOptions {
  /** Public application identifier issued by Hashpass. Never put a client secret here. */
  appId: string;
  environment?: HashpassEnvironment | undefined;
  baseUrl?: string | undefined;
  /** Base URL of the HashPass Links API (hashpass.link) that backs HashPass Auth (QR login) -- a separate service from the main Hashpass API. No default yet (DNS/infra pending); required only if `client.authQr` is used. */
  linksApiBaseUrl?: string | undefined;
  /** Optional registered relying-party identity sent when starting HashPass Auth QR login. */
  authQr?: AuthQrRelyingPartyOptions | undefined;
  fetch?: typeof globalThis.fetch | undefined;
  headers?: Record<string, string> | undefined;
  timeoutMs?: number | undefined;
  retry?: Partial<RetryPolicy> | undefined;
  /** Persistent session storage supplied by the host (Keychain, local storage, etc.). */
  sessionStore?: AuthSessionStore | undefined;
  /** Persistent storage for the isolated support visitor credential. */
  supportSessionStore?: AuthSessionStore | undefined;
  /** Where step-up proofs (short-lived PIN confirmations) are kept. Defaults to memory; never store the PIN itself. */
  stepUpStore?: StepUpProofStore | undefined;
  /** Advanced primary token provider. Takes precedence over the built-in session provider. */
  auth?: AuthProvider | undefined;
}

export interface RetryPolicy {
  attempts: number;
  baseDelayMs: number;
  maxDelayMs: number;
}

export interface AuthProvider {
  getAccessToken(): string | null | Promise<string | null>;
  onUnauthorized?(): void | Promise<void>;
}

export interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined> | undefined;
  headers?: Record<string, string> | undefined;
  signal?: AbortSignal | undefined;
  authenticated?: boolean | undefined;
  idempotencyKey?: string | undefined;
}

export interface Page<T> {
  items: T[];
  nextCursor?: string;
}
