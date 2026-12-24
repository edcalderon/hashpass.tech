#!/usr/bin/env bash
set -Eeuo pipefail
umask 077

SCRIPT_DIR="$(cd -- "$(dirname -- "$0")" && pwd -P)"
PACKAGE_DIR="$(cd -- "$SCRIPT_DIR/.." && pwd -P)"
REPOSITORY_ROOT="$(cd -- "$SCRIPT_DIR/../../../.." && pwd -P)"
AWS_PROFILE="${AWS_PROFILE:-hashpass}"
AWS_REGION="us-east-2"
VM_TAILNET_IP="${INFISICAL_TAILNET_IP:-}"
BACKUP_SECRET_ID="hashpass/infisical/dev/backup-repository-password"
BACKUP_ROLE_NAME="hashpass-infisical-backup-operator"

fail() {
  printf 'Infisical operator backup failed: %s\n' "$1" >&2
  exit 1
}

[[ -n "$VM_TAILNET_IP" ]] || fail "set INFISICAL_TAILNET_IP to the current verified VM tailnet address"
[[ -r "$HOME/.ssh/hashpass-ovh-ops" ]] || fail "the pinned operator SSH key is unavailable"
EXPECTED_AWS_ACCOUNT_ID="$(awk -F= '$1 == "AWS_TARGET_ACCOUNT_ID" { print substr($0, index($0, "=") + 1); exit }' "$REPOSITORY_ROOT/.env")"
[[ "$EXPECTED_AWS_ACCOUNT_ID" =~ ^[0-9]{12}$ ]] || fail "the private AWS target account is unavailable"
CALLER_AWS_ACCOUNT_ID="$(AWS_PAGER="" aws --profile "$AWS_PROFILE" sts get-caller-identity --query Account --output text)" || \
  fail "the guarded AWS profile cannot be verified"
[[ "$CALLER_AWS_ACCOUNT_ID" == "$EXPECTED_AWS_ACCOUNT_ID" ]] || \
  fail "the AWS profile does not match the private target account"

SSH_HOSTKEY_ALIAS="$(awk '$1 == "SPA_SERVER" { print $2; exit }' "$REPOSITORY_ROOT/config/keys/infisical-fwknoprc")"
[[ -n "$SSH_HOSTKEY_ALIAS" ]] || fail "the pinned SSH host alias is unavailable"
ssh-keygen -F "$SSH_HOSTKEY_ALIAS" -f "$REPOSITORY_ROOT/config/keys/ovh-infisical-known_hosts" >/dev/null || \
  fail "the VM host key is not present in the pinned known-hosts file"

RESTIC_IMAGE="$(awk -F= '$1 == "RESTIC_IMAGE" { print $2; exit }' "$PACKAGE_DIR/.env.example")"
[[ "$RESTIC_IMAGE" =~ @sha256:[0-9a-f]{64}$ ]] || fail "the Restic image is not pinned to a digest"

TEMP_DIR="$(mktemp -d /dev/shm/hashpass-infisical-backup.XXXXXX)" || fail "a private tmpfs workspace could not be created"
cleanup() {
  unset RESTIC_REPOSITORY RESTIC_PASSWORD AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_SESSION_TOKEN AWS_DEFAULT_REGION RESTIC_CACHE_DIR
  rm -rf -- "$TEMP_DIR"
}
trap cleanup EXIT

BACKUP_ROLE_ARN="arn:aws:iam::${EXPECTED_AWS_ACCOUNT_ID}:role/${BACKUP_ROLE_NAME}"
AWS_PAGER="" aws --profile "$AWS_PROFILE" sts assume-role \
  --role-arn "$BACKUP_ROLE_ARN" \
  --role-session-name "infisical-backup-$(date -u +%Y%m%dT%H%M%SZ)" \
  --duration-seconds 3600 \
  --query Credentials --output json > "$TEMP_DIR/credentials.json" || \
  fail "the prefix-scoped backup role could not be assumed"

