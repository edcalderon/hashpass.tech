export type InferenceApiKeyRecord = {
  binding_id: string;
  project_id: string;
  bifrost_virtual_key_id: string;
};

export type InferenceApiModelRecord = {
  public_alias: string;
};

export type InferenceApiResolvedModel = {
  public_alias: string;
  provider_code: string;
  provider_model_id: string;
  max_context_tokens: number;
  max_output_tokens: number;
};

export type ProfileTokenLimitResult =
  | { ok: true; body: Record<string, unknown>; outputTokens: number; conservativeInputTokens: number }
  | { ok: false; reason: 'invalid_profile_limits' | 'invalid_output_limit' | 'output_limit_exceeded' | 'context_limit_exceeded' | 'unsupported_media_input' | 'unsupported_choice_count' };

export type ChatCompletionInput = Record<string, unknown> & {
  model?: unknown;
  messages?: unknown;
  stream?: unknown;
};
