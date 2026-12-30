export type InferenceApiKeyRecord = {
  binding_id: string;
  project_id: string;
  bifrost_virtual_key_id: string;
};

export type InferenceApiModelRecord = {
  public_alias: string;
  max_context_tokens: number;
  max_output_tokens: number;
  requests_per_minute: number | null;
  concurrent_requests: number | null;
  requests_per_day: number | null;
  tokens_per_day: string | number | null;
  tokens_per_month: string | number | null;
  input_usd_per_million: string | number | null;
  output_usd_per_million: string | number | null;
};

export type InferenceApiResolvedModel = {
  public_alias: string;
  provider_code: string;
  provider_model_id: string;
  max_context_tokens: number;
  max_output_tokens: number;
  profile_id: string;
  project_id: string;
  requests_per_minute: number | null;
  concurrent_requests: number | null;
  requests_per_day: number | null;
  tokens_per_day: string | number | null;
  tokens_per_month: string | number | null;
  input_usd_per_million: string | number | null;
  output_usd_per_million: string | number | null;
};

export type InferenceApiRequestUsage = {
  prompt_tokens?: unknown;
  completion_tokens?: unknown;
  total_tokens?: unknown;
};

export type InferenceApiUsageObserver = (usage: InferenceApiRequestUsage | null) => Promise<void> | void;

export type InferenceApiQuotaReservation = {
  requestId: string;
  headers: Record<string, string>;
};

export type InferenceApiQuotaRejection = {
  code: 'requests_per_minute' | 'concurrent_requests' | 'requests_per_day' | 'tokens_per_day' | 'tokens_per_month';
  retryAfterSeconds: number;
};

export type InferenceApiQuotaReservationResult =
  | { ok: true; reservation: InferenceApiQuotaReservation }
  | { ok: false; rejection: InferenceApiQuotaRejection };

export type InferenceApiReservationInput = {
  projectId: string;
  profileId: string;
  bindingId: string;
  publicAlias: string;
  reservedTokens: number;
};

export type InferenceApiLimitRecord = {
  requests_per_minute: number | null;
  concurrent_requests: number | null;
  requests_per_day: number | null;
  tokens_per_day: string | number | null;
  tokens_per_month: string | number | null;
};

export type InferenceApiUsageTotalsRecord = {
  requests_minute: number;
  oldest_minute_started_at: Date | string | null;
  requests_day: number;
  tokens_day: string | number;
  tokens_month: string | number;
  concurrent: number;
};

export type InferenceApiUsageSummaryRecord = {
  public_alias: string;
  requests_today: number;
  requests_month: number;
  tokens_today: string | number;
  tokens_month: string | number;
  input_tokens_today: string | number;
  output_tokens_today: string | number;
  input_tokens_month: string | number;
  output_tokens_month: string | number;
  unpriced_usage_records: number;
  requests_per_minute: number | null;
  concurrent_requests: number | null;
  requests_per_day: number | null;
  tokens_per_day: string | number | null;
  tokens_per_month: string | number | null;
  input_usd_per_million: string | number | null;
  output_usd_per_million: string | number | null;
};

export type ProfileTokenLimitResult =
  | { ok: true; body: Record<string, unknown>; outputTokens: number; conservativeInputTokens: number }
  | { ok: false; reason: 'invalid_profile_limits' | 'invalid_output_limit' | 'output_limit_exceeded' | 'context_limit_exceeded' | 'unsupported_media_input' | 'unsupported_choice_count' };

export type ChatCompletionInput = Record<string, unknown> & {
  model?: unknown;
  messages?: unknown;
  stream?: unknown;
};
