import type { InferenceClientContext } from './types';

export const INFERENCE_CLIENT_ID = 'hashpass-inference-console';
export const INFERENCE_CLIENT_AUDIENCE = 'hashpass-inference';
export const INFERENCE_CLIENT_SCOPES = ['openid', 'profile', 'email', 'inference:console'] as const;

export function registeredInferenceContext(value: unknown): InferenceClientContext | null {
  if (!value || typeof value !== 'object') return null;
  const candidate = value as Record<string, unknown>;
  const scopes = candidate.scopes;
  if (
    candidate.clientId !== INFERENCE_CLIENT_ID ||
    candidate.audience !== INFERENCE_CLIENT_AUDIENCE ||
    !Array.isArray(scopes) ||
    scopes.length !== INFERENCE_CLIENT_SCOPES.length ||
    !INFERENCE_CLIENT_SCOPES.every((scope) => scopes.includes(scope))
  ) {
    return null;
  }
  return {
    clientId: INFERENCE_CLIENT_ID,
    audience: INFERENCE_CLIENT_AUDIENCE,
    scopes: [...INFERENCE_CLIENT_SCOPES],
  };
}

export function sameInferenceContext(left: InferenceClientContext, right: InferenceClientContext): boolean {
  return left.clientId === right.clientId &&
    left.audience === right.audience &&
    left.scopes.length === right.scopes.length &&
    left.scopes.every((scope) => right.scopes.includes(scope));
}
