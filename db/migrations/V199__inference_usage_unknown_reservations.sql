ALTER TABLE inference_relay.inference_api_request_usage
  DROP CONSTRAINT IF EXISTS inference_api_request_usage_request_status_check;

ALTER TABLE inference_relay.inference_api_request_usage
  ADD CONSTRAINT inference_api_request_usage_request_status_check
    CHECK (request_status IN ('in_flight', 'completed', 'failed', 'unknown'));

COMMENT ON COLUMN inference_relay.inference_api_request_usage.request_status IS
  'Request accounting state. unknown releases the concurrency slot but retains the conservative token reservation when upstream outcome is unconfirmed.';
