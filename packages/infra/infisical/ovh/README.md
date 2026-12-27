# OVH Public Cloud host for Infisical

This adapter uses the official [`ovh/ovh`](https://registry.terraform.io/providers/ovh/ovh/latest/docs)
Terraform provider. It manages one Debian host, an SSH key entry, a security
group, and an encrypted data volume.

## Status and prerequisites

**Recovery state (2026-12-22):** The locked VM was deleted after a replacement
Debian 12 `d2-4` host was created and verified. Its Ed25519 host fingerprint
was read from the authenticated OVH serial console, pinned in the private
known-hosts file, and checked again during SSH login. Key-only SSH and
non-interactive sudo work. Root SSH, password authentication, and keyboard-
interactive authentication are disabled. Local SSH forwarding is limited to
`127.0.0.1:8080`.

That first host-key pin used the OVH console session available during the
Infisical bootstrap. It was a one-time manual verification, not an automated
feature in the Infisical adapter. The reusable baseline now has
`scripts/pin-ovh-ssh-host-key.py`, which reads the fingerprint from OVH's
authenticated serial-console API and compares it with the live SSH key. The
read-only OVH service account has been created and its `getConsoleOutput`
access was verified against the status VM. The existing status VM's serial
output did not contain a fingerprint because its old cloud-init only wrote to
`/dev/console`; the baseline now writes a marked line to `/dev/ttyS0` for new
instances. The current status VM remains unpinned until it is replaced or a
trusted fingerprint is captured through the OVH console.

The original 10 GB OVH LUKS data volume was preserved and mounted by UUID at
`/srv/hashpass-infisical` with a persistent `/etc/fstab` entry. Docker Engine
29.10.2 and Compose 5.8.1 are installed; Docker and containerd data roots are
on the encrypted volume and have mount dependencies. The stack has been
recreated from the pinned Compose configuration using the preserved database,
Redis, and Caddy volumes. PostgreSQL and Redis are healthy and the Infisical
loopback status endpoint returns HTTP 200. Route 53 points
`secrets.hashpass.tech` to `51.79.94.184` with a 60-second TTL; public
resolvers 1.1.1.1 and 8.8.8.8 confirm the replacement address.

The OVH security group still allows TCP/22 from any IPv4 for the SPA recovery
path, under the owner's explicit approval. The host nftables gate now drops
new public TCP/22 connections unless SPA authorized the source for 120 seconds.
TCP/80 is open for ACME and HTTPS redirection; TCP/443 remains limited to the
configured operator `/32`. Tailscale 1.106.6 is online, and a fresh SSH session
from the workstation succeeded over the tailnet with the pinned host key
after the applied policy assigned `tag:infisical`. fwknop is installed and active, and its
secret-bearing server configuration is root-only. UDP/62201 is applied at OVH.
Tests confirmed public SSH is blocked without SPA, reopens after an
authenticated packet, and blocks again after the 120-second grant expires.
The Tailscale path remained available throughout. TCP/22 at OVH and UDP/62201
must remain available while SPA is the recovery path. The Caddy TLS
handshake succeeds locally, but the configured source allowlist denies
loopback checks. Public TCP/443 is restricted to the configured operator
IPv4 `/32`; this workspace is outside that allowlist and cannot validate the
authorized public route. Pinned OpenSSH over Tailscale and the Infisical
loopback status endpoint were rechecked after tagging. TCP/80 and TCP/443 are denied over the
tailnet. Tailscale reports key expiry enabled with about 179 days remaining.
No controlled reboot has yet tested persistence of these paths. After a local
diagnostic exposed the former SPA pair, new keys were matched across the
server, ignored mode-0600 client file, and AWS current secret version. A new
SPA packet builds, but public SSH did not connect in the immediate check, so
the recovery path needs another test from an authorized source.

The Terraform configuration now declares UDP/62201 ingress for fwknop Single
Packet Authorization (SPA). This is a passive, encrypted, HMAC-authenticated
one-packet fallback that opens only the sender's TCP/22 source for 120 seconds.
Its reviewed provider plan was applied, and a post-apply read-only plan found
no drift. The repeatable host configuration is `ansible/ssh-spa.yml`; the
client and server key files live only in the ignored `config/keys/` directory.
The playbook gate defaults off; this VM has it enabled after the SPA and
Tailscale paths were verified from the workstation. An authenticated SPA
packet opens public SSH for 120 seconds; the rule expires automatically. The
reviewed tailnet policy is applied and the server has `tag:infisical`. Keep
the other production security gates closed until they pass.

The Route 53 public zone for `hashpass.tech` is authoritative. The
`secrets.hashpass.tech` A record points to the replacement; the CAA record
allows Let's Encrypt and denies wildcard issuance. TCP/443 is source-limited
at the OVH security group and by Caddy's
source rule. Infisical stays bound to loopback; PostgreSQL and Redis have no
host-published ports. Docker-published edge ports are controlled by the OVH
security group because Docker port publishing can bypass host UFW rules.

A read-only Route 53 inventory on 2026-12-18 found DNSSEC signing disabled and
no CAA record. The separate Route 53 adapter adds the A and Let's Encrypt CAA
records for `secrets.hashpass.tech`; it does not enable DNSSEC. The domains are
not listed in Route 53 Domains, so verify the registrar before enabling
signing and publishing a DS record. Route 53 is public DNS here, not an access
proxy or private network.

The current Terraform instance boots directly from an image onto its local
50 GB root disk; the guest shows no root LUKS device and the stack has no
provider attestation for boot-disk encryption. Treat the OS and SSH host keys
as unencrypted. The existing encrypted data volume does not cover them.
OVHcloud supports encrypted LUKS block volumes and booting from a volume, but
its guide notes that a volume-booted instance cannot use rescue-pro and cannot
be rebuilt in place. Before migrating the boot disk, take an independent
backup, rehearse restore, and confirm the serial-console recovery route. See
[encrypted Block Storage](https://docs.ovhcloud.com/en/guides/public-cloud/compute/create-and-configure-an-additional-disk-on-an-instance)
and [booting from a volume](https://docs.ovhcloud.com/en/guides/public-cloud/compute/start-instance-on-attached-volume).

The one-time rebuild and state reconciliation used the local OVH admin
credential after the project-scoped credential was rejected by OVH. The
routine runner below still reads only `config/keys/ovh-infisical.txt`; reissue
and verify that project-scoped credential before routine Terraform operations.
Keep the admin credential out of CI and use it only as a locally held
break-glass identity.

Before the next Terraform operation:

1. The project-scoped credential at `config/keys/ovh-infisical.txt` was
   rejected by OVH during the rebuild. Reissue and verify it before routine
   Terraform operations. The owner-approved local admin credential was used
   only for the one-time rebuild; do not use it in CI.
2. Copy this directory's `terraform.tfvars.example` to `terraform.tfvars` and
   replace `admin_ipv4_cidr` with the operator workstation's current public
   IPv4 `/32`. Keep the local file at mode `0600`. With SPA recovery active,
   retain the explicitly approved `temporary_public_ssh=true` provider rule:
   OVH must pass both the SPA packet and the later SSH connection from the
   operator's current network, while the active host nftables gate blocks new
   TCP/22 connections without a valid SPA grant. Disable this provider rule
   only in a separate reviewed change that also retires SPA after Tailscale
   and OVH console recovery have been verified.
3. Use Terraform version `>= 1.6.0` and the tracked provider lock file.

The local OVH runner reads the private credential and project ID files, injects
them into the provider environment, sets a restrictive file-creation umask,
and invokes Terraform without printing credential values:

```bash
python3 packages/infra/infisical/scripts/terraform-ovh.py init
python3 packages/infra/infisical/scripts/terraform-ovh.py plan
python3 packages/infra/infisical/scripts/terraform-ovh.py apply
```

The Terraform state and saved plan are stored under the ignored, mode-`0600`
path `config/keys/`. The state is needed to safely manage the VM. Back it up
encrypted alongside the operator recovery material before moving Terraform
operations to another workstation. The state contains OVH resource metadata
and the public SSH key, not the OVH API credentials. Do not commit state,
plans, credentials, or `.tfvars` files.

## Size, access, and limits

The owner approved the `d2-4` Discovery flavor as the initial Infisical host
size. It provides 2 vCPU, 4 GB RAM, and a 50 GB boot disk. The last recorded
cost estimate was about CA$22.10/month before VAT and backup storage, based on
compute, public IPv4, and a 10 GB Classic Block Storage volume. Treat that as
an estimate, not a current quote. OVH positions Discovery instances for test,
development, and sandbox environments. This is currently a single-node
development MVP host with shared capacity and no host or region failover; it
is not approved for production secrets until the security baseline and
recovery gates pass. Check OVH's
[current Canada price list](https://www.ovhcloud.com/en-ca/public-cloud/prices/)
before changing its size or network resources.

This is a single-node MVP host, not a high-availability secrets platform.
The restored Infisical stack is development-only and reachable through an SSH
tunnel. Its preserved runtime passed the development bootstrap validator. No
backup destination, snapshot, or restore rehearsal exists.
Shared CIG Infisical is deprecated for new HASHPASS integrations by owner
direction dated 2026-12-27. Keep any existing consumer on its current bootstrap
only until its project-scoped Hashpass identity, secret set, and approved
network route are migrated and verified. The owned instance remains
development-only until boot-disk protection, administrator/workload access,
independent encrypted backups, and a successful isolated restore rehearsal
are verified. Do not put production secrets into it before those checks pass.

The Terraform lifecycle blocks protect the host, SSH key, and security group
from accidental destruction. The intended routine OVH key should be limited to
the reads, creates, and updates needed in the HASHPASS Public Cloud project,
with no billing, order, project-termination, or delete permission. Use a
separately controlled account-owner break-glass process for intentional
cleanup.
