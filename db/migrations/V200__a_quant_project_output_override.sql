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

CREATE OR REPLACE FUNCTION inference_relay.refresh_a_quant_api_limits_for_profile()
RETURNS trigger
LANGUAGE plpgsql
AS $function$
DECLARE
  linked_provider_code text;
  linked_project_id uuid;
  input_rate numeric(12, 6);
  output_rate numeric(12, 6);
  output_limit integer;
BEGIN
  SELECT c.provider_code INTO linked_provider_code
    FROM inference_relay.provider_connections c
   WHERE c.connection_id = NEW.connection_id;

  IF NEW.public_alias = 'a-quant-decisions'
     AND linked_provider_code = 'openai'
     AND NEW.provider_model_id IN ('gpt-6.3-astra', 'openai/gpt-6.3-astra') THEN
    input_rate := 8.000000;
    output_rate := 40.000000;
    output_limit := 8192;
    UPDATE inference_relay.model_profiles
       SET max_context_tokens = 32768, max_output_tokens = output_limit, updated_at = now()
     WHERE profile_id = NEW.profile_id;
  ELSIF NEW.public_alias = 'a-quant-monitoring'
     AND linked_provider_code = 'openai'
     AND NEW.provider_model_id IN ('gpt-6-luna', 'openai/gpt-6-luna') THEN
    input_rate := 0.100000;
    output_rate := 0.500000;
    output_limit := 4096;
    UPDATE inference_relay.model_profiles
       SET max_context_tokens = 32768, max_output_tokens = output_limit, updated_at = now()
     WHERE profile_id = NEW.profile_id;
  END IF;

  FOR linked_project_id IN
    SELECT p.project_id
      FROM inference_relay.projects p
      JOIN inference_relay.project_model_grants g ON g.project_id = p.project_id
     WHERE p.slug = 'a-quant' AND g.profile_id = NEW.profile_id AND g.status = 'active'
  LOOP
    IF input_rate IS NULL THEN
      DELETE FROM inference_relay.project_model_api_limits
       WHERE project_id = linked_project_id AND profile_id = NEW.profile_id
         AND max_output_tokens IS NULL;
    ELSE
      INSERT INTO inference_relay.project_model_api_limits (
        project_id, profile_id, requests_per_minute, concurrent_requests,
        requests_per_day, tokens_per_day, tokens_per_month, max_output_tokens,
        input_usd_per_million, output_usd_per_million
      ) VALUES (
        linked_project_id, NEW.profile_id, 20, 8, 500, 3000000, 50000000,
        output_limit, input_rate, output_rate
      )
      ON CONFLICT (project_id, profile_id) DO UPDATE
        SET requests_per_minute = EXCLUDED.requests_per_minute,
            concurrent_requests = EXCLUDED.concurrent_requests,
            requests_per_day = EXCLUDED.requests_per_day,
            tokens_per_day = EXCLUDED.tokens_per_day,
            tokens_per_month = EXCLUDED.tokens_per_month,
            max_output_tokens = EXCLUDED.max_output_tokens,
            input_usd_per_million = EXCLUDED.input_usd_per_million,
            output_usd_per_million = EXCLUDED.output_usd_per_million,
            updated_at = now();
    END IF;
  END LOOP;
  RETURN NEW;
END;
$function$;

COMMIT;
