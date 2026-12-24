# Infisical production hardening baseline

The current two-VM architecture, baseline SSH design, and cross-service
security status are summarized in the [self-hosted platform architecture](self-hosted-secrets-and-status-platform.md).

**Status (2026-12-23 UTC):** Production remains gated. The former OVH VM was
deleted after SSH access was lost; a clean Debian 12 `d2-4` replacement was
provisioned. Its Ed25519 fingerprint was verified through the OVH serial
console before key-only SSH was used. Root and password authentication are
disabled, and SSH local forwarding is limited to `127.0.0.1:8080`.

The existing 10 GB OVH LUKS data volume was preserved and mounted by UUID at
`/srv/hashpass-infisical`. Docker Engine 29.10.2 and Compose 5.8.1 now use
Docker and containerd roots on that volume, with systemd mount dependencies.
The stack was recreated using the preserved named volumes. PostgreSQL and
Redis are healthy; Infisical's loopback `/api/status` returns HTTP 200. Caddy
completes a locally verified TLS handshake and rejects loopback HTTPS requests
with 403 under its source allowlist. The Route 53 A record points
`secrets.hashpass.tech` to `51.79.94.184` with a 60-second TTL; both 1.1.1.1
and 8.8.8.8 resolve the replacement. HTTPS remains source-limited to the
configured operator `/32` at OVH and Caddy.

The OVH security group allows TCP/22 from any IPv4 for SPA recovery under the
owner's explicit approval, while host SSH remains key-only. The active host
nftables gate drops new public TCP/22 unless fwknop authorizes the source for
120 seconds. TCP/443 remains restricted to the configured operator `/32`. UFW
is not installed; Docker's published ports are controlled by the OVH security
group. Tailscale 1.106.6 is online, and a fresh SSH connection from the
workstation over the tailnet succeeded. fwknop is installed with root-only
configuration. The UDP/62201 provider rule is applied. End-to-end tests
confirmed that public SSH blocks without SPA, opens after an authenticated
packet, and blocks again after the 120-second grant expires. The reviewed
tailnet policy is applied, and the VM is assigned `tag:infisical`. A fresh
post-tag SSH check succeeded and the Infisical `/api/status` endpoint returned
HTTP 200. The policy preserves access to the same-owner untagged `ed-System`
node. `ed-System` was offline during the latest inventory, so its current
connectivity could not be checked. This policy applies to tailnet traffic; it
does not change OVH security groups or grant access to other OVH VMs. Pinned
SSH over Tailscale has now succeeded again. The VM reports node-key expiry
enabled with about 179 days remaining at the 2026-12-22 check. A controlled
reboot on 2026-12-23 UTC succeeded: pinned Tailscale SSH rejoined, the LUKS
data mount returned, Docker and the application stack started, `/api/status`
returned HTTP 200, and the audit daemon and backup-config rule were active.

The fwknop encryption and HMAC key pair is stored outside Infisical in AWS
Secrets Manager at `hashpass/infisical/dev/ssh-spa-recovery`, encrypted with
the AWS-managed Secrets Manager KMS key. After a local diagnostic exposed the
former pair, new keys were generated and the guarded AWS `AWSCURRENT` version,
local mode-`0600` client file, and active root-owned server config were
verified to match without printing values. The new SPA packet builds; a public
SSH connection did not complete, so the post-rotation fallback remains
unverified. The AWS IAM reader scope and a repeatable rotation procedure
remain open.

