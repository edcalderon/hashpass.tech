#!/usr/bin/env bash
set -Eeuo pipefail
umask 077

PACKAGE_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="$PACKAGE_DIR/.env"
BACKUP_ENV_FILE="$PACKAGE_DIR/.backup.env"
LOCK_FILE="$PACKAGE_DIR/.backup.lock"

for required_file in "$ENV_FILE" "$BACKUP_ENV_FILE"; do
  if [[ ! -f "$required_file" ]]; then
    printf 'Required private configuration file is missing: %s\n' "$(basename -- "$required_file")" >&2
    exit 1
  fi
  chmod 600 "$required_file"
done

python3 "$PACKAGE_DIR/scripts/validate-config.py" \
  --env-file "$ENV_FILE" \
  --backup-env-file "$BACKUP_ENV_FILE"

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
      --stdin-filename "postgres-${timestamp}.dump"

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
