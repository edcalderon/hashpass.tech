BEGIN;

ALTER TABLE inference_relay.projects
  ADD COLUMN project_kind text NOT NULL DEFAULT 'first_party'
    CHECK (project_kind IN ('first_party', 'partner')),
  ADD COLUMN partner_approval_reference text,
  ADD COLUMN partner_approved_by_user_id uuid REFERENCES inference_relay.users(user_id) ON DELETE SET NULL,
  ADD COLUMN partner_approved_at timestamptz,
  ADD CONSTRAINT inference_projects_partner_approval_check CHECK (
    (project_kind = 'partner'
      AND partner_approval_reference IS NOT NULL
      AND length(btrim(partner_approval_reference)) BETWEEN 1 AND 500
      AND partner_approved_by_user_id IS NOT NULL
      AND partner_approved_at IS NOT NULL)
    OR
    (project_kind = 'first_party'
      AND partner_approval_reference IS NULL
      AND partner_approved_by_user_id IS NULL
      AND partner_approved_at IS NULL)
  );

ALTER TABLE inference_relay.internal_virtual_keys
  ADD COLUMN api_key_fingerprint text
    CHECK (api_key_fingerprint IS NULL OR api_key_fingerprint ~ '^[0-9a-f]{64}$');

CREATE UNIQUE INDEX inference_internal_virtual_keys_api_fingerprint_idx
  ON inference_relay.internal_virtual_keys (api_key_fingerprint)
  WHERE api_key_fingerprint IS NOT NULL;

COMMENT ON COLUMN inference_relay.projects.project_kind IS
  'first_party for HASHPASS services, partner only after an admin records an approval reference.';
COMMENT ON COLUMN inference_relay.internal_virtual_keys.api_key_fingerprint IS
  'Domain-separated HMAC fingerprint for authenticating requests at the HASHPASS service API; raw API keys are never stored.';

COMMIT;
