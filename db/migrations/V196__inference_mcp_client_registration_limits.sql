BEGIN;

ALTER TABLE inference_relay.project_mcp_clients
  ADD COLUMN IF NOT EXISTS last_used_at timestamptz;

CREATE INDEX IF NOT EXISTS inference_project_mcp_clients_created_idx
  ON inference_relay.project_mcp_clients (created_at);

CREATE INDEX IF NOT EXISTS inference_project_mcp_clients_activity_idx
  ON inference_relay.project_mcp_clients ((COALESCE(last_used_at, created_at)));

COMMENT ON COLUMN inference_relay.project_mcp_clients.last_used_at IS
  'Last successful OAuth authorization or MCP token use; used to prune inactive public OAuth clients.';

GRANT DELETE ON inference_relay.project_mcp_clients TO inference_relay_console;

COMMIT;
