#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../../../.." && pwd)"
hostkey_config="$repo_root/config/keys/infisical-fwknoprc"
known_hosts="$repo_root/config/keys/ovh-infisical-known_hosts"
ssh_key="$HOME/.ssh/hashpass-ovh-ops"
target_host="${INFISICAL_TAILNET_HOST:-}"

if [[ -z "$target_host" ]]; then
  printf 'Set INFISICAL_TAILNET_HOST to the private management hostname.\n' >&2
  exit 1
fi

for required_file in "$hostkey_config" "$known_hosts" "$ssh_key"; do
  if [[ ! -r "$required_file" ]]; then
    printf 'Required pinned SSH file is unavailable: %s\n' "${required_file##*/}" >&2
    exit 1
  fi
done

if [[ ! "$target_host" =~ ^[A-Za-z0-9.:-]+$ ]]; then
  printf 'INFISICAL_TAILNET_HOST must be a hostname or IP address.\n' >&2
  exit 1
fi

ssh_hostkey_alias="$(awk '$1 == "SPA_SERVER" { print $2; exit }' "$hostkey_config")"
if [[ -z "$ssh_hostkey_alias" || ! "$ssh_hostkey_alias" =~ ^[A-Za-z0-9.:-]+$ ]]; then
  printf 'The pinned SSH host alias is missing or invalid.\n' >&2
  exit 1
fi

inventory_file="$(mktemp "${TMPDIR:-/tmp}/infisical-edge-inventory.XXXXXX")"
chmod 0600 "$inventory_file"
trap 'rm -f "$inventory_file"' EXIT

cat > "$inventory_file" <<EOF
[infisical]
$target_host ansible_user=debian ansible_ssh_private_key_file='$ssh_key' ansible_ssh_common_args='-o IdentitiesOnly=yes -o StrictHostKeyChecking=yes -o UserKnownHostsFile=$known_hosts -o HostKeyAlias=$ssh_hostkey_alias -o ConnectTimeout=8 -o ConnectionAttempts=1'
EOF

uv tool run --from ansible-core ansible-playbook \
  -i "$inventory_file" \
  "$repo_root/packages/infra/infisical/ansible/allow-tailnet-edge.yml"