AWS_PAGER="" aws --profile "$AWS_PROFILE" secretsmanager get-secret-value \
  --secret-id "$BACKUP_SECRET_ID" \
  --version-stage AWSCURRENT \
  --query SecretString --output text > "$TEMP_DIR/restic-password" || \
  fail "the Restic recovery password could not be read from its recovery store"

BUCKET_NAME="hashpass-infisical-backups-${EXPECTED_AWS_ACCOUNT_ID}-${AWS_REGION}"
python3 - "$TEMP_DIR/credentials.json" "$TEMP_DIR/restic-password" "$TEMP_DIR/restic-env.nul" "$BUCKET_NAME" <<'PY'
import datetime
import json
import pathlib
import re
import sys

credentials_path = pathlib.Path(sys.argv[1])
password_path = pathlib.Path(sys.argv[2])
env_path = pathlib.Path(sys.argv[3])
bucket = sys.argv[4]
credentials = json.loads(credentials_path.read_text(encoding="utf-8"))
password = password_path.read_text(encoding="utf-8").removesuffix("\n")
if (
    not credentials.get("AccessKeyId", "").startswith("ASIA")
    or not credentials.get("SecretAccessKey")
    or not credentials.get("SessionToken")
    or len(password) < 40
    or not re.fullmatch(r"[A-Za-z0-9_-]+", password)
):
    raise SystemExit("Private backup credential validation failed.")
expiration = datetime.datetime.fromisoformat(credentials["Expiration"].replace("Z", "+00:00"))
if expiration <= datetime.datetime.now(datetime.timezone.utc):
    raise SystemExit("The temporary S3 role credentials are expired.")
values = [
    f"s3:https://s3.us-east-2.amazonaws.com/{bucket}/infisical-dev",
    password,
    credentials["AccessKeyId"],
    credentials["SecretAccessKey"],
    credentials["SessionToken"],
    "us-east-2",
    "/tmp/restic-cache",
]
env_path.write_bytes(b"\0".join(value.encode("utf-8") for value in values) + b"\0")
env_path.chmod(0o600)
credentials_path.unlink()
password_path.unlink()
PY

mapfile -d '' -t RESTIC_ENVIRONMENT < "$TEMP_DIR/restic-env.nul"
[[ "${#RESTIC_ENVIRONMENT[@]}" -eq 7 ]] || fail "the temporary backup environment could not be loaded"
printf -v RESTIC_REPOSITORY '%s' "${RESTIC_ENVIRONMENT[0]}"
printf -v RESTIC_PASSWORD '%s' "${RESTIC_ENVIRONMENT[1]}"
printf -v AWS_ACCESS_KEY_ID '%s' "${RESTIC_ENVIRONMENT[2]}"
printf -v AWS_SECRET_ACCESS_KEY '%s' "${RESTIC_ENVIRONMENT[3]}"
printf -v AWS_SESSION_TOKEN '%s' "${RESTIC_ENVIRONMENT[4]}"
printf -v AWS_DEFAULT_REGION '%s' "${RESTIC_ENVIRONMENT[5]}"
printf -v RESTIC_CACHE_DIR '%s' "${RESTIC_ENVIRONMENT[6]}"
export RESTIC_REPOSITORY RESTIC_PASSWORD AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_SESSION_TOKEN AWS_DEFAULT_REGION RESTIC_CACHE_DIR
unset RESTIC_ENVIRONMENT
rm -f -- "$TEMP_DIR/restic-env.nul"

docker pull "$RESTIC_IMAGE" >/dev/null || fail "the pinned Restic image could not be pulled"

restic() {
  docker run --rm \
    --network bridge \
    --read-only \
    --tmpfs /tmp:rw,noexec,nosuid,size=64m \
    --cap-drop ALL \
    --security-opt no-new-privileges \
    --env RESTIC_REPOSITORY \
    --env RESTIC_PASSWORD \
    --env AWS_ACCESS_KEY_ID \
    --env AWS_SECRET_ACCESS_KEY \
    --env AWS_SESSION_TOKEN \
    --env AWS_DEFAULT_REGION \
    --env RESTIC_CACHE_DIR \
    "$RESTIC_IMAGE" "$@"
}

