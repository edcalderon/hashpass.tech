#!/usr/bin/env bash
set -Eeuo pipefail

if [[ "$EUID" -ne 0 ]]; then
  echo "Run this bootstrap as root." >&2
  exit 1
fi

: "${INFERENCE_RUNTIME_ROOT:?Set the existing inference runtime mount path}"
if [[ "$INFERENCE_RUNTIME_ROOT" != /* || "$INFERENCE_RUNTIME_ROOT" == / ]]; then
  echo "INFERENCE_RUNTIME_ROOT must be an absolute non-root path." >&2
  exit 1
fi
if [[ -n "${TAILSCALE_SERVE_BOOTSTRAP_KEY:-}" ]]; then
  echo "Do not pass the bootstrap key through the process environment." >&2
  exit 1
fi
if [[ ! -r /dev/tty || ! -w /dev/tty ]]; then
  echo "An interactive terminal is required to enter the one-use auth key." >&2
  exit 1
fi
if ! command -v findmnt >/dev/null 2>&1 || ! command -v docker >/dev/null 2>&1; then
  echo "findmnt and Docker are required." >&2
  exit 1
fi

mount_target="$(findmnt -n -o TARGET --target "$INFERENCE_RUNTIME_ROOT")"
runtime_device="$(findmnt --raw -n -o MAJ:MIN --target "$INFERENCE_RUNTIME_ROOT")"
root_device="$(findmnt --raw -n -o MAJ:MIN /)"
if [[ "$mount_target" != "$INFERENCE_RUNTIME_ROOT" || -z "$runtime_device" || "$runtime_device" == "$root_device" ]]; then
  echo "The runtime path is not an exact mount isolated from the boot filesystem." >&2
  exit 1
fi

serve_root="$INFERENCE_RUNTIME_ROOT/tailscale-serve"
compose_file="$serve_root/compose.yaml"
config_file="$serve_root/config/serve.json"
ingress_env_file="$serve_root/ingress.env"
verify_script="$serve_root/verify-private-serve.sh"
if [[
  -L "$serve_root" ||
  -L "$serve_root/state" ||
  -L "$serve_root/config" ||
  -L "$compose_file" ||
  -L "$config_file" ||
  -L "$ingress_env_file" ||
  -L "$verify_script" ||
  ! -f "$compose_file" ||
  ! -f "$config_file" ||
  ! -r "$ingress_env_file" ||
  ! -x "$verify_script" ||
  ! -d "$serve_root/state" ||
  ! -d "$serve_root/config"
]]; then
  echo "Install the private Serve manifest before bootstrapping its identity." >&2
  exit 1
fi
if [[
  "$(stat -c '%u' "$compose_file")" != 0 ||
  "$(stat -c '%u' "$config_file")" != 0 ||
  "$(stat -c '%u' "$serve_root/config")" != 0 ||
  "$(stat -c '%a' "$serve_root/config")" != 750 ||
  "$(stat -c '%u' "$serve_root/state")" != 0 ||
  "$(stat -c '%a' "$serve_root/state")" != 700
]]; then
  echo "The Compose/config files and persistent state directory must be root-owned; state must be mode 0700." >&2
  exit 1
fi

project_name=hashpass-inference-console-serve
service_name=inference-console-serve
container_name=hashpass-inference-console-serve
if docker inspect "$container_name" >/dev/null 2>&1; then
  echo "A serving container already exists; verify or repair it instead of enrolling a second identity." >&2
  exit 1
fi
env_file="$(mktemp /run/hashpass-inference-serve-auth.XXXXXX)"
chmod 0600 "$env_file"
container_started=false
auth_key=""

cleanup() {
  local result=$?
  trap - EXIT
  unset auth_key TAILSCALE_SERVE_BOOTSTRAP_KEY
  rm -f -- "$env_file"
  if [[ "$result" -ne 0 && "$container_started" == true ]]; then
    docker compose --project-name "$project_name" --env-file "$ingress_env_file" -f "$compose_file" rm -sf "$service_name" >/dev/null 2>&1 || true
    docker rm -f "$container_name" >/dev/null 2>&1 || true
  fi
  exit "$result"
}
trap cleanup EXIT

printf 'Paste the one-use, non-ephemeral key for tag:inference-console-serve: ' >/dev/tty
IFS= read -r -s auth_key </dev/tty || {
  echo >&2
  echo "Could not read the Tailscale auth key." >&2
  exit 1
}
printf '\n' >/dev/tty
if [[ ! "$auth_key" =~ ^tskey-auth-[[:alnum:]?=_-]+$ ]]; then
  auth_key=""
  echo "The supplied value is not a Tailscale auth key." >&2
  exit 1
fi
cat "$ingress_env_file" >"$env_file"
printf 'TAILSCALE_SERVE_BOOTSTRAP_KEY=%s\n' "$auth_key" >>"$env_file"
unset auth_key

container_started=true
docker compose --project-name "$project_name" --env-file "$env_file" -f "$compose_file" up -d "$service_name"

ready=false
verification_reason="The private Serve verifier did not return a diagnostic."
for _ in {1..45}; do
  if verification_reason="$("$verify_script" "$container_name" 2>&1)"; then
    ready=true
    break
  fi
  sleep 2
done
if [[ "$ready" != true ]]; then
  printf '%s\n' "$verification_reason" >&2
  echo "Private Serve verification did not pass; container cleanup will remove the bootstrap key." >&2
  exit 1
fi

# Recreate without --env-file. TS_AUTH_ONCE and persistent state keep the node
# logged in while removing the consumed bootstrap key from Docker container metadata.
docker compose --project-name "$project_name" --env-file "$ingress_env_file" -f "$compose_file" up -d --force-recreate "$service_name"
if ! "$verify_script" "$container_name" >/dev/null 2>&1; then
  echo "The serving node did not remain authenticated after key removal." >&2
  exit 1
fi

container_started=false
echo "Private Serve node authenticated; bootstrap key removed from the container and temporary file."
echo "Verify tailnet access, HTTPS certificate readiness, and off-tailnet denial before setting the app origin."
