# Tailscale private administration path

**Status (2026-12-23 UTC):** Tailscale 1.106.6 is installed and online on the
replacement OVH VM. The operator-only policy is applied, and the VM is
assigned `tag:infisical`. The additional CI grant in
[`policy.hujson`](policy.hujson) is a proposed change and has not been
applied. A controlled reboot completed, and pinned SSH over the tailnet
returned after startup; the encrypted data mount, Docker and application
services, Infisical loopback `/api/status`, and audit rules also recovered.
The last live Tailscale inventory on 2026-12-22 reported key expiry enabled
with about 179 days remaining. Recheck periodically and reauthenticate before
expiry.
The other node, `ed-System`, remains untagged and owned by the same user, so
the `autogroup:self` grant preserves the operator's access to it when it is
online. It was offline during the latest inventory, so access to that node was
not live-tested. The host fingerprint was verified through the OVH serial
console. The OVH security
group still allows TCP/22 from all IPv4 for SPA recovery, but the active host
nftables gate drops new public SSH unless fwknop opens the source for 120
seconds. UDP/62201 is allowed at OVH. Tests confirmed public SSH blocks
without SPA, opens after an authenticated packet, then blocks again after
the grant expires. OpenSSH remains available over Tailscale; Tailscale SSH is
not enabled. The reboot check verified Tailscale rejoin and service recovery.
The rotated SPA client pair still needs a successful public-source SSH check.
OVH serial-console recovery has not been exercised during this reboot
rehearsal.

Tailscale is a secondary private management path for the Infisical VM. It is
not the backup destination. Operator-run database backups and an isolated data
restore have passed, but recurring backups, a provider-independent copy, and
full service recovery remain open.

## Identity and policy

Use the Tailscale identity authenticated through the `edcalderon` GitHub
account. Tailscale's GitHub integration authenticates the user to a tailnet;
it does not grant access to the GitHub repository. If this account already
uses a different identity provider for its tailnet, verify the active tailnet
before onboarding. Tailscale does not support migrating a tailnet to or from
GitHub as its identity provider.

The applied policy preserves all-port access among a user's own untagged
devices and permits the operator group to reach `tag:infisical` on TCP/22.
The repository file [`policy.hujson`](policy.hujson) also contains a proposed
TCP/443 grant from the separate `tag:infisical-ci` to `tag:infisical`; that
CI grant is not applied. The tailnet currently has three
devices, all owned by the same account; no node advertises subnet routes or
acts as an exit node. Keep the policy file as the source of truth for future
changes. Grants are additive, so remove any broad rule explicitly when
tightening access.

The applied policy's tests permit operator TCP/22 and deny ports 80 and 443 to
the tagged VM. The operator group owns `tag:infisical`. The policy is tailnet-wide;
the `autogroup:self` grant allows each member to reach devices owned by that
same user on all ports, including untagged nodes such as `ed-System`. This
policy controls Tailscale traffic only; it does not change OVH security-group
rules or grant Tailscale access to an OVH VM that is not enrolled in this
tailnet. Review the self-access rule if the tailnet adds other users or
shared devices. Keep the public SPA recovery path until a post-rotation SPA
login and OVH serial-console recovery have both been verified; retain the
fallback while the other production security gates are incomplete.

For future server enrollments, use a dedicated tag owned only by tailnet
admins. Permit administrative client devices to reach that tag on TCP/22
only. Keep Infisical bound to `127.0.0.1:8080`; access its UI through an SSH
local forward over Tailscale. Do not expose PostgreSQL, Redis, or Infisical
directly to the tailnet. Review the full policy and its tests in the Tailscale
admin console before connecting another host.