restic_stdin() {
  docker run -i --rm \
    --network bridge \
    --read-only \
    --tmpfs /tmp:rw,noexec,nosuid,size=64m \
    --cap-drop ALL \
    --security-opt no-new-privileges \
    --env RESTIC_REPOSITORY \
    --env RESTIC_PASSWORD \
    --env AWS_ACCESS_KEY_ID \
    --env AWS_SECRET_ACCESS_KEY \
    --env AWS_SESSION_TOKEN \
    --env AWS_DEFAULT_REGION \
    --env RESTIC_CACHE_DIR \
    "$RESTIC_IMAGE" "$@"
}

if ! restic snapshots --json >/dev/null 2>&1; then
  restic init >/dev/null 2>&1 || fail "the encrypted Restic repository could not be initialized"
fi

SSH_ARGS=(
  -i "$HOME/.ssh/hashpass-ovh-ops"
  -o IdentitiesOnly=yes
  -o StrictHostKeyChecking=yes
  -o "UserKnownHostsFile=$REPOSITORY_ROOT/config/keys/ovh-infisical-known_hosts"
  -o "HostKeyAlias=$SSH_HOSTKEY_ALIAS"
  -o ConnectTimeout=8
  -o ConnectionAttempts=1
)
PG_REMOTE="sudo -n docker compose --project-directory /opt/hashpass/infisical exec -T postgres sh -ec 'pg_dump --no-owner --no-acl -Fc -U \"\$POSTGRES_USER\" \"\$POSTGRES_DB\"'"
REDIS_REMOTE="sudo -n docker compose --project-directory /opt/hashpass/infisical exec -T redis sh -ec 'REDISCLI_AUTH=\"\$REDIS_PASSWORD\" redis-cli --no-auth-warning SAVE >/dev/null; test -s /data/dump.rdb; cat /data/dump.rdb'"
TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"

ssh "${SSH_ARGS[@]}" "debian@$VM_TAILNET_IP" "$PG_REMOTE" |
  restic_stdin backup --quiet --tag infisical-postgres --stdin --stdin-filename "postgres-$TIMESTAMP.dump" \
    >/dev/null 2>&1 || fail "the PostgreSQL stream or encrypted snapshot failed"

ssh "${SSH_ARGS[@]}" "debian@$VM_TAILNET_IP" "$REDIS_REMOTE" |
  restic_stdin backup --quiet --tag infisical-redis --stdin --stdin-filename redis-dump.rdb \
    >/dev/null 2>&1 || fail "the Redis stream or encrypted snapshot failed"

restic forget --quiet --group-by tags --tag infisical-postgres \
  --keep-daily 30 --keep-weekly 12 --keep-monthly 12 --prune \
  >/dev/null 2>&1 || fail "PostgreSQL backup retention failed"
restic forget --quiet --group-by tags --tag infisical-redis \
  --keep-daily 30 --keep-weekly 12 --keep-monthly 12 --prune \
  >/dev/null 2>&1 || fail "Redis backup retention failed"
restic check >/dev/null 2>&1 || fail "the Restic repository integrity check failed"

for tag in infisical-postgres infisical-redis; do
  SNAPSHOT_ID="$(restic snapshots --json --tag "$tag" | python3 -c 'import json,sys; s=json.load(sys.stdin); print(max(s, key=lambda x: x["time"])["id"] if s else "")')" || \
    fail "the latest $tag snapshot could not be found"
  [[ -n "$SNAPSHOT_ID" ]] || fail "the latest $tag snapshot is missing"
  SNAPSHOT_BYTES="$(restic stats --json "$SNAPSHOT_ID" | python3 -c 'import json,sys; print(json.load(sys.stdin).get("total_size", 0))')" || \
    fail "the latest $tag snapshot could not be inspected"
  [[ "$SNAPSHOT_BYTES" =~ ^[0-9]+$ && "$SNAPSHOT_BYTES" -gt 100 ]] || \
    fail "the latest $tag snapshot is unexpectedly small"
done

printf 'Infisical PostgreSQL and Redis backups completed and verified.\n'
