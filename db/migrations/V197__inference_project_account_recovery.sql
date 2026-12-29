BEGIN;

ALTER TABLE inference_relay.project_accounts
  ADD COLUMN IF NOT EXISTS recovery_email text;

CREATE UNIQUE INDEX IF NOT EXISTS inference_project_accounts_recovery_email_unique_idx
  ON inference_relay.project_accounts (lower(recovery_email))
  WHERE recovery_email IS NOT NULL AND status <> 'deleted';

CREATE TABLE IF NOT EXISTS inference_relay.project_password_reset_tokens (
  token_hash text PRIMARY KEY CHECK (token_hash ~ '^[0-9a-f]{64}$'),
  account_id uuid NOT NULL REFERENCES inference_relay.project_accounts(account_id) ON DELETE CASCADE,
  requested_by_user_id uuid REFERENCES inference_relay.users(user_id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  consumed_at timestamptz,
  revoked_at timestamptz,
  CHECK (expires_at <= created_at + interval '30 minutes')
);

CREATE INDEX IF NOT EXISTS inference_project_password_reset_active_account_idx
  ON inference_relay.project_password_reset_tokens (account_id, expires_at DESC)
  WHERE consumed_at IS NULL AND revoked_at IS NULL;

CREATE TABLE IF NOT EXISTS inference_relay.project_password_reset_attempts (
  identifier_hash text NOT NULL CHECK (identifier_hash ~ '^[0-9a-f]{64}$'),
  source_hash text NOT NULL CHECK (source_hash ~ '^[0-9a-f]{64}$'),
  request_count integer NOT NULL DEFAULT 0 CHECK (request_count BETWEEN 0 AND 4),
  window_started_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (identifier_hash, source_hash)
);

REVOKE ALL ON inference_relay.project_password_reset_tokens,
  inference_relay.project_password_reset_attempts
FROM PUBLIC;

GRANT SELECT, INSERT, UPDATE ON inference_relay.project_password_reset_tokens,
  inference_relay.project_password_reset_attempts
TO inference_relay_console;

COMMENT ON TABLE inference_relay.project_password_reset_tokens IS
  'Single-use, 30-minute project account recovery tokens. Only SHA-256 token hashes are stored.';
COMMENT ON TABLE inference_relay.project_password_reset_attempts IS
  'Password recovery request throttling keyed by HMAC hashes of the submitted identifier and trusted source address.';

COMMIT;
