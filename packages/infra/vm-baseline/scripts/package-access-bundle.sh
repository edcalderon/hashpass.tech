#!/usr/bin/env bash
set -euo pipefail
umask 077

usage() {
  cat >&2 <<'EOF'
Usage:
  AGE_RECIPIENT=age1... package-access-bundle.sh \
    <host-alias> <hostname-or-ip> <ssh-user> <private-key> <known-hosts> <fwknoprc>

The encrypted archive is written under config/keys/vm-access/.
The recipient is public; the matching age identity stays with the recipient.
EOF
}

if [[ $# -ne 6 ]]; then
  usage
  exit 2
fi

host_alias=$1
hostname=$2
ssh_user=$3
identity_path=$4
known_hosts_path=$5
fwknoprc_path=$6
recipient=${AGE_RECIPIENT:-}

if [[ ! $host_alias =~ ^[a-zA-Z0-9][a-zA-Z0-9._-]{0,62}$ ]]; then
  echo "Invalid host alias." >&2
  exit 2
fi
if [[ ! $hostname =~ ^[a-zA-Z0-9][a-zA-Z0-9.-]{0,252}$ ]]; then
  echo "Invalid host name or IPv4 address." >&2
  exit 2
fi
if [[ ! $ssh_user =~ ^[a-z_][a-z0-9_-]*[$]?$ ]]; then
  echo "Invalid SSH user." >&2
  exit 2
fi
if [[ ! $recipient =~ ^age1[0-9a-z]+$ ]]; then
  echo "Set AGE_RECIPIENT to the approved age public recipient." >&2
  exit 2
fi

for command_name in age ssh-keygen tar stat grep; do
  if ! command -v "$command_name" >/dev/null 2>&1; then
    echo "Required command is missing: $command_name" >&2
    exit 1
  fi
done

for input_path in "$identity_path" "$known_hosts_path" "$fwknoprc_path"; do
  if [[ ! -f $input_path || -L $input_path || ! -r $input_path ]]; then
    echo "Required input is missing, unreadable, or a symlink." >&2
    exit 1
  fi
done

identity_mode=$(stat -c '%a' -- "$identity_path")
if [[ ! $identity_mode =~ ^[0-7]{3,4}$ ]] || (( (8#$identity_mode & 077) != 0 )); then
  echo "The SSH private key must not be readable by group or other users." >&2
  exit 1
fi
spa_mode=$(stat -c '%a' -- "$fwknoprc_path")
if [[ ! $spa_mode =~ ^[0-7]{3,4}$ ]] || (( (8#$spa_mode & 077) != 0 )); then
  echo "The fwknop client file must not be readable by group or other users." >&2
  exit 1
fi

if ! ssh-keygen -F "$hostname" -f "$known_hosts_path" >/dev/null 2>&1; then
  echo "The target host is not pinned in the supplied known-hosts file." >&2
  exit 1
fi
if ! grep -Fqx "[$host_alias]" "$fwknoprc_path"; then
  echo "The fwknop configuration has no stanza matching the host alias." >&2
  exit 1
fi

if [[ ! -d /dev/shm || ! -w /dev/shm ]]; then
  echo "A writable /dev/shm is required for plaintext staging." >&2
  exit 1
fi

repo_root=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../../../.." && pwd -P)
output_dir="$repo_root/config/keys/vm-access"
if [[ -L $output_dir ]]; then
  echo "Refusing to write the encrypted bundle through a symlink." >&2
  exit 1
fi
install -d -m 0700 -- "$output_dir"
work_dir=$(mktemp -d /dev/shm/hashpass-vm-access.XXXXXXXX)
stage_path="${output_dir}/.${host_alias}-access.$$.tmp"
final_path="${output_dir}/${host_alias}-access-$(date -u +%Y%m%dT%H%M%SZ).tar.age"
cleanup() {
  rm -rf -- "$work_dir"
  rm -f -- "$stage_path"
}
trap cleanup EXIT HUP INT TERM

install -d -m 0700 "$work_dir/ssh" "$work_dir/spa"
install -m 0600 -- "$identity_path" "$work_dir/ssh/id_ed25519"
ssh-keygen -F "$hostname" -f "$known_hosts_path" >"$work_dir/ssh/known_hosts"
chmod 0600 "$work_dir/ssh/known_hosts"
install -m 0600 -- "$fwknoprc_path" "$work_dir/spa/fwknoprc"

cat >"$work_dir/ssh/config" <<EOF
Host $host_alias
  HostName $hostname
  User $ssh_user
  IdentityFile ~/.ssh/hashpass/$host_alias/ssh/id_ed25519
  IdentitiesOnly yes
  StrictHostKeyChecking yes
  UserKnownHostsFile ~/.ssh/hashpass/$host_alias/ssh/known_hosts
  ConnectTimeout 8
EOF
chmod 0600 "$work_dir/ssh/config"

cat >"$work_dir/README.txt" <<EOF
HASHPASS VM access bundle: $host_alias

This archive contains an operator SSH client identity, the pinned host key,
an fwknop client configuration, and a restrictive SSH config. Keep all
extracted files private. The server does not need the client private key.

Decrypt on the intended operator workstation. Keep the matching age identity
outside this archive and outside the repository:

  install -d -m 0700 "\$HOME/.ssh/hashpass/$host_alias"
  set -o pipefail
  age -d -i "\$HOME/.config/age/keys.txt" \\
    /path/to/${host_alias}-access.tar.age \\
    | tar -x -C "\$HOME/.ssh/hashpass/$host_alias"
  chmod 0700 "\$HOME/.ssh/hashpass/$host_alias/ssh" \\
    "\$HOME/.ssh/hashpass/$host_alias/spa"
  chmod 0600 "\$HOME/.ssh/hashpass/$host_alias/ssh/id_ed25519" \\
    "\$HOME/.ssh/hashpass/$host_alias/ssh/known_hosts" \\
    "\$HOME/.ssh/hashpass/$host_alias/ssh/config" \\
    "\$HOME/.ssh/hashpass/$host_alias/spa/fwknoprc"

If the public SSH SPA gate is enabled, send an authenticated packet first:

  fwknop --rc-file "\$HOME/.ssh/hashpass/$host_alias/spa/fwknoprc" \\
    --named-config $host_alias

Then connect using the bundle's pinned host identity:

  ssh -F "\$HOME/.ssh/hashpass/$host_alias/ssh/config" $host_alias

If a Tailscale path is available, connect over the tailnet using the same SSH
config. Do not use StrictHostKeyChecking=no. If the host key changes, stop and
verify the new fingerprint through the authenticated OVH console before
updating known_hosts. Keep the OVH console recovery method until a reboot has
been followed by successful Tailscale and SPA SSH checks.

This bundle does not include OVH API credentials, Tailscale auth keys, server
private keys, application secrets, or backup credentials.
EOF
chmod 0600 "$work_dir/README.txt"

if [[ -e $final_path ]]; then
  echo "Refusing to overwrite an existing access archive." >&2
  exit 1
fi

tar -C "$work_dir" -cf - README.txt ssh spa \
  | age --encrypt --recipient "$recipient" --output "$stage_path"
chmod 0600 "$stage_path"
mv -- "$stage_path" "$final_path"
printf 'Encrypted access bundle created: %s\n' "${final_path#"$repo_root"/}"
