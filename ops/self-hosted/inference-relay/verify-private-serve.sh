#!/usr/bin/env bash
set -Eeuo pipefail

container_name="${1:-hashpass-inference-console-serve}"
if ! command -v docker >/dev/null 2>&1 || ! command -v python3 >/dev/null 2>&1; then
  echo "Docker and Python 3 are required to verify private Serve." >&2
  exit 1
fi
if [[ "$(docker inspect --format '{{.State.Running}}' "$container_name" 2>/dev/null || true)" != true ]]; then
  echo "The dedicated private Serve container is not running." >&2
  exit 1
fi

if ! docker exec "$container_name" tailscale status --json 2>/dev/null |
  python3 -c 'import json,sys; sys.exit(0 if json.load(sys.stdin).get("BackendState") == "Running" else 1)' 2>/dev/null; then
  echo "The dedicated private Serve node is not authenticated." >&2
  exit 1
fi

if ! docker exec "$container_name" tailscale serve status --json 2>/dev/null |
  python3 -c '
import json
import sys

try:
    config = json.load(sys.stdin)
except Exception:
    raise SystemExit(1)

tcp = config.get("TCP")
web = config.get("Web")
funnel = config.get("AllowFunnel")
if not isinstance(tcp, dict) or set(tcp) != {"443"} or tcp["443"].get("HTTPS") is not True:
    raise SystemExit(1)
if not isinstance(web, dict) or len(web) != 1:
    raise SystemExit(1)
host_port, server = next(iter(web.items()))
if not host_port.endswith(":443"):
    raise SystemExit(1)
if server.get("Handlers") != {"/": {"Proxy": "http://127.0.0.1:18080"}}:
    raise SystemExit(1)
if not isinstance(funnel, dict) or funnel.get(host_port) is not False:
    raise SystemExit(1)
' 2>/dev/null; then
  echo "Private Serve must use HTTPS on 443, proxy only to loopback port 18080, and keep Funnel disabled." >&2
  exit 1
fi

echo "Private Serve is authenticated, HTTPS-only on 443, loopback-proxied, and Funnel-disabled."
