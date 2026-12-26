BEGIN;

-- Internal-only Hashpass control-plane records. Bifrost owns provider keys,
-- virtual keys, routing, usage, and gateway limits in its own runtime store.
DO $role$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'inference_relay_console') THEN
    CREATE ROLE inference_relay_console NOLOGIN;
  END IF;
END;
$role$;

ALTER ROLE inference_relay_console NOLOGIN;

CREATE TABLE IF NOT EXISTS inference_relay.users (
  user_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hashpass_user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  issuer text NOT NULL CHECK (issuer <> ''),
  subject text NOT NULL CHECK (subject <> ''),
  email text,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'deleted')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (issuer, subject)
);

CREATE TABLE IF NOT EXISTS inference_relay.projects (
  project_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9][a-z0-9-]{1,62}$'),
  display_name text NOT NULL CHECK (length(btrim(display_name)) BETWEEN 1 AND 120),
  app_key text NOT NULL UNIQUE CHECK (app_key ~ '^[a-z0-9][a-z0-9._-]{1,119}$'),
  description text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'deleted')),
  created_by_user_id uuid REFERENCES inference_relay.users(user_id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS inference_relay.provider_connections (
  connection_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  connection_name text NOT NULL CHECK (length(btrim(connection_name)) BETWEEN 1 AND 120),
  provider_code text NOT NULL CHECK (provider_code ~ '^[a-z0-9][a-z0-9_-]{1,63}$'),
  bifrost_provider_key_id text NOT NULL CHECK (bifrost_provider_key_id <> ''),
  credential_class text NOT NULL CHECK (credential_class IN ('provider_api_key', 'workload_identity', 'cloud_role', 'none')),
  terms_review_status text NOT NULL DEFAULT 'unreviewed' CHECK (terms_review_status IN ('unreviewed', 'approved', 'rejected')),
  terms_review_reference text NOT NULL DEFAULT '',
  terms_reviewed_by_user_id uuid REFERENCES inference_relay.users(user_id) ON DELETE SET NULL,
  terms_reviewed_at timestamptz,
  status text NOT NULL DEFAULT 'disabled' CHECK (status IN ('active', 'disabled', 'degraded')),
  created_by_user_id uuid REFERENCES inference_relay.users(user_id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (provider_code, bifrost_provider_key_id),
  CHECK (
    (terms_review_status = 'approved' AND terms_reviewed_at IS NOT NULL AND terms_reviewed_by_user_id IS NOT NULL)
    OR terms_review_status <> 'approved'
  )
);

CREATE TABLE IF NOT EXISTS inference_relay.model_profiles (
  profile_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  public_alias text NOT NULL UNIQUE CHECK (public_alias ~ '^[a-z0-9][a-z0-9._-]{1,119}$'),
  display_name text NOT NULL CHECK (length(btrim(display_name)) BETWEEN 1 AND 120),
  connection_id uuid NOT NULL REFERENCES inference_relay.provider_connections(connection_id) ON DELETE RESTRICT,
  provider_model_id text NOT NULL CHECK (provider_model_id <> ''),
  capabilities text[] NOT NULL DEFAULT ARRAY[]::text[],
  max_context_tokens integer NOT NULL CHECK (max_context_tokens BETWEEN 1 AND 1000000),
  max_output_tokens integer NOT NULL CHECK (max_output_tokens BETWEEN 1 AND 1000000),
  status text NOT NULL DEFAULT 'disabled' CHECK (status IN ('active', 'disabled', 'degraded')),
  created_by_user_id uuid REFERENCES inference_relay.users(user_id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS inference_model_profiles_connection_status_idx
  ON inference_relay.model_profiles (connection_id, status);

CREATE TABLE IF NOT EXISTS inference_relay.project_model_grants (
  project_id uuid NOT NULL REFERENCES inference_relay.projects(project_id) ON DELETE CASCADE,
  profile_id uuid NOT NULL REFERENCES inference_relay.model_profiles(profile_id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked')),
  granted_by_user_id uuid REFERENCES inference_relay.users(user_id) ON DELETE SET NULL,
  granted_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz,
  PRIMARY KEY (project_id, profile_id),
  CHECK ((status = 'active' AND revoked_at IS NULL) OR (status = 'revoked' AND revoked_at IS NOT NULL))
);

CREATE TABLE IF NOT EXISTS inference_relay.internal_virtual_keys (
  binding_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES inference_relay.projects(project_id) ON DELETE CASCADE,
  display_name text NOT NULL CHECK (length(btrim(display_name)) BETWEEN 1 AND 120),
  bifrost_virtual_key_id text NOT NULL UNIQUE CHECK (bifrost_virtual_key_id <> ''),
  allowed_model_aliases text[] NOT NULL DEFAULT ARRAY[]::text[],
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked', 'disabled')),
  created_by_user_id uuid REFERENCES inference_relay.users(user_id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz
);

CREATE TABLE IF NOT EXISTS inference_relay.audit_events (
  event_id bigint GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  actor_user_id uuid REFERENCES inference_relay.users(user_id) ON DELETE SET NULL,
  action text NOT NULL CHECK (action ~ '^[a-z][a-z0-9_.-]{1,119}$'),
  target_type text NOT NULL CHECK (target_type ~ '^[a-z][a-z0-9_.-]{1,63}$'),
  target_id text NOT NULL DEFAULT '',
  safe_metadata jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(safe_metadata) = 'object'),
  occurred_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS inference_audit_events_recent_idx
  ON inference_relay.audit_events (occurred_at DESC, event_id DESC);

COMMENT ON SCHEMA inference_relay IS
  'Hashpass internal inference admin control plane; not a customer-facing service schema.';
COMMENT ON TABLE inference_relay.provider_connections IS
  'Safe metadata only. Provider credential material is owned by Bifrost and is never stored in this table.';
COMMENT ON TABLE inference_relay.internal_virtual_keys IS
  'Bifrost virtual-key metadata only. Raw gateway credentials are never stored here.';
COMMENT ON TABLE inference_relay.audit_events IS
  'Append-only admin audit trail. Do not write prompts, secrets, auth headers, or raw keys.';

REVOKE ALL ON inference_relay.users,
  inference_relay.projects,
  inference_relay.provider_connections,
  inference_relay.model_profiles,
  inference_relay.project_model_grants,
  inference_relay.internal_virtual_keys,
  inference_relay.audit_events
FROM PUBLIC;

GRANT USAGE ON SCHEMA inference_relay TO inference_relay_console;
GRANT SELECT ON inference_relay.users TO inference_relay_console;
GRANT INSERT (hashpass_user_id, issuer, subject, email) ON inference_relay.users TO inference_relay_console;
GRANT UPDATE (email, updated_at) ON inference_relay.users TO inference_relay_console;
GRANT SELECT, INSERT, UPDATE ON
  inference_relay.projects,
  inference_relay.provider_connections,
  inference_relay.model_profiles,
  inference_relay.project_model_grants,
  inference_relay.internal_virtual_keys
TO inference_relay_console;
GRANT SELECT, INSERT ON inference_relay.audit_events TO inference_relay_console;
GRANT USAGE, SELECT ON SEQUENCE inference_relay.audit_events_event_id_seq TO inference_relay_console;

COMMIT;
