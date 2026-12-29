BEGIN;

CREATE TABLE inference_relay.project_model_api_limits (
  project_id uuid NOT NULL REFERENCES inference_relay.projects(project_id) ON DELETE CASCADE,
  profile_id uuid NOT NULL REFERENCES inference_relay.model_profiles(profile_id) ON DELETE CASCADE,
  requests_per_minute integer NOT NULL CHECK (requests_per_minute BETWEEN 1 AND 100000),
  concurrent_requests integer NOT NULL CHECK (concurrent_requests BETWEEN 1 AND 10000),
  requests_per_day integer NOT NULL CHECK (requests_per_day BETWEEN 1 AND 100000000),
  tokens_per_day bigint NOT NULL CHECK (tokens_per_day BETWEEN 1 AND 100000000000),
  tokens_per_month bigint NOT NULL CHECK (tokens_per_month BETWEEN 1 AND 1000000000000),
  input_usd_per_million numeric(12, 6) CHECK (input_usd_per_million IS NULL OR input_usd_per_million >= 0),
  output_usd_per_million numeric(12, 6) CHECK (output_usd_per_million IS NULL OR output_usd_per_million >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (project_id, profile_id)
);

CREATE TABLE inference_relay.inference_api_request_usage (
  request_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES inference_relay.projects(project_id) ON DELETE CASCADE,
  profile_id uuid NOT NULL REFERENCES inference_relay.model_profiles(profile_id) ON DELETE CASCADE,
  binding_id uuid NOT NULL REFERENCES inference_relay.internal_virtual_keys(binding_id) ON DELETE CASCADE,
  public_alias text NOT NULL,
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  request_status text NOT NULL DEFAULT 'in_flight' CHECK (request_status IN ('in_flight', 'completed', 'failed')),
  reserved_tokens integer NOT NULL CHECK (reserved_tokens >= 0),
  prompt_tokens integer CHECK (prompt_tokens >= 0),
  completion_tokens integer CHECK (completion_tokens >= 0),
  total_tokens bigint NOT NULL DEFAULT 0 CHECK (total_tokens >= 0),
  CHECK ((request_status = 'in_flight' AND completed_at IS NULL)
      OR (request_status <> 'in_flight' AND completed_at IS NOT NULL))
);

CREATE INDEX inference_api_usage_project_profile_started_idx
  ON inference_relay.inference_api_request_usage (project_id, profile_id, started_at DESC);
CREATE INDEX inference_api_usage_inflight_idx
  ON inference_relay.inference_api_request_usage (project_id, profile_id, started_at)
  WHERE request_status = 'in_flight';

CREATE FUNCTION inference_relay.apply_a_quant_api_limits()
RETURNS trigger
LANGUAGE plpgsql
AS $function$
DECLARE
  project_slug text;
  public_alias text;
  provider_code text;
  provider_model_id text;
  input_rate numeric(12, 6);
  output_rate numeric(12, 6);
BEGIN
  IF NEW.status <> 'active' THEN
    RETURN NEW;
  END IF;

  SELECT p.slug, m.public_alias, c.provider_code, m.provider_model_id
    INTO project_slug, public_alias, provider_code, provider_model_id
    FROM inference_relay.projects p
    JOIN inference_relay.model_profiles m ON m.profile_id = NEW.profile_id
    JOIN inference_relay.provider_connections c ON c.connection_id = m.connection_id
   WHERE p.project_id = NEW.project_id;

  IF project_slug <> 'a-quant' OR provider_code <> 'openai' THEN
    RETURN NEW;
  END IF;

  IF public_alias = 'a-quant-decisions' AND provider_model_id IN ('gpt-6.3-astra', 'openai/gpt-6.3-astra') THEN
    input_rate := 8.000000;
    output_rate := 40.000000;
    UPDATE inference_relay.model_profiles
       SET max_context_tokens = 32768, max_output_tokens = 8192, updated_at = now()
     WHERE profile_id = NEW.profile_id;
  ELSIF public_alias = 'a-quant-monitoring' AND provider_model_id IN ('gpt-6-luna', 'openai/gpt-6-luna') THEN
    input_rate := 0.100000;
    output_rate := 0.500000;
    UPDATE inference_relay.model_profiles
       SET max_context_tokens = 32768, max_output_tokens = 4096, updated_at = now()
     WHERE profile_id = NEW.profile_id;
  ELSE
    RETURN NEW;
  END IF;

  INSERT INTO inference_relay.project_model_api_limits (
    project_id, profile_id, requests_per_minute, concurrent_requests,
    requests_per_day, tokens_per_day, tokens_per_month,
    input_usd_per_million, output_usd_per_million
  ) VALUES (
    NEW.project_id, NEW.profile_id, 20, 8, 500, 3000000, 50000000,
    input_rate, output_rate
  )
  ON CONFLICT (project_id, profile_id) DO NOTHING;

  RETURN NEW;
END;
$function$;

CREATE TRIGGER inference_project_model_grants_a_quant_limits
AFTER INSERT OR UPDATE OF status ON inference_relay.project_model_grants
FOR EACH ROW
EXECUTE FUNCTION inference_relay.apply_a_quant_api_limits();

CREATE FUNCTION inference_relay.refresh_a_quant_api_limits_for_profile()
RETURNS trigger
LANGUAGE plpgsql
AS $function$
DECLARE
  linked_provider_code text;
  linked_project_id uuid;
  input_rate numeric(12, 6);
  output_rate numeric(12, 6);
BEGIN
  SELECT c.provider_code INTO linked_provider_code
    FROM inference_relay.provider_connections c
   WHERE c.connection_id = NEW.connection_id;

  IF NEW.public_alias = 'a-quant-decisions'
     AND linked_provider_code = 'openai'
     AND NEW.provider_model_id IN ('gpt-6.3-astra', 'openai/gpt-6.3-astra') THEN
    input_rate := 8.000000;
    output_rate := 40.000000;
    UPDATE inference_relay.model_profiles
       SET max_context_tokens = 32768, max_output_tokens = 8192, updated_at = now()
     WHERE profile_id = NEW.profile_id;
  ELSIF NEW.public_alias = 'a-quant-monitoring'
     AND linked_provider_code = 'openai'
     AND NEW.provider_model_id IN ('gpt-6-luna', 'openai/gpt-6-luna') THEN
    input_rate := 0.100000;
    output_rate := 0.500000;
    UPDATE inference_relay.model_profiles
       SET max_context_tokens = 32768, max_output_tokens = 4096, updated_at = now()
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
       WHERE project_id = linked_project_id AND profile_id = NEW.profile_id;
    ELSE
      INSERT INTO inference_relay.project_model_api_limits (
        project_id, profile_id, requests_per_minute, concurrent_requests,
        requests_per_day, tokens_per_day, tokens_per_month,
        input_usd_per_million, output_usd_per_million
      ) VALUES (
        linked_project_id, NEW.profile_id, 20, 8, 500, 3000000, 50000000,
        input_rate, output_rate
      )
      ON CONFLICT (project_id, profile_id) DO UPDATE
        SET requests_per_minute = EXCLUDED.requests_per_minute,
            concurrent_requests = EXCLUDED.concurrent_requests,
            requests_per_day = EXCLUDED.requests_per_day,
            tokens_per_day = EXCLUDED.tokens_per_day,
            tokens_per_month = EXCLUDED.tokens_per_month,
            input_usd_per_million = EXCLUDED.input_usd_per_million,
            output_usd_per_million = EXCLUDED.output_usd_per_million,
            updated_at = now();
    END IF;
  END LOOP;
  RETURN NEW;
END;
$function$;

CREATE TRIGGER inference_model_profiles_refresh_a_quant_limits
AFTER UPDATE OF public_alias, provider_model_id, connection_id ON inference_relay.model_profiles
FOR EACH ROW
EXECUTE FUNCTION inference_relay.refresh_a_quant_api_limits_for_profile();

UPDATE inference_relay.model_profiles m
   SET max_context_tokens = 32768,
       max_output_tokens = CASE m.public_alias
         WHEN 'a-quant-decisions' THEN 8192
         WHEN 'a-quant-monitoring' THEN 4096
       END,
       updated_at = now()
  FROM inference_relay.projects p, inference_relay.project_model_grants g, inference_relay.provider_connections c
 WHERE p.slug = 'a-quant'
   AND p.project_id = g.project_id AND g.status = 'active'
   AND c.connection_id = m.connection_id AND c.provider_code = 'openai'
   AND g.profile_id = m.profile_id
   AND ((m.public_alias = 'a-quant-decisions' AND m.provider_model_id IN ('gpt-6.3-astra', 'openai/gpt-6.3-astra'))
     OR (m.public_alias = 'a-quant-monitoring' AND m.provider_model_id IN ('gpt-6-luna', 'openai/gpt-6-luna')));

INSERT INTO inference_relay.project_model_api_limits (
  project_id, profile_id, requests_per_minute, concurrent_requests,
  requests_per_day, tokens_per_day, tokens_per_month,
  input_usd_per_million, output_usd_per_million
)
SELECT p.project_id, m.profile_id, 20, 8, 500, 3000000, 50000000,
       CASE m.public_alias WHEN 'a-quant-decisions' THEN 8.000000 ELSE 0.100000 END,
       CASE m.public_alias WHEN 'a-quant-decisions' THEN 40.000000 ELSE 0.500000 END
  FROM inference_relay.projects p
  JOIN inference_relay.project_model_grants g ON g.project_id = p.project_id AND g.status = 'active'
  JOIN inference_relay.model_profiles m ON m.profile_id = g.profile_id AND m.status = 'active'
  JOIN inference_relay.provider_connections c ON c.connection_id = m.connection_id
 WHERE p.slug = 'a-quant'
   AND c.provider_code = 'openai'
   AND ((m.public_alias = 'a-quant-decisions' AND m.provider_model_id IN ('gpt-6.3-astra', 'openai/gpt-6.3-astra'))
     OR (m.public_alias = 'a-quant-monitoring' AND m.provider_model_id IN ('gpt-6-luna', 'openai/gpt-6-luna')))
ON CONFLICT (project_id, profile_id) DO NOTHING;

REVOKE ALL ON inference_relay.project_model_api_limits,
  inference_relay.inference_api_request_usage FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON inference_relay.project_model_api_limits TO inference_relay_console;
GRANT SELECT, INSERT, UPDATE, DELETE ON inference_relay.inference_api_request_usage TO inference_relay_console;
GRANT USAGE ON SCHEMA inference_relay TO inference_relay_console;

COMMENT ON TABLE inference_relay.project_model_api_limits IS
  'Project and model-alias specific request/token quotas and upstream rate-card metadata.';
COMMENT ON TABLE inference_relay.inference_api_request_usage IS
  'Prompt-free service API accounting records; in-flight token reservations protect daily and monthly limits.';

COMMIT;
