BEGIN;

CREATE TABLE inference_relay.model_profile_api_limits (
  profile_id uuid PRIMARY KEY REFERENCES inference_relay.model_profiles(profile_id) ON DELETE CASCADE,
  requests_per_minute integer CHECK (requests_per_minute IS NULL OR requests_per_minute BETWEEN 1 AND 100000),
  concurrent_requests integer CHECK (concurrent_requests IS NULL OR concurrent_requests BETWEEN 1 AND 10000),
  requests_per_day integer CHECK (requests_per_day IS NULL OR requests_per_day BETWEEN 1 AND 100000000),
  tokens_per_day bigint CHECK (tokens_per_day IS NULL OR tokens_per_day BETWEEN 1 AND 100000000000),
  tokens_per_month bigint CHECK (tokens_per_month IS NULL OR tokens_per_month BETWEEN 1 AND 1000000000000),
  input_usd_per_million numeric(12, 6) CHECK (input_usd_per_million IS NULL OR input_usd_per_million >= 0),
  output_usd_per_million numeric(12, 6) CHECK (output_usd_per_million IS NULL OR output_usd_per_million >= 0),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (requests_per_minute IS NOT NULL
      OR concurrent_requests IS NOT NULL
      OR requests_per_day IS NOT NULL
      OR tokens_per_day IS NOT NULL
      OR tokens_per_month IS NOT NULL
      OR input_usd_per_million IS NOT NULL
      OR output_usd_per_million IS NOT NULL)
);

ALTER TABLE inference_relay.project_model_api_limits
  ALTER COLUMN requests_per_minute DROP NOT NULL,
  ALTER COLUMN concurrent_requests DROP NOT NULL,
  ALTER COLUMN requests_per_day DROP NOT NULL,
  ALTER COLUMN tokens_per_day DROP NOT NULL,
  ALTER COLUMN tokens_per_month DROP NOT NULL,
  ADD COLUMN max_context_tokens integer
    CHECK (max_context_tokens IS NULL OR max_context_tokens BETWEEN 1 AND 1000000);

COMMENT ON TABLE inference_relay.model_profile_api_limits IS
  'Global per-model default quotas and upstream reference pricing, inherited by each project unless overridden.';
COMMENT ON COLUMN inference_relay.project_model_api_limits.max_context_tokens IS
  'Project-specific context cap. NULL inherits the shared model profile maximum.';
COMMENT ON COLUMN inference_relay.project_model_api_limits.requests_per_minute IS
  'Project-specific requests-per-minute cap. NULL inherits the per-model default.';
COMMENT ON COLUMN inference_relay.project_model_api_limits.concurrent_requests IS
  'Project-specific concurrent request cap. NULL inherits the per-model default.';
COMMENT ON COLUMN inference_relay.project_model_api_limits.requests_per_day IS
  'Project-specific daily request cap. NULL inherits the per-model default.';
COMMENT ON COLUMN inference_relay.project_model_api_limits.tokens_per_day IS
  'Project-specific daily token cap. NULL inherits the per-model default.';
COMMENT ON COLUMN inference_relay.project_model_api_limits.tokens_per_month IS
  'Project-specific monthly token cap. NULL inherits the per-model default.';

REVOKE ALL ON inference_relay.model_profile_api_limits FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON inference_relay.model_profile_api_limits TO inference_relay_console;
GRANT SELECT, INSERT, UPDATE, DELETE ON inference_relay.project_model_api_limits TO inference_relay_console;

-- The admin quota editor now owns global and per-project policies. Retain all
-- existing A-quant policies, but stop the legacy triggers from replacing them
-- with hard-coded values when a profile or grant is changed.
DROP TRIGGER IF EXISTS inference_model_profiles_refresh_a_quant_limits
  ON inference_relay.model_profiles;
DROP FUNCTION IF EXISTS inference_relay.refresh_a_quant_api_limits_for_profile();
DROP TRIGGER IF EXISTS inference_project_model_grants_a_quant_limits
  ON inference_relay.project_model_grants;
DROP FUNCTION IF EXISTS inference_relay.apply_a_quant_api_limits();

COMMIT;