The read-only host check found AppArmor, unattended security updates, NTP, and
persistent journald enabled. Docker, containerd, Tailscale, fwknop, the host
SPA gate, and `auditd` are enabled and active. Focused audit rules are loaded
for identity, SSH, SPA, firewall, systemd, runtime config, and audit policy
changes, with bounded local rotation. The `host-audit.yml` play is part of the
normal Ansible deploy entrypoint. Rules cover identity, SSH, SPA, firewall,
systemd, runtime and backup config, and audit policy changes. Central log
forwarding and alert delivery remain unconfigured. A private, versioned S3
bucket now stores client-side encrypted Restic snapshots. A one-hour IAM role
is scoped to the `infisical-dev/` prefix; the Restic password is in AWS Secrets
Manager, and AWS credentials are not installed on the VM. The manual operator
backup completed from the workstation and a disposable tmpfs-only restore of
both PostgreSQL and Redis succeeded. Restic integrity checks passed. The host
backup timer remains disabled pending an unattended identity and scheduler.
The bucket shares the Hashpass AWS account and is not immutable or
provider-independent. The Infisical runtime holds development bootstrap
material only; no production or customer secrets have been migrated.

The Compose configuration gives Caddy and the backup container read-only root
filesystems, drops all capabilities, and enables `no-new-privileges`. Infisical,
PostgreSQL, and Redis currently have `no-new-privileges` only; their root
filesystem, runtime user, and capability sets have not been hardened or
verified to the same level. Review application write paths and database image
requirements before adding read-only mounts or dropping capabilities, then
validate changes against a disposable restore.

The service hostname resolves publicly, but HTTPS is restricted at OVH and
Caddy to the configured operator IPv4 `/32`. This workspace is outside that
allowlist, so its failed direct request does not establish a certificate
failure. The intended management path is an SSH tunnel to loopback; TCP/80 and
TCP/443 are denied over the tailnet policy. The loopback API health check was
verified, but a browser login through the tunnel has not been rechecked after
replacement. Public TLS has not been reverified from an authorized external
client after replacement.

