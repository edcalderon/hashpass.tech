BEGIN;

ALTER TABLE inference_relay.project_model_api_limits
  ADD COLUMN max_output_tokens integer
    CHECK (max_output_tokens IS NULL OR max_output_tokens BETWEEN 1 AND 1000000);

COMMENT ON COLUMN inference_relay.project_model_api_limits.max_output_tokens IS
  'Project-specific maximum completion tokens. NULL inherits the shared model profile maximum.';

INSERT INTO inference_relay.project_model_api_limits (
  project_id, profile_id, requests_per_minute, concurrent_requests,
  requests_per_day, tokens_per_day, tokens_per_month, max_output_tokens,
  input_usd_per_million, output_usd_per_million
)
SELECT p.project_id, m.profile_id, 20, 8, 500, 3000000, 50000000, 4096, NULL, NULL
  FROM inference_relay.projects p
  JOIN inference_relay.project_model_grants g
    ON g.project_id = p.project_id AND g.status = 'active'
  JOIN inference_relay.model_profiles m
    ON m.profile_id = g.profile_id AND m.status = 'active'
  JOIN inference_relay.provider_connections c
    ON c.connection_id = m.connection_id
   AND c.provider_code = 'openai'
   AND c.status = 'active'
   AND c.terms_review_status = 'approved'
 WHERE p.slug = 'a-quant'
   AND m.provider_model_id IN ('chat-latest', 'openai/chat-latest')
   AND m.max_output_tokens = 16
ON CONFLICT (project_id, profile_id) DO UPDATE
  SET max_output_tokens = EXCLUDED.max_output_tokens,
      updated_at = now();

COMMIT;