The repository does not store Tailscale auth keys or node keys. The VM uses
`tag:infisical`; the live node reported key expiry enabled with about 179 days
remaining on 2026-12-22. Set an owner reminder and renew/re-enroll it before
expiry; do not create a reusable pre-authentication key for this one-host
setup. The controlled reboot on 2026-12-23 verified that the VM rejoins and
its services recover. See [Tailscale key expiry
guidance](https://tailscale.com/docs/features/access-control/key-expiry).

## Install and enroll

After the VM SSH host key is verified against the OVH console:

```bash
ansible-playbook -i "$INFISICAL_ANSIBLE_INVENTORY" \
  packages/infra/infisical/ansible/tailscale.yml
```

The playbook installs Tailscale from its signed Debian Bookworm stable APT
repository and starts `tailscaled`. It deliberately does not enroll the node
or change the OVH security group, UFW policy, SSH configuration, or Infisical
bind address.

Connect to the VM through the already verified SSH path and run:

```bash
sudo tailscale up --hostname=hashpass-infisical --accept-dns=false
```

The interactive URL is generated through the pinned SSH session and saved in
the owner-only ignored local output. Sign in with the `edcalderon` GitHub
account, select the intended tailnet, confirm the device identity, and apply
`tag:infisical` in the admin console. Do not paste the sign-in URL, node key,
or auth key into GitHub, this repository, or chat.

## Verify before relying on it

From a separate operator device that is signed into the same tailnet:

1. Confirm the Infisical VM is online under the intended GitHub identity and
   has only the approved server tag.
2. Confirm a policy-authorized SSH connection to the VM's Tailscale address
   succeeds with the existing operator SSH key.
3. Open the development UI only through a local SSH forward to
   `127.0.0.1:8080`; confirm the public address still cannot reach it.
4. Reboot the VM and repeat the connection check. Check whether the path is
   direct or relayed and confirm the relay path is acceptable for recovery.
5. Retain the OVH console or rescue route as a separate recovery path.

Tailscale's default Linux netfilter mode manages the rules needed for
`tailscale0`; do not open a new public inbound port for this setup. Verify the
actual host firewall and connection after enrollment before changing any
firewall rule.

## Public SSH recovery with fwknop SPA

The static `knockd` sequence in the
[port-knocking article](https://dev.to/sebos/ssh-security-boost-implementing-port-knocking-to-block-unauthorized-access-1n1c)
is not used for this host. fwknop Single Packet Authorization (SPA) uses one
encrypted, HMAC-authenticated, replay-resistant packet. It passively captures
UDP/62201 and sends no response. A valid packet grants only the sender's
current source address TCP/22 for 120 seconds. This remains a recovery path
for a trusted operator network when Tailscale is unavailable; it does not
replace the Tailscale path.

The Terraform adapter declares UDP/62201 ingress. The reviewed plan was
applied, and a read-only post-apply plan found no drift. The VM accepted an
authenticated SPA packet, opened public SSH for 120 seconds, and automatically
blocked it again after the grant expired. The repeatable playbook is
`ansible/ssh-spa.yml`; the paired key material is kept in ignored local files
under `config/keys/` and copied to the VM over pinned SSH. The server key file
is root-only. The client/server key pair is also stored outside Infisical in
AWS Secrets Manager as `hashpass/infisical/dev/ssh-spa-recovery`. On
2026-12-22 the `hashpass` profile matched the private expected-account guard.
After an unsafe local diagnostic exposed the former pair, new encryption and
HMAC keys were generated and verified against the VM and the AWS
`AWSCURRENT` version; the ignored local client file remains mode `0600`.
Secrets Manager uses the AWS-managed `aws/secretsmanager` KMS key for at-rest
encryption. The new SPA packet builds, but a public SSH connection did not
complete, so recovery from an authorized public source still needs a live
check. The AWS IAM read-permission scope and a repeatable rotation runbook
remain open. Do not print key values.
Never put key values in Git, command arguments, shell history, terminal output,
or chat.

If the local operator files are lost, restore the current version directly to
an ignored, owner-only file; do not print the value in a terminal. First load
the private expected AWS account ID and compare the `hashpass` profile's STS
identity without displaying either value. Then run from the repository root:

```bash
set -eu
umask 077
restore_tmp="$(mktemp /dev/shm/hashpass-spa-XXXXXX)"
trap 'rm -f "$restore_tmp"' EXIT
AWS_PAGER="" aws --profile hashpass secretsmanager get-secret-value \
  --secret-id hashpass/infisical/dev/ssh-spa-recovery \
  --version-stage AWSCURRENT --query SecretString --output text > "$restore_tmp"
install -m 0600 "$restore_tmp" config/keys/infisical-fwknop.yml
```

The JSON secret string is valid input for Ansible's `-e @file` option. Run
the playbook with this private file only after verifying the VM host key and
operator recovery path.

Install `fwknop-client` on a Debian/Ubuntu operator workstation before
relying on the fallback:

```bash
sudo apt-get install fwknop-client
```

Use pinned OpenSSH over Tailscale for routine administration. Copy the VM's
current Tailscale IPv4 from the Tailscale Machines page, then run from the
repository root. The `HostKeyAlias` reuses the verified OVH host-key entry
even though the connection goes to the private Tailscale address:

```bash
SSH_HOSTKEY_ALIAS="$(awk '$1 == "SPA_SERVER" { print $2; exit }' config/keys/infisical-fwknoprc)"
VM_TAILNET_IP="REPLACE_WITH_CURRENT_VM_TAILSCALE_IPV4"
ssh -i "$HOME/.ssh/hashpass-ovh-ops" \
  -o IdentitiesOnly=yes \
  -o StrictHostKeyChecking=yes \
  -o UserKnownHostsFile="$PWD/config/keys/ovh-infisical-known_hosts" \
  -o HostKeyAlias="$SSH_HOSTKEY_ALIAS" \
  -o ConnectTimeout=8 \
  -o ConnectionAttempts=1 \
  "debian@$VM_TAILNET_IP"
```

If Tailscale is unavailable, use the fwknop fallback. After the SPA playbook
has been applied and a fresh SSH connection has been verified, send an SPA
packet from the same operator network that will open SSH with:

```bash
fwknop --rc-file config/keys/infisical-fwknoprc \
  --named-config infisical --no-save-args
```

Then connect to the configured public address. The same host-key pin and key
only SSH authentication apply:

```bash
SSH_HOSTKEY_ALIAS="$(awk '$1 == "SPA_SERVER" { print $2; exit }' config/keys/infisical-fwknoprc)"
ssh -i "$HOME/.ssh/hashpass-ovh-ops" \
  -o IdentitiesOnly=yes \
  -o StrictHostKeyChecking=yes \
  -o UserKnownHostsFile="$PWD/config/keys/ovh-infisical-known_hosts" \
  -o HostKeyAlias="$SSH_HOSTKEY_ALIAS" \
  -o ConnectTimeout=8 \
  -o ConnectionAttempts=1 \
  "debian@$SSH_HOSTKEY_ALIAS"
```

The host-level gate is active. A host-key-pinned login through SPA succeeded
before the client/server key rotation on 2026-12-22; a successful login with
the rotated pair has not yet been recorded. The source-specific grant expires
automatically after 120 seconds.
For a new host, do not enable the gate until both paths have been verified
from a separate operator device. The gate adds only a narrow public-interface
drop for new TCP/22 connections; an authenticated SPA adds the source to a
120-second nftables set that matches before the drop, and Tailscale traffic
does not arrive on the public interface. Keep OVH console recovery available
before enabling it.

For later gate activation, pass the existing private variables file and the
explicit gate flag to the playbook:

```bash
ansible-playbook -i "$INFISICAL_ANSIBLE_INVENTORY" \
  packages/infra/infisical/ansible/ssh-spa.yml \
  -e @config/keys/infisical-fwknop.yml \
  -e ssh_spa_gate_enabled=true
```

The playbook gate default is off; this VM has the gate enabled. Keep the
OVH provider TCP/22 and UDP/62201 rules available from any IPv4 while SPA is
the recovery path: the security group must pass the SPA packet and the later
TCP connection, while the host nftables gate drops new SSH connections unless
the SPA-authenticated source is in the short-lived set. This provider rule
does not make SSH directly reachable while the host gate is working. The
controlled reboot confirmed tailnet SSH and service recovery. The OVH
serial-console recovery route has not been exercised during that rehearsal,
and the rotated SPA client still needs an authorized-source connection test.
If the owner later chooses a Tailscale-only path, remove TCP/22 and UDP/62201
together in a reviewed infrastructure change and remove SPA from the recovery
documentation.

## GitHub Actions private HTTPS route (proposed)

GitHub-hosted Actions cannot currently reach Infisical. The checked-in policy
contains a proposed grant from `tag:infisical-ci` to `tag:infisical` on TCP/443
only, but the live tailnet policy remains operator SSH-only. Do not apply the
draft until the owner creates a Tailscale workload identity and confirms the
GitHub repository, workflow, environment, and tag restrictions in the admin
console. Configure the identity for federated GitHub OIDC and ephemeral
`auth_keys` scoped to `tag:infisical-ci`; set the GitHub workflow to request
`id-token: write` and use `tailscale/github-action@v4`. Then permit the CI tag
to reach only TCP/443, add the Tailnet source to the Caddy allowlist without
changing the OVH public `/32`, and map `secrets.hashpass.tech` to the VM's
Tailnet IP in the workflow so TLS hostname validation remains intact. Finally,
create a separate Infisical machine identity limited to the development
project/path and exact workflow OIDC claims. Network access and secret
authorization are independent controls. See the [Tailscale GitHub Action and
federated OIDC guide](https://tailscale.com/docs/integrations/github/github-action?tab=federated+oidc+identity)
and [workload identity federation reference](https://tailscale.com/docs/features/workload-identity-federation).

Tailscale SSH is a possible later enhancement. It needs explicit network and
SSH policy rules and must be tested before changing `sshd` or removing the
public SSH path.

## References

- [Tailscale GitHub identity](https://tailscale.com/docs/integrations/identity/github)
- [Install Tailscale on Linux](https://tailscale.com/docs/install/linux)
- [Tailscale grants and access policy](https://tailscale.com/docs/features/access-control/grants)
- [Tailscale Linux netfilter modes](https://tailscale.com/docs/reference/netfilter-modes)
- [Tailscale stable Debian packages](https://pkgs.tailscale.com/stable/)
- [fwknop client SPA behavior](https://manpages.debian.org/bookworm/fwknop-client/fwknop.8.en.html)
- [fwknop server configuration](https://manpages.debian.org/bookworm/fwknop-server/fwknopd.8.en.html)
