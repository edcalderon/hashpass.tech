#!/usr/bin/env bash
set -euo pipefail

nginx_image="${1:?Pass the pinned Nginx image used by the relay Compose service}"
repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
gateway_config="$repo_root/ops/self-hosted/inference-relay/nginx.conf"
tmp_dir="$(mktemp -d)"
server_pid=""
container_name="hashpass-relay-cap-smoke-${RANDOM}"

cleanup() {
  docker rm -f "$container_name" >/dev/null 2>&1 || true
  if [[ -n "$server_pid" ]]; then
    kill "$server_pid" >/dev/null 2>&1 || true
    wait "$server_pid" >/dev/null 2>&1 || true
  fi
  rm -rf "$tmp_dir"
}
trap cleanup EXIT

cat > "$tmp_dir/upstream.py" <<'PY'
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys
import time

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/slow":
            time.sleep(8)
        body = b"ok"
        self.send_response(200)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *_args):
        pass

server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
Path(sys.argv[1]).write_text(str(server.server_address[1]))
server.serve_forever()
PY

python3 "$tmp_dir/upstream.py" "$tmp_dir/upstream.port" >"$tmp_dir/upstream.log" 2>&1 &
server_pid=$!
for attempt in {1..50}; do
  if [[ -s "$tmp_dir/upstream.port" ]]; then
    break
  fi
  if ! kill -0 "$server_pid" >/dev/null 2>&1; then
    cat "$tmp_dir/upstream.log" >&2
    echo "Test upstream failed to start." >&2
    exit 1
  fi
  sleep 0.1
done
test -s "$tmp_dir/upstream.port"
upstream_port="$(cat "$tmp_dir/upstream.port")"
nginx_port="$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1]); s.close()')"

sed \
  -e "s|server bifrost-origin:8080;|server 127.0.0.1:${upstream_port};|" \
  -e "s|listen 8080;|listen 127.0.0.1:${nginx_port};|" \
  "$gateway_config" > "$tmp_dir/nginx.conf"
chmod 0644 "$tmp_dir/nginx.conf"

docker run --detach --name "$container_name" \
  --network host \
  --user 101:101 \
  --read-only \
  --cap-drop ALL \
  --security-opt no-new-privileges:true \
  --tmpfs /tmp:mode=1777,size=8m,noexec,nosuid,nodev \
  --mount "type=bind,src=$tmp_dir/nginx.conf,dst=/etc/nginx/nginx.conf,readonly" \
  "$nginx_image" nginx -g 'daemon off;' >/dev/null

for attempt in {1..50}; do
  if curl --silent --output /dev/null --max-time 1 "http://127.0.0.1:${nginx_port}/health"; then
    break
  fi
  if [[ "$attempt" == "50" ]]; then
    docker logs "$container_name" >&2 || true
    echo "Test Nginx gateway failed to start." >&2
    exit 1
  fi
  sleep 0.1
done

request_pids=()
for request_id in {1..12}; do
  (
    curl --silent --show-error --max-time 20 \
      --dump-header "$tmp_dir/headers-$request_id" \
      --output /dev/null \
      --write-out '%{http_code}' \
      "http://127.0.0.1:${nginx_port}/slow" \
      > "$tmp_dir/status-$request_id"
  ) &
  request_pids+=("$!")
done

sleep 0.5
health_status="$(curl --silent --show-error --max-time 2 --output /dev/null --write-out '%{http_code}' \
  "http://127.0.0.1:${nginx_port}/health")"
if [[ "$health_status" != "200" ]]; then
  echo "Health route was not available while the application route was at capacity (HTTP $health_status)." >&2
  exit 1
fi

for request_pid in "${request_pids[@]}"; do
  wait "$request_pid"
done

python3 - "$tmp_dir" <<'PY'
from pathlib import Path
import sys

directory = Path(sys.argv[1])
statuses = [path.read_text().strip() for path in sorted(directory.glob("status-*"))]
if len(statuses) != 12:
    raise SystemExit(f"expected 12 completed requests, got {len(statuses)}")
if statuses.count("200") != 8 or statuses.count("429") != 4:
    raise SystemExit(f"expected eight HTTP 200 and four HTTP 429 responses, got {statuses}")

for path in directory.glob("headers-*"):
    if path.with_name(path.name.replace("headers-", "status-")).read_text().strip() == "429":
        headers = path.read_text().lower()
        if "retry-after: 1" not in headers:
            raise SystemExit(f"HTTP 429 response is missing Retry-After: 1: {path.name}")

print("relay gateway admitted eight slow requests, rejected four with retryable 429, and kept /health available at capacity")
PY
