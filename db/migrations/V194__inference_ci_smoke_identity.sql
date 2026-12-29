BEGIN;

ALTER TABLE inference_relay.audit_events
  ADD COLUMN actor_workflow text,
  ADD CONSTRAINT inference_audit_events_actor_workflow_check CHECK (
    actor_workflow IS NULL
    OR (
      actor_user_id IS NULL
      AND actor_workflow = 'github-actions:hashpass-tech/hashpass.tech:.github/workflows/deploy-inference-console.yml:inference-production'
    )
  );

ALTER TABLE inference_relay.provider_connections
  ADD COLUMN terms_review_recorded_by_workflow text;

DO $drop_terms_review_check$
DECLARE
  constraint_name text;
BEGIN
  SELECT constraint_row.conname
  INTO constraint_name
  FROM pg_constraint AS constraint_row
  WHERE constraint_row.conrelid = 'inference_relay.provider_connections'::regclass
    AND constraint_row.contype = 'c'
    AND pg_get_constraintdef(constraint_row.oid) LIKE '%terms_reviewed_at%';

  IF constraint_name IS NULL THEN
    RAISE EXCEPTION 'The provider terms-review constraint was not found';
  END IF;

  EXECUTE format(
    'ALTER TABLE inference_relay.provider_connections DROP CONSTRAINT %I',
    constraint_name
  );
END;
$drop_terms_review_check$;

ALTER TABLE inference_relay.provider_connections
  ADD CONSTRAINT inference_provider_connections_terms_review_check CHECK (
    (
      terms_review_status = 'approved'
      AND terms_reviewed_at IS NOT NULL
      AND length(btrim(terms_review_reference)) > 0
      AND COALESCE(
        (
          (terms_reviewed_by_user_id IS NOT NULL AND terms_review_recorded_by_workflow IS NULL)
          OR (
            terms_reviewed_by_user_id IS NULL
            AND terms_review_recorded_by_workflow = 'github-actions:hashpass-tech/hashpass.tech:.github/workflows/deploy-inference-console.yml:inference-production'
          )
        ),
        false
      )
    )
    OR (terms_review_status <> 'approved' AND terms_review_recorded_by_workflow IS NULL)
  );

COMMENT ON COLUMN inference_relay.audit_events.actor_workflow IS
  'Exact trusted workflow principal for machine actions; populated only by the verified inference production deploy workflow.';
COMMENT ON COLUMN inference_relay.provider_connections.terms_review_recorded_by_workflow IS
  'Trusted workflow principal that records an existing operator terms-review reference; the workflow is not the reviewer. Ordinary provider links use terms_reviewed_by_user_id.';

GRANT SELECT, INSERT ON inference_relay.audit_events TO inference_relay_console;
GRANT SELECT, INSERT, UPDATE ON inference_relay.provider_connections TO inference_relay_console;

COMMIT;
