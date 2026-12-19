# Infisical production hardening baseline

**Status:** Production gate. The owner approved OVH `d2-4` as the initial
size. Debian host hardening is applied and the development-only Infisical
stack is running. A 10 GB OVH LUKS data volume holds the runtime environment,
Docker/containerd state, and Infisical databases. OVH reports LUKS enabled,
and both services require the mount before starting. The VM's 50 GB boot disk
still has no verified at-rest encryption. A pinned SSH health check on
2026-12-18 confirmed the loopback API returned HTTP 200 and PostgreSQL/Redis
were healthy. Route 53 now publishes the A and CAA records for
`secrets.hashpass.tech`, and the pinned Caddy edge returns HTTP 200 with a
valid certificate and TLS 1.3 from the approved operator `/32`. OVH and UFW
restrict HTTPS to that `/32`; Infisical stays on loopback and PostgreSQL/Redis
have no host-published ports. Caddy's validated configuration enables
`x25519mlkem768`; the available OpenSSL 3.0 client cannot independently verify
hybrid negotiation. The backup timer is not installed, and backups, first-admin
MFA, audit logging, scoped machine identities, and a restore rehearsal are not
complete. One super-admin account exists and public signup is disabled, but
MFA is off and no audit settings/events are recorded. The AWS development
bootstrap at `hashpass/infisical/dev/server-bootstrap` must not be reused for
production projects or workloads.

Tailscale 1.106.6 is installed on the workstation and VM. The workstation is
online with its existing profile; its tailnet policy is not yet confirmed as
the intended one. The VM's sign-in request is pending policy review. Keep the
restricted public SSH path enabled until the intended ACL is confirmed and
Tailscale access succeeds from a separate client after reboot.

Outbound SMTP is now configured for development. DNS confirms the configured
mail host is an MX target for the sender domain; STARTTLS certificate
validation and SMTP authentication passed. No test email was sent. The
credential is isolated in `.smtp.env`, installed root-owned with mode `0600`
on the encrypted data volume, and kept outside Infisical as a bootstrap
dependency. Do not copy it into Git, CI, Terraform state, or Infisical.

## Scope and accepted platform risk

The current OVH VM is a single Debian 12 host in `BHS5`, with 2 vCPU, 4 GB RAM,
50 GB local boot storage, a separate 10 GB LUKS-encrypted data volume, and
shared Discovery capacity. The OVH security group now allows SSH from the
operator `/32`, HTTP for ACME, and HTTPS from that same `/32`. Caddy serves
HTTP redirects/ACME on port 80 and allowlisted HTTPS on port 443; SSH remains
open on the operator `/32`. The host has no failover.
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
- Use Tailscale as a secondary private administration path. Authenticate the
  operator through the `edcalderon` GitHub identity, tag the server, and review
  the full tailnet policy before enrollment. Require explicit access from
  admin devices to the tagged VM on TCP/22; remove any default allow-all rule
  while preserving other required tailnet access. Keep node-key expiry enabled.
  Do not open a public Tailscale port or remove public SSH until access works
  from a separate client after reboot and OVH console recovery is confirmed.
  See `packages/infra/infisical/tailscale/README.md`.
- Apply Debian security updates, enable unattended security updates, AppArmor,
  audit logging, time synchronization, and persistent bounded system logs.
  Confirm update and reboot alerts reach an operator.
- Use default-deny inbound filtering. Keep Infisical, PostgreSQL, and Redis
  off public interfaces. Permit SSH only from the management source, HTTP only
  for ACME validation, and HTTPS from the operator source or VPN.
- Keep the Infisical `.env`, database and Redis volumes, Docker state, and
  containerd state on the OVH-managed LUKS data volume. Require the mount
  before Docker/containerd start. The current boot disk has no verified
  at-rest encryption and remains a production gate because it stores the OS
  and SSH host keys. OVH-managed LUKS protects a detached volume; while
  attached, the VM can access its mounted plaintext filesystem.
