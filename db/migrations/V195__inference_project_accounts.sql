BEGIN;

-- Project accounts are local to the inference console. They cannot claim the
-- global HASHPASS administrator identity and are always attached to one
-- inference project.
CREATE TABLE IF NOT EXISTS inference_relay.project_accounts (
  account_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES inference_relay.projects(project_id) ON DELETE CASCADE,
  username text NOT NULL CHECK (username ~ '^[a-z0-9][a-z0-9._-]{2,63}$'),
  password_hash text NOT NULL CHECK (password_hash ~ '^scrypt\$[0-9]+\$[0-9]+\$[0-9]+\$[A-Za-z0-9_-]+\$[A-Za-z0-9_-]+$'),
  must_change_password boolean NOT NULL DEFAULT true,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'deleted')),
  created_by_user_id uuid REFERENCES inference_relay.users(user_id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (username)
);

CREATE TABLE IF NOT EXISTS inference_relay.project_account_sessions (
  session_id_hash text PRIMARY KEY CHECK (session_id_hash ~ '^[0-9a-f]{64}$'),
  account_id uuid NOT NULL REFERENCES inference_relay.project_accounts(account_id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  absolute_expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  CHECK (absolute_expires_at <= created_at + interval '8 hours')
);

CREATE INDEX IF NOT EXISTS inference_project_account_sessions_active_idx
  ON inference_relay.project_account_sessions (account_id, last_seen_at DESC)
  WHERE revoked_at IS NULL;

CREATE TABLE IF NOT EXISTS inference_relay.project_mcp_clients (
  client_id text PRIMARY KEY CHECK (client_id ~ '^mcp_[A-Za-z0-9_-]{32}$'),
  client_name text NOT NULL CHECK (length(btrim(client_name)) BETWEEN 1 AND 120),
  redirect_uris text[] NOT NULL CHECK (cardinality(redirect_uris) BETWEEN 1 AND 10),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS inference_relay.project_mcp_authorization_codes (
  code_hash text PRIMARY KEY CHECK (code_hash ~ '^[0-9a-f]{64}$'),
  client_id text NOT NULL REFERENCES inference_relay.project_mcp_clients(client_id) ON DELETE CASCADE,
  account_id uuid NOT NULL REFERENCES inference_relay.project_accounts(account_id) ON DELETE CASCADE,
  redirect_uri text NOT NULL,
  resource text NOT NULL,
  code_challenge text NOT NULL CHECK (code_challenge ~ '^[A-Za-z0-9_-]{43}$'),
  scopes text[] NOT NULL,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  consumed_at timestamptz,
  CHECK (expires_at <= created_at + interval '5 minutes')
);

CREATE INDEX IF NOT EXISTS inference_project_mcp_codes_expiry_idx
  ON inference_relay.project_mcp_authorization_codes (expires_at);

CREATE TABLE IF NOT EXISTS inference_relay.project_mcp_access_tokens (
  token_hash text PRIMARY KEY CHECK (token_hash ~ '^[0-9a-f]{64}$'),
  client_id text NOT NULL REFERENCES inference_relay.project_mcp_clients(client_id) ON DELETE CASCADE,
  account_id uuid NOT NULL REFERENCES inference_relay.project_accounts(account_id) ON DELETE CASCADE,
  project_id uuid NOT NULL REFERENCES inference_relay.projects(project_id) ON DELETE CASCADE,
  resource text NOT NULL,
  scopes text[] NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  last_used_at timestamptz,
  revoked_at timestamptz,
  CHECK (expires_at <= created_at + interval '1 hour')
);

CREATE INDEX IF NOT EXISTS inference_project_mcp_tokens_active_account_idx
  ON inference_relay.project_mcp_access_tokens (account_id, expires_at DESC)
  WHERE revoked_at IS NULL;

CREATE TABLE IF NOT EXISTS inference_relay.project_login_attempts (
  username_hash text NOT NULL CHECK (username_hash ~ '^[0-9a-f]{64}$'),
  source_hash text NOT NULL CHECK (source_hash ~ '^[0-9a-f]{64}$'),
  failed_attempts integer NOT NULL DEFAULT 0 CHECK (failed_attempts BETWEEN 0 AND 8),
  window_started_at timestamptz NOT NULL DEFAULT now(),
  locked_until timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (username_hash, source_hash)
);

ALTER TABLE inference_relay.internal_virtual_keys
  ADD COLUMN IF NOT EXISTS created_by_project_account_id uuid
    REFERENCES inference_relay.project_accounts(account_id) ON DELETE SET NULL;

ALTER TABLE inference_relay.audit_events
  ADD COLUMN IF NOT EXISTS actor_project_account_id uuid
    REFERENCES inference_relay.project_accounts(account_id) ON DELETE SET NULL,
  ADD CONSTRAINT inference_audit_events_project_actor_check CHECK (
    actor_project_account_id IS NULL OR (actor_user_id IS NULL AND actor_workflow IS NULL)
  );

COMMENT ON TABLE inference_relay.project_accounts IS
  'Project-scoped Console sign-in accounts. Passwords are scrypt hashes; plaintext passwords are never stored.';
COMMENT ON TABLE inference_relay.project_mcp_clients IS
  'Public MCP OAuth clients registered with exact redirect URIs and PKCE; no client secrets are issued.';
COMMENT ON TABLE inference_relay.project_mcp_authorization_codes IS
  'Short-lived, one-use MCP OAuth authorization codes; only SHA-256 code hashes are stored.';
COMMENT ON TABLE inference_relay.project_mcp_access_tokens IS
  'Short-lived, project-scoped MCP OAuth bearer tokens; only SHA-256 token hashes are stored.';
COMMENT ON TABLE inference_relay.project_login_attempts IS
  'Short-window login throttling keyed by domain-separated username and trusted source-address hashes.';

REVOKE ALL ON inference_relay.project_accounts,
  inference_relay.project_account_sessions,
  inference_relay.project_mcp_clients,
  inference_relay.project_mcp_authorization_codes,
  inference_relay.project_mcp_access_tokens,
  inference_relay.project_login_attempts
FROM PUBLIC;

GRANT SELECT, INSERT, UPDATE ON inference_relay.project_accounts,
  inference_relay.project_account_sessions,
  inference_relay.project_mcp_clients,
  inference_relay.project_mcp_authorization_codes,
  inference_relay.project_mcp_access_tokens,
  inference_relay.project_login_attempts
TO inference_relay_console;
GRANT DELETE ON inference_relay.project_login_attempts TO inference_relay_console;
GRANT UPDATE ON inference_relay.internal_virtual_keys TO inference_relay_console;
GRANT SELECT, INSERT ON inference_relay.audit_events TO inference_relay_console;
GRANT USAGE, SELECT ON SEQUENCE inference_relay.audit_events_event_id_seq TO inference_relay_console;

COMMIT;
