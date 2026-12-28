#!/usr/bin/env bash
set -Eeuo pipefail

if [[ "$EUID" -ne 0 ]]; then
  echo "Run this installer as root." >&2
  exit 1
fi

: "${INFERENCE_RUNTIME_ROOT:?Set the existing inference runtime mount path}"
if [[ "$INFERENCE_RUNTIME_ROOT" != /* || "$INFERENCE_RUNTIME_ROOT" == / ]]; then
  echo "INFERENCE_RUNTIME_ROOT must be an absolute non-root path." >&2
  exit 1
fi

if ! command -v findmnt >/dev/null 2>&1 || ! command -v docker >/dev/null 2>&1 || ! command -v ip >/dev/null 2>&1; then
  echo "findmnt, Docker, and iproute2 are required." >&2
  exit 1
fi

mount_target="$(findmnt -n -o TARGET --target "$INFERENCE_RUNTIME_ROOT")"
if [[ "$mount_target" != "$INFERENCE_RUNTIME_ROOT" ]]; then
  echo "INFERENCE_RUNTIME_ROOT is not an exact mounted filesystem target." >&2
  exit 1
fi

runtime_device="$(findmnt --raw -n -o MAJ:MIN --target "$INFERENCE_RUNTIME_ROOT")"
root_device="$(findmnt --raw -n -o MAJ:MIN /)"
if [[ -z "$runtime_device" || "$runtime_device" == "$root_device" ]]; then
  echo "The runtime mount is not isolated from the boot filesystem." >&2
  exit 1
fi

serve_root="$INFERENCE_RUNTIME_ROOT/tailscale-serve"
for path in "$serve_root" "$serve_root/state" "$serve_root/config"; do
  if [[ -L "$path" ]]; then
    echo "Refusing a symlink in the Tailscale Serve runtime path." >&2
    exit 1
  fi
done

network_name=hashpass-inference-console-ingress
network_subnet=172.29.255.0/29
network_gateway=172.29.255.1
serve_ip=172.29.255.3
app_ip=172.29.255.2
if docker network inspect "$network_name" >/dev/null 2>&1; then
  network_json="$(docker network inspect "$network_name")"
  python3 - "$network_json" <<'PY'
import ipaddress
import json
import sys

network = json.loads(sys.argv[1])[0]
expected_subnet = ipaddress.ip_network("172.29.255.0/29")
expected_addresses = {
    "172.29.255.2": "hashpass-inference-console",
    "172.29.255.3": "hashpass-inference-console-serve",
}
subnets = [
    item.get("Subnet")
    for item in network.get("IPAM", {}).get("Config", [])
    if item.get("Subnet")
]
if network.get("Driver") != "bridge" or not network.get("Internal"):
    raise SystemExit("The existing console ingress network is not an internal bridge.")
if subnets != [str(expected_subnet)]:
    raise SystemExit("The existing console ingress network does not use the required isolated subnet.")
for endpoint in (network.get("Containers") or {}).values():
    address = (endpoint.get("IPv4Address") or "").split("/", 1)[0]
    if address in expected_addresses and endpoint.get("Name") != expected_addresses[address]:
        raise SystemExit("A non-console container occupies a reserved console ingress address.")
PY
else
  mapfile -t network_ids < <(docker network ls --quiet)
  if ((${#network_ids[@]})); then
    existing_networks="$(docker network inspect "${network_ids[@]}")"
  else
    existing_networks='[]'
  fi
  routes="$(ip -j route show table all)"
  EXISTING_NETWORKS_JSON="$existing_networks" ROUTES_JSON="$routes" python3 - <<'PY'
import ipaddress
import json
import os

target = ipaddress.ip_network("172.29.255.0/29")
occupied = []
for network in json.loads(os.environ["EXISTING_NETWORKS_JSON"]):
    ipam = network.get("IPAM") or {}
    for item in (ipam.get("Config") or []):
        value = item.get("Subnet")
        if value:
            occupied.append((f"Docker network {network.get('Name', 'unknown')}", ipaddress.ip_network(value, strict=False)))
for route in json.loads(os.environ["ROUTES_JSON"]):
    value = route.get("dst")
    if not value or value == "default":
        continue
    try:
        occupied.append(("host route", ipaddress.ip_network(value, strict=False)))
    except ValueError:
        continue
conflicts = [name for name, network in occupied if target.overlaps(network)]
if conflicts:
    raise SystemExit("The reserved private console ingress subnet overlaps an existing Docker network or host route.")
PY
  docker network create --driver bridge --internal \
    --subnet "$network_subnet" --gateway "$network_gateway" "$network_name" >/dev/null
fi

script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
install -d -o root -g root -m 0755 "$serve_root"
install -d -o root -g root -m 0700 "$serve_root/state"
install -d -o root -g root -m 0750 "$serve_root/config"
ingress_env_tmp="$(mktemp "$serve_root/.ingress.env.XXXXXX")"
trap 'rm -f -- "$ingress_env_tmp"' EXIT
cat >"$ingress_env_tmp" <<EOF
INFERENCE_CONSOLE_INGRESS_APP_IP=$app_ip
INFERENCE_CONSOLE_INGRESS_SERVE_IP=$serve_ip
EOF
install -o root -g root -m 0644 "$ingress_env_tmp" "$serve_root/ingress.env"
rm -f -- "$ingress_env_tmp"
trap - EXIT
install -o root -g root -m 0640 \
  "$script_dir/inference-console-serve.compose.yaml" \
  "$serve_root/compose.yaml"
install -o root -g root -m 0640 \
  "$script_dir/tailscale-serve/serve.json" \
  "$serve_root/config/serve.json"
install -o root -g root -m 0750 \
  "$script_dir/bootstrap-private-serve.sh" \
  "$serve_root/bootstrap.sh"
install -o root -g root -m 0750 \
  "$script_dir/verify-private-serve.sh" \
  "$serve_root/verify-private-serve.sh"

echo "Installed the private Serve manifest and internal app network under the verified runtime mount."
echo "No container was started and no Tailscale identity was enrolled."
