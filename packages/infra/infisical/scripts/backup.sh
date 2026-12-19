#!/usr/bin/env bash
set -Eeuo pipefail
umask 077

SCRIPT_DIR="$(cd -- "$(dirname -- "$0")" && pwd -P)"
PACKAGE_DIR="$(cd -- "$SCRIPT_DIR/.." && pwd -P)"
DATA_DIR="/srv/hashpass-infisical"
RUNTIME_DIR="$DATA_DIR/runtime"
LOCK_FILE="$PACKAGE_DIR/.backup.lock"

fail() {
  printf 'Infisical backup preflight failed: %s\n' "$1" >&2
  exit 1
}

DATA_DIR_REAL="$(realpath -e -- "$DATA_DIR" 2>/dev/null)" || fail "the encrypted data volume is not mounted"
RUNTIME_DIR_REAL="$(realpath -e -- "$RUNTIME_DIR" 2>/dev/null)" || fail "the private runtime directory is unavailable"
MOUNT_TARGET="$(
  findmnt --noheadings --raw --output TARGET --target "$RUNTIME_DIR_REAL" 2>/dev/null
)" || fail "the runtime directory is not on a mounted data volume"
MOUNT_TARGET_REAL="$(realpath -e -- "$MOUNT_TARGET" 2>/dev/null)" || fail "the data-volume mount target cannot be resolved"
if [[ "$MOUNT_TARGET_REAL" != "$DATA_DIR_REAL" ]]; then
  fail "the runtime directory is not on the expected encrypted data volume"
fi

resolve_private_file() {
  local source_path="$1"
  local label="$2"
  local resolved owner

  resolved="$(realpath -e -- "$source_path" 2>/dev/null)" || \
    fail "$label is missing or its runtime target cannot be resolved"
  if [[ ! -f "$resolved" || -L "$resolved" ]]; then
    fail "$label runtime target must be a regular file"
  fi
  if [[ "$(dirname -- "$resolved")" != "$RUNTIME_DIR_REAL" ]]; then
    fail "$label must resolve directly under the mounted private runtime directory"
  fi
  owner="$(stat -c '%u' -- "$resolved" 2>/dev/null)" || \
    fail "$label ownership cannot be verified"
  if [[ "$owner" != "0" ]]; then
    fail "$label runtime target must be owned by root"
  fi
  chmod 600 -- "$resolved" || fail "$label permissions could not be restricted"
  printf '%s' "$resolved"
}

ENV_FILE="$(resolve_private_file "$PACKAGE_DIR/.env" ".env")"
BACKUP_ENV_FILE="$(resolve_private_file "$PACKAGE_DIR/.backup.env" ".backup.env")"
if [[ "$ENV_FILE" == "$BACKUP_ENV_FILE" ]]; then
  fail "runtime and backup configuration must be separate files"
fi

EDGE_ALLOWED_CIDR="$(
python3 - "$ENV_FILE" <<'PY'
import ipaddress
import sys
from pathlib import Path

try:
    lines = Path(sys.argv[1]).read_text(encoding="utf-8").splitlines()
except (OSError, UnicodeError):
    raise SystemExit("Cannot read the private runtime configuration.")

matches = []
for line in lines:
    candidate = line.strip()
    if not candidate or candidate.startswith("#") or "=" not in candidate:
        continue
    key, value = candidate.split("=", 1)
    if key == "INFISICAL_EDGE_ALLOWED_CIDR":
        matches.append(value)

if len(matches) != 1:
    raise SystemExit("Runtime configuration must contain one edge allowlist.")

try:
    network = ipaddress.ip_network(matches[0], strict=True)
except ValueError:
    raise SystemExit("Runtime edge allowlist is invalid.")

if network.version != 4 or network.prefixlen != 32:
    raise SystemExit("Runtime edge allowlist must be one IPv4 /32.")

print(matches[0])
PY
)" || fail "the approved edge allowlist could not be read"

python3 "$PACKAGE_DIR/scripts/validate-config.py" \
  --env-file "$ENV_FILE" \
  --backup-env-file "$BACKUP_ENV_FILE" \
  --require-edge \
  --edge-allowed-cidr "$EDGE_ALLOWED_CIDR"

exec 9>"$LOCK_FILE"
if ! flock -n 9; then
  printf 'An Infisical backup is already running.\n' >&2
  exit 1
fi

compose() {
  docker compose --project-directory "$PACKAGE_DIR" --env-file "$ENV_FILE" "$@"
}

timestamp="$(date -u +%Y%m%dT%H%M%SZ)"

# PostgreSQL writes to stdout and Restic encrypts the stream directly; no dump
# file containing database data is written to the host filesystem.
compose exec -T postgres sh -ec \
  'pg_dump --no-owner --no-acl -Fc -U "$POSTGRES_USER" "$POSTGRES_DB"' \
  | compose --profile backup run --rm -T backup backup \
      --tag infisical-postgres \
      --stdin \
      --stdin-filename "postgres-$timestamp.dump"

# Redis RDB snapshots are required state for queued/background work. Save before
# backing up the persistent volume, which the backup container mounts read-only.
compose exec -T redis sh -ec \
  'REDISCLI_AUTH="$REDIS_PASSWORD" redis-cli --no-auth-warning SAVE >/dev/null'
compose --profile backup run --rm -T backup backup \
  --tag infisical-redis \
  /redis/dump.rdb

compose --profile backup run --rm -T backup forget \
  --tag infisical-postgres \
  --keep-daily 30 --keep-weekly 12 --keep-monthly 12 --prune
compose --profile backup run --rm -T backup forget \
  --tag infisical-redis \
  --keep-daily 30 --keep-weekly 12 --keep-monthly 12 --prune

printf 'Infisical backup completed at %s UTC.\n' "$timestamp"