- Install Docker Engine and Compose from a trusted signed package source.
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
  tunnel only. The selected hostname `secrets.hashpass.tech` is live in Route
  53 behind the Caddy edge. The public DNS name does not make the UI private.
  Caddy and the host UFW were activated on 2026-12-18. Port 80 is used for
  ACME HTTP-01 and HTTPS redirects only; HTTPS is limited to the operator's
  public IPv4 `/32` at the OVH security group, host firewall, and Caddy. Keep
  Infisical bound to loopback. The current Caddy edge supports one static
  operator IPv4 `/32`; establish a VPN before allowing changing or multiple
  sources. TLS 1.3 and `X25519MLKEM768` hybrid key exchange are configured; the
  local OpenSSL 3.0 client cannot verify hybrid negotiation. Keep Infisical
  authentication and MFA enabled behind the network filter. See
  [Infisical's self-hosted post-quantum guidance](https://infisical.com/blog/post-quantum-advisories).
- Route 53 inventory on 2026-12-18 found 15 public hosted zones and no DNSSEC
  signing. At that time `hashpass.tech` had no public DS/DNSKEY records; the
  new Infisical hostname now has an A record and a CAA policy allowing only
  Let's Encrypt while denying wildcard issuance. Enable DNSSEC signing for the
  selected zone and publish the matching DS record at its registrar as a
  separately reviewed change. DNSSEC
  protects DNS response integrity and CAA limits certificate issuance; neither
  is an access-control mechanism.
- Disable public registration after the first administrator is created.
  Require MFA for human administrators, use separate least-privilege machine
  identities for each workload, and verify audit events for enrollment,
  access-policy changes, and secret reads.

## Agent development-secret boundary

After the HTTPS route, MFA, closed signup, audit events, and a path-scoped
read-only identity are verified, the instance may store only disposable,
revocable development values for the Agent Core MVP. Use a separate project or
environment and path per agent. Do not put production or customer-access
credentials, payment credentials, signing keys, AWS/OVH control-plane keys,
Infisical recovery material, backup credentials, or production data on this
host. Until then, keep Agent Core on synthetic fixtures and secret-free local
configuration.

Treat “100% audited” as a release gate: all documented access, recovery,
backup/restore, and network controls must pass, and an independent security
review must be recorded. It is not a claim of zero risk or formal certification.

## Backup and recovery gates

- Back up PostgreSQL, Redis state, and the recovery material required to
  decrypt and restore. Use Restic encryption with credentials separate from
  the Infisical runtime identity.
- Keep backup copies outside the VM and in a different region or failure
  domain. Restrict the server to write-only backup permissions; use separate
  recovery-only credentials for restore. Enable versioning or immutability
  where supported.
- Initialize the repository, take a manual snapshot, verify it with `restic
  check`, and complete an isolated restore rehearsal before importing
  production secrets. Keep the backup timer disabled until the first manual
  backup has passed.
- Current state: the backup timer unit is not installed on the host; no
  repository or successful snapshot is recorded. Do not describe backups as
  configured until the timer is installed, an encrypted snapshot succeeds, and
  an isolated restore has been verified.
- Monitor backup age, restore-test evidence, disk capacity, memory pressure,
  failed login attempts, package updates, certificate expiry, and service
  health. Keep evidence free of secret values.

## Go-live checklist

1. Verify the SSH host fingerprint, apply the host baseline, verify encryption
   for the boot and data disks, and confirm that only intended inbound ports
   are reachable. Install the Tailscale client with the dedicated Ansible
   playbook, enroll through the `edcalderon` GitHub identity, and verify private
   access and console recovery before reducing public SSH.
2. Set the approved Infisical hostname and private access path; validate TLS
   version, certificate chain, and hybrid key exchange from an external test
   client.
3. Start the pinned Infisical, PostgreSQL, and Redis images with unique
   bootstrap credentials stored in a private local file and independent
   recovery escrow.
4. One super-admin account exists and public signup is disabled. Enable MFA for
   that account and verify audit events before creating scoped identities.
5. Complete encrypted backup and isolated restore checks. Only then schedule
   the backup timer and approve migration of production secret families.

Current platform version is pinned to Infisical `v0.167.29`, the latest
published release at the time of this record. Review the
[official release page](https://github.com/Infisical/infisical/releases) and
security advisories before upgrades; update the image tag and digest together.
