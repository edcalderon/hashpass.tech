export type InferenceSmokeErrorCode =
  | 'invalid_request'
  | 'run_already_used'
  | 'bifrost_unavailable'
  | 'provider_key_ambiguous'
  | 'provider_key_unavailable'
  | 'model_unavailable'
  | 'smoke_scope_conflict'
  | 'key_creation_failed'
  | 'models_route_failed'
  | 'completion_route_failed'
  | 'key_cleanup_failed'
  | 'internal_error';

export type InferenceSmokeScope = {
  projectId: string;
  connectionId: string;
  profileId: string;
  providerCode: string;
  providerModelId: string;
  providerKeyId: string;
  alias: string;
};

export type InferenceSmokeTemporaryKey = {
  bindingId: string;
  bifrostKeyId: string;
  value: string;
};

export type InferenceSmokeCompletionUsage = {
  prompt_tokens: number | null;
  completion_tokens: number | null;
  total_tokens: number | null;
};

export type InferenceSmokeCompletion = {
  requestId: string | null;
  usage: InferenceSmokeCompletionUsage;
  latencyMs: number;
};