The Terraform instance boots from an image on its local 50 GB root disk; the
guest has no root LUKS device and the stack has no provider attestation for
boot-disk encryption. Treat the OS and SSH host keys as unencrypted. OVHcloud
supports encrypted bootable volumes, but a volume-booted instance cannot be
rebuilt in place and its current guide says rescue-pro is unavailable. Migrate
only after an independent backup and restore rehearsal, with serial-console
recovery confirmed. See the OVHcloud guides for
[encrypted Block Storage](https://docs.ovhcloud.com/en/guides/public-cloud/compute/create-and-configure-an-additional-disk-on-an-instance)
and [booting from a volume](https://docs.ovhcloud.com/en/guides/public-cloud/compute/start-instance-on-attached-volume).
The reboot check and isolated data restore do not verify administrator MFA,
closed signup, licensed Infisical audit events, a full service recovery, or
scoped machine identities. Recheck those controls before using any
non-disposable values. The
AWS development bootstrap at
`hashpass/infisical/dev/server-bootstrap` must not be reused for production.

Outbound SMTP is now configured for development. DNS confirms the configured
mail host is an MX target for the sender domain; STARTTLS certificate
validation and SMTP authentication passed. No test email was sent. The
credential is isolated in `.smtp.env`, installed root-owned with mode `0600`
on the encrypted data volume, and kept outside Infisical as a bootstrap
dependency. Do not copy it into Git, CI, Terraform state, or Infisical.

## Scope and accepted platform risk

The replacement OVH VM is a single Debian 12 host in `BHS5`, with 2 vCPU,
4 GB RAM, 50 GB local boot storage, a separate 10 GB LUKS-encrypted data
volume, and shared Discovery capacity. The OVH security group temporarily
passes TCP/22 from any IPv4 only for the fwknop SPA recovery path; the active
host nftables gate drops unauthenticated new public SSH connections. HTTP is
available for ACME and redirects, and HTTPS is limited to the configured
operator `/32`. Caddy is running; UFW is not installed. Docker ports published
on the host are filtered by the OVH security group. The host has no failover.
OVH lists this family for test, development, and sandbox use. The owner has
accepted this size for the initial MVP; that does not provide high
availability, dedicated CPU, independent region recovery, or hardware-backed
key isolation. Keep the service small, monitor memory and disk pressure, and
plan migration to a production-class host before increasing workload or
identity count.

## Baseline

Use the [CIS Debian Linux 12 Benchmark v2.0.0](https://www.cisecurity.org/benchmark/debian_linux)
Level 1 controls as the host baseline, adapting Docker networking and system
settings to avoid breaking container isolation. Record any exception and its
reason. This is a hardening target, not a claim of CIS certification or a
formal audit.

- Verify the VM's SSH host-key fingerprint against the OVH console before the
  first login. Use SSH keys only, disable password and root login, restrict
  SSH at both OVH security-group and host-firewall layers, and keep Docker
  daemon access limited to the service operator.
- Use Tailscale as a secondary private administration path. The current
  policy is applied and `tag:infisical` is assigned; its explicit operator
  grant reaches that tagged VM on TCP/22, while tests deny TCP/80 and TCP/443.
  The existing `autogroup:self` grant permits a member to reach devices owned
  by that same user on all ports. This keeps the user's untagged devices in
  scope, so review that broad self-access if the tailnet gains other users or
  shared devices. It does not affect OVH firewall rules or untailnetted VMs.
  `ed-System` is untagged and was offline at the last inventory. The VM now
  reports node-key expiry enabled with about 179 days remaining. Set an owner
  reminder and rehearse reauthentication before expiry. The 2026-12-23 reboot
  verified Tailscale rejoin and service recovery; the rotated SPA client and
  OVH serial-console path still need separate recovery checks. See
  `packages/infra/infisical/tailscale/README.md` and [Tailscale key expiry
  guidance](https://tailscale.com/docs/features/access-control/key-expiry).
- Use fwknop SPA as the public SSH recovery fallback. Keep UDP/62201 open at
  OVH and permit only a valid encrypted, HMAC-authenticated, replay-resistant
  packet to add its source address to the 120-second nftables allow set. Keep
  public TCP/22 at the provider edge so the subsequent connection can reach
  the host, but enable the host-level drop gate only after a fresh SPA-opened
  SSH session and a separate Tailscale session both succeed. Do not use a
  static port sequence or put SPA keys in Git.
- AppArmor, unattended security updates, time synchronization, and persistent
  journald are active. `auditd` is installed, enabled, and active with focused
  rules and bounded local rotation. Forward security-relevant logs to an
  independent destination; no alert delivery has been verified. Add alerts
  for admin/policy changes, SSH and Infisical authentication failures, service
  health, certificate expiry, disk/memory pressure, and backup age/failure.
- Use default-deny inbound filtering. Keep Infisical, PostgreSQL, and Redis
  off public interfaces. The current OVH provider rule permits TCP/22 from all
  IPv4 under owner approval for SPA recovery; the active host nftables gate
  drops new public connections until SPA authorization. Keep this rule only
  while the SPA fallback is active.
  Keep HTTP for ACME validation and HTTPS limited to the configured operator
  source or a verified VPN. Docker-published ports bypass UFW, so enforce the
  edge source policy at OVH and in Caddy.
- Keep the Infisical `.env`, database and Redis volumes, Docker state, and
  containerd state on the OVH-managed LUKS data volume. Require the mount
  before Docker/containerd start. The local image-based boot disk is not
  encrypted by this Terraform configuration and remains a production gate
  because it stores the OS and SSH host keys. OVH-managed LUKS protects a
  detached volume; while attached, the VM can access its mounted plaintext
  filesystem. Any migration to an encrypted boot volume must follow a tested
  backup/restore and confirm console recovery because OVH documents that
  volume-booted instances cannot be rebuilt in place and lack rescue-pro.
- Install Docker Engine and Compose from Docker's signed Debian repository.
  The replacement currently has Docker Engine 29.10.2 and Compose 5.8.1; the
  package versions are held until an explicit reviewed upgrade.
  Keep the Docker API off TCP, pin all images to reviewed versions and
  immutable digests, avoid privileged containers, drop unnecessary
  capabilities, use `no-new-privileges`, and make container root filesystems
  read-only where the service supports it. Do not add human accounts to the
  `docker` group because it grants host-root-equivalent control.
- Keep PostgreSQL and Redis on internal Docker networks without host-published
  ports. Use unique high-entropy passwords. Redis must retain the configured
  `noeviction` policy and persistent snapshots.
- Generate a unique 256-bit Infisical `ENCRYPTION_KEY` and `AUTH_SECRET` for
  this installation. Keep recovery copies outside the VM and outside
  Infisical; do not write them to Terraform state, Git, CI logs, or issue
  comments. The first development bootstrap values are stored in AWS Secrets
  Manager under `hashpass/infisical/dev/server-bootstrap`; retrieve them only
  on the operator workstation and restrict runtime environment files to the
  service account and mode `0600`.
- Require HTTPS for every production browser and API path. The development
  exception is HTTP bound to `127.0.0.1` and accessed through the pinned SSH
  tunnel only. The selected hostname `secrets.hashpass.tech` resolves to the
  replacement VM at `51.79.94.184`. The replacement Caddy edge has the
  preserved TLS certificate and source rule; TLS was verified locally, while
  local HTTPS requests are rejected by the source allowlist. UFW is not
  installed. Port 80 is published for ACME HTTP-01 and redirects; port 443 is
  limited to the operator's public IPv4 `/32` at OVH and in Caddy. Keep
  Infisical bound to loopback. Establish
  and verify a VPN before allowing changing or multiple sources. Recheck TLS
  1.3 and `X25519MLKEM768` from an authorized external client. Keep Infisical
  authentication and MFA enabled behind the network filter. See
  [Infisical's self-hosted post-quantum guidance](https://infisical.com/blog/post-quantum-advisories).
- Route 53 inventory on 2026-12-18 found 15 public hosted zones and no DNSSEC
  signing. At that time `hashpass.tech` had no public DS/DNSKEY records; the
  Infisical hostname has an A record pointing to `51.79.94.184` and a CAA
  policy allowing only Let's Encrypt while denying wildcard issuance.
  Enable DNSSEC signing for the selected zone and publish the matching DS
  record at its registrar as a separately reviewed change. DNSSEC
  protects DNS response integrity and CAA limits certificate issuance; neither
  is an access-control mechanism.
- Disable public registration after the first administrator is created.
  Require MFA for human administrators, use separate least-privilege machine
  identities for each workload, and verify audit events for enrollment,
  access-policy changes, and secret reads. These settings have not been
  reverified on the replacement. For an existing initialized instance, check
  **Admin Console → Authentication → Allow user signups** and set it to
  **Disabled**; a new self-hosted instance disables signup after its first
  super-admin, but an existing instance keeps its current setting. Verify MFA
  on every human admin and confirm recovery codes are escrowed. Infisical
  self-hosted audit logs require a license. In the audit settings, verify
  `management` and `data-access` events (always recorded), enable
  `authentication` (default on), and enable `authorization` denial events
  where the new privilege system is active (default off). These UI settings
  and license entitlement have not been checked on the replacement. See
  [Infisical signup behavior](https://upgrade.infisical.com/) and
  [audit-log requirements and event
  classes](https://infisical.com/docs/documentation/platform/audit-logs).
- Limit AWS `GetSecretValue` access for the SPA backup to the small set of
  recovery operators or an explicitly authorized recovery workflow. Review
  identity policies and CloudTrail evidence; the current read scope has not
  been audited. Do not grant the OVH VM access to this secret: it is only for
  restoring the operator's client/server configuration.

## Agent development-secret boundary

After the HTTPS route, MFA, closed signup, audit events, and a path-scoped
read-only identity are verified, the instance may store only disposable,
revocable development values for the Agent Core MVP. Use a separate project or
environment and path per agent. Do not put production or customer-access
credentials, payment credentials, signing keys, AWS/OVH control-plane keys,
Infisical recovery material, backup credentials, or production data on this
host. Until then, keep Agent Core on synthetic fixtures and secret-free local
configuration. GitHub Actions cannot currently reach the API: the human
Tailscale grant is SSH-only and public HTTPS is limited to one operator `/32`.
Before CI integration, an owner must create a Tailscale federated OIDC identity
with `auth_keys` scope and a separate ephemeral `tag:infisical-ci`, then grant
that tag TCP/443 only to `tag:infisical`. Caddy must accept tailnet source
addresses, and the workflow must resolve `secrets.hashpass.tech` to the VM's
Tailnet address while preserving TLS hostname validation. Use
`tailscale/github-action@v4` with `id-token: write`, the federated client ID
and audience. Add a separate Infisical machine identity restricted to the
repository, workflow/environment, and one development path. Do not widen the
human SSH policy or public HTTPS source allowlist for CI.

Treat “100% audited” as a release gate: all documented access, recovery,
backup/restore, and network controls must pass, and an independent security
review must be recorded. It is not a claim of zero risk or formal certification.

## Backup and recovery gates

- Back up PostgreSQL, Redis state, and the recovery material required to
  decrypt and restore. Use Restic encryption with credentials separate from
  the Infisical runtime identity.
- Keep backup copies outside the VM and in a different region or failure
  domain. The current Restic bucket is versioned, private, encrypted, and
  TLS-only, but shares the Hashpass AWS account and is not immutable. The
  one-hour IAM role is prefix-scoped and can read, write, and prune; separate
  recovery-only access and a provider-independent copy remain required.
- The operator backup script has created PostgreSQL and Redis snapshots; the
  Restic integrity check passed, and both datasets restored into disposable,
  network-disabled tmpfs containers. This does not prove full host recovery,
  restore of Infisical encryption/auth keys, or recovery after AWS account loss.
- Current state: `.backup.env` is absent, no AWS credentials are installed on
  the VM, and the daily timer remains disabled. The manual operator workflow
  uses the guarded `hashpass` profile to assume the short-lived S3 role and
  reads the Restic password from AWS Secrets Manager. Configure an unattended
  OIDC identity and schedule before recurring backups; define an independent
  recovery copy before production.
- Monitor backup age, restore-test evidence, disk capacity, memory pressure,
  failed login attempts, package updates, certificate expiry, and service
  health. Keep evidence free of secret values.

## Go-live checklist

1. **Verified:** the SSH fingerprint, key-only SSH settings, Tailscale policy
   and tag, controlled reboot, post-boot pinned SSH, encrypted data mount, and
   service health. Tailscale node-key expiry is enabled. **Pending:** test the
   rotated SPA fallback from an authorized source and confirm the OVH console
   recovery route. Keep provider TCP/22 and UDP/62201 while SPA is the recovery
   path.
2. **Verified:** the hostname resolves, and TLS validates locally. **Pending:**
   verify TLS version, certificate chain, and hybrid key exchange from an
   authorized external client; enable DNSSEC and publish its matching registrar
   DS record after confirming the registrar.
3. **Verified:** Infisical, PostgreSQL, and Redis are running and healthy with
   development bootstrap material. **Pending:** confirm recovery escrow,
   administrator MFA, disabled public signup, and the active audit-log license
   and event settings. Do not add agent secrets until these access and audit
   checks are evidenced.
4. Create separate read-only machine identities for each development
   workload. For GitHub Actions, prefer OIDC with repository, workflow, and
   environment claims restricted; grant only the required project, environment,
   and path. Keep any unavoidable bootstrap credential outside Infisical.
   The proposed `tag:infisical-ci` TCP/443 grant in the repository's Tailscale
   policy file is not active; the live policy still denies 443 to the VM.
5. **Pending before production or critical values:** verify boot-disk at-rest
   protection, add an immutable backup in a separately controlled provider or
   account, configure recurring backups and alerting, and test full service
   recovery from the recovery-only copy. Set RPO/RTO before migration.

Current platform version is pinned to Infisical `v0.167.29`, the latest
published release at the time of this record. Review the
[official release page](https://github.com/Infisical/infisical/releases) and
security advisories before upgrades; update the image tag and digest together.
