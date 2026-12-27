# HASHPASS self-hosted Infisical

The shared OVH secrets and monitoring layout, baseline SSH model, and open
security gates are summarized in the [self-hosted platform architecture](../../../docs/architecture/self-hosted-secrets-and-status-platform.md).

This package runs an owned Infisical instance on an isolated Linux VM. The
Compose core is independent of the cloud provider. Provider-specific VM,
network, DNS, and storage provisioning belong in separate adapters; the host
must exist before this package is applied.

## Current status

The owner approved OVH `d2-4` as the initial size. The locked Debian 12 VM was
deleted on 2026-12-22 after a clean replacement was provisioned and verified.
The replacement's Ed25519 host fingerprint was read from the authenticated
OVH serial console, pinned locally, and checked during SSH login. Key-only SSH
and non-interactive sudo work. Root SSH, password authentication, and keyboard-
interactive authentication are disabled. Local SSH forwarding is limited to
`127.0.0.1:8080`.

The original 10 GB OVH Block Storage volume remains LUKS-encrypted and is
persistently mounted by UUID at `/srv/hashpass-infisical`. Docker Engine
29.10.2 and Compose 5.8.1 are installed from Docker's signed Debian repository;
Docker and containerd store data on that encrypted volume and require its mount
before starting. Four stale container records from the old engine were removed
without deleting the PostgreSQL, Redis, or Caddy data volumes. The stack has
been recreated from the pinned Compose configuration: PostgreSQL and Redis
report healthy, the Infisical loopback `/api/status` endpoint returns HTTP 200,
and Caddy serves the preserved certificate. An HTTPS request from loopback
receives 403 from Caddy's source allowlist, as intended. Route 53 now points
`secrets.hashpass.tech` to `51.79.94.184` with a 60-second TTL; both 1.1.1.1
and 8.8.8.8 resolve the replacement. OVH classifies Discovery
instances for test, development, and sandbox use, so this single-node `d2-4`
choice accepts shared-capacity and availability risk. The 50 GB boot disk has
no verified at-rest encryption.

The OVH security group permits TCP/22 from any IPv4 for SPA recovery under the
owner's explicit approval; the host accepts key-only SSH and drops new public
connections without a valid SPA grant. TCP/80 is open for ACME; TCP/443 remains
restricted to the configured operator `/32`. Tailscale 1.106.6 is online, and
fresh SSH over the tailnet succeeds. The reviewed tailnet policy is applied
and the VM is tagged `tag:infisical`; SSH and the Infisical status endpoint
were verified after tagging. fwknop is installed and active with root-only
SPA configuration. The UDP/62201 provider rule and host nftables gate are
active. Tests confirmed that unauthenticated public SSH is blocked, an
authenticated SPA packet opens it for 120 seconds, and it is blocked again
after the grant expires. The active Tailscale policy grants the operator group
TCP/22 to the tagged Infisical VM and denies 80/443 to it. Its existing
`autogroup:self` rule allows a tailnet member to reach devices owned by that
same user on all ports; this is tailnet policy only and does not change OVH
firewall rules or reach untailnetted OVH VMs. `ed-System` was untagged and
offline during the last inventory. The VM reported Tailscale key expiry enabled
with about 179 days remaining (2026-12-22). A controlled reboot on 2026-12-23
UTC restored pinned Tailnet SSH, the encrypted data mount, Docker and
application services, the loopback health endpoint, `auditd`, and the
backup-config audit rule.
Retain OVH ingress for TCP/22 and UDP/62201 while SPA is the recovery path.
After an unsafe local diagnostic exposed the former SPA pair, new encryption
and HMAC keys were generated and matched across the active server, the ignored
mode-0600 client file, and the current AWS Secrets Manager version. The new
packet format builds successfully; public SSH did not connect in the immediate
post-rotation check, so SPA recovery still needs an authorized-source test.
AWS identity verification passed, but the IAM reader scope and rotation
procedure remain open. See [`tailscale/`](tailscale/README.md).

The host check found AppArmor, unattended security updates, synchronized time,
and persistent journald active. `auditd` is installed, enabled, and active;
identity, SSH, SPA, firewall, systemd, runtime-config, backup-config, and
audit-policy rules are loaded with bounded local rotation. The repeatable audit
play is imported by `ansible/deploy.yml`. Central log forwarding and alert
delivery are not configured or verified. Docker, containerd, Tailscale,
fwknop, and the host gate are enabled and active. The persistent mount is
configured by UUID and passed a post-reboot check.
Compose hardens Caddy and the backup container with read-only root filesystems,
all capabilities dropped, and `no-new-privileges`. Infisical, PostgreSQL, and
Redis currently set `no-new-privileges` only; inspect their effective users,
capabilities, and read-only support before production use.

Outbound SMTP was configured on the prior host using the approved no-reply
mailbox. Its root-owned mode `0600` `.smtp.env` file remains on the encrypted
volume; no message was sent. The development bootstrap remains in AWS Secrets
Manager. By owner direction dated 2026-12-27, shared CIG Infisical is
deprecated for new HASHPASS integrations; existing consumers are temporary
compatibility paths until their Hashpass identities and secret sets are
migrated. No production secrets were moved.

Route 53 has A and CAA records for `secrets.hashpass.tech`; the A record points
to `51.79.94.184` and CAA allows Let's Encrypt while denying wildcard
certificates. DNSSEC signing remains disabled. The pinned Caddy configuration
is running on the replacement with the preserved certificate; its local TLS
handshake validates, while loopback HTTPS requests are denied by the source
allowlist. Verify the public path from an authorized operator source.

The dedicated Infisical Restic bucket is in the guarded Hashpass AWS account,
with AES-256 server-side encryption, versioning, public access blocked, and a
TLS-only policy. A one-hour IAM role grants access only to the `infisical-dev/`
object prefix. A random Restic password is stored separately in AWS Secrets
Manager; the VM has no AWS backup credential. PostgreSQL and Redis snapshots
were created from the operator workstation over pinned Tailnet SSH, passed
Restic integrity checks, and restored into disposable network-disabled
containers with tmpfs storage. The daily VM timer remains disabled because no
unattended identity or scheduler has been configured. This bucket is in the
same AWS account and is not an independent-provider or immutable backup.
Administrator MFA, public-signup status, licensed audit events, and scoped
Infisical workload identities have not been reverified on the replacement.
For this existing instance, verify **Admin Console → Authentication → Allow
user signups** is **Disabled**; initialized instances retain their current
setting after upgrades. Verify MFA and recovery for every human administrator.
Self-hosted Infisical audit logs require a license. Verify entitlement and
event settings: management/data-access are always recorded, authentication is
on by default, and authorization denials are off by default and require the
new privilege system. HTTPS at
`secrets.hashpass.tech` is
restricted to the configured operator IPv4 `/32` at OVH and Caddy. This
workspace is outside that allowlist, so a direct request here cannot validate
the authorized public path. Pinned OpenSSH over Tailscale and the Infisical
loopback status endpoint were verified; use an SSH local forward for UI
access. Ports 80/443
are blocked over Tailscale. Do not load production secrets or agent
credentials until the gates in the
[production security baseline](../../../docs/architecture/infisical-production-hardening.md)
pass. Terraform state and saved plans remain in the ignored, mode-`0600`
`config/keys/` directory.

The initial development runtime and recovery keys are generated and stored in
AWS Secrets Manager at `hashpass/infisical/dev/server-bootstrap`, encrypted
with the AWS-managed Secrets Manager KMS key. The secret contains only
development bootstrap material and must not be reused by production workloads.
The deployment rendered this bootstrap to tmpfs and installed the runtime file
on the encrypted volume with mode `0600`; values were not printed.

An off-host development backup and isolated PostgreSQL/Redis restore rehearsal
are complete. The backup destination is still in the same AWS account, the VM
timer is disabled, and a provider-independent restore has not been tested.
Public signup, administrator MFA, audit settings, and path-scoped workload
identities have not been verified after host replacement. Until access and
audit checks are evidenced, use synthetic fixtures only; do not add agent
connector credentials. Boot-disk protection, independent immutable backups,
central alert delivery, and an authorized external TLS check remain production
gates.

## Hostname and access policy

Use `https://secrets.hashpass.tech` for the owned service; its Route 53 A
record points to the replacement at `51.79.94.184`. Caddy is running and
serves the preserved certificate. OVH restricts TCP/443 to the configured
operator `/32`; Caddy applies the same source rule. UFW is not
installed on the replacement. Docker-published edge ports are therefore
controlled by the OVH security group; Infisical is bound only to
`127.0.0.1:8080`, and PostgreSQL and Redis have no host-published ports. Keep
Infisical login, MFA, and machine-identity authorization as separate controls.

Infisical sign-in uses locally managed accounts. Google and GitHub OAuth login
are intentionally disabled: their client credentials are absent from the
example and Compose environment, and `validate-config.py` rejects those OAuth
login keys in the private runtime file. Re-enable a provider only after its
ownership, callback URL, account recovery, and MFA policy are reviewed. This
does not change the separate GitHub identity used by the planned Tailscale
management path, or any future GitHub app connection for secret integrations.

Use TLS 1.3 and Caddy's `x25519mlkem768` hybrid key exchange at the TLS edge.
Caddy is pinned to Let's Encrypt to match the Route 53 CAA policy, which denies
wildcard certificate issuance. Route 53 DNSSEC signing
is currently disabled; enable it for the selected zone and publish its DS
record at the registrar only as a reviewed DNS change. DNSSEC protects DNS
integrity, and CAA constrains certificate issuance; neither replaces the TLS
edge or the source allowlist.

## Agent secret boundary

Infisical may hold new, noncritical **development-only** agent values after the
HTTPS endpoint, administrator MFA, closed signup, audit events, and a
read-only identity scoped to one agent's development path are verified. Such
values must be disposable and revocable, have no access to production or
customer data, and be separately scoped by agent and environment. Keep the
machine-identity bootstrap credential outside Infisical, since it is needed to
retrieve secrets from Infisical.

Until those access checks pass, Agent Core stays on synthetic fixtures and
secret-free local configuration. Never place production signing/authentication
keys, payment credentials, AWS/OVH control-plane credentials, Infisical
recovery keys, backup credentials, customer data, or production API tokens in
the current development instance. “100% audited” means all documented #644
recovery and access gates have passed, followed by a recorded independent
security review; it is not a claim that any system has zero risk.

## Topology

```mermaid
flowchart LR
  operator[Operator over VPN or SSH tunnel] -->|loopback :8080| app[Infisical]
  workload[Approved workload identity] --> app
  app --> pg[(PostgreSQL)]
  app --> redis[(Redis)]
  pgdump[pg_dump stream] --> restic[Restic backup container]
  redisvol[(Redis snapshot volume)] -->|read-only mount| restic
  restic -->|encrypted snapshots| store[(Private versioned S3 bucket in Hashpass AWS account)]
```

- Infisical is published only on `127.0.0.1`; there is no public listener in
  the default Compose file.
- PostgreSQL and Redis have no published ports and share only the internal
  data network with Infisical.
- Redis uses `noeviction` and persistent RDB snapshots. It carries queues and
  coordination state as well as cache data, so it is included in backups.
- The backup service has no database network access. PostgreSQL dumps are
  streamed to Restic over stdin; Redis data is mounted read-only.
- Persistent Docker volumes, Docker logs, container writable layers, and
  runtime environment files live on the attached OVH-managed LUKS volume.
  The boot disk remains outside that encryption boundary. Keep backups on a
  different provider or independent storage account.

## Bootstrap

Requirements: Debian 12, a private operator path for runtime configuration,
and the mounted encrypted data volume. Run
[`ansible/host-bootstrap.yml`](ansible/host-bootstrap.yml) first to install
Docker from its signed repository and configure the encrypted data roots. It
holds the installed Docker/containerd package versions so updates remain
explicit. Then run `ansible/deploy.yml` to install the Compose stack. Apply and
verify the remaining host-hardening baseline, VPN, DNS, monitoring, and backup
storage as separate steps. The required layout is:

- `/srv/hashpass-infisical` is the mounted encrypted data volume.
- Docker stores writable container data under
  `/srv/hashpass-infisical/docker`.
- Containerd stores writable snapshots under
  `/srv/hashpass-infisical/containerd`.

Both playbooks fail unless the encrypted volume is mounted at the expected
path. They do not partition, format, or migrate disks. Verify boot-volume
encryption, the remaining host-hardening baseline, VPN, DNS, monitoring, and
backup storage as separately reviewed operations.

## Outbound SMTP

Infisical reads SMTP settings from a separate `.smtp.env` file. Set
`INFISICAL_SMTP_ENV_FILE` to a private local file following
[`.smtp.env.example`](.smtp.env.example) when deploying. Ansible transfers it
with task output suppressed and stores it as root-owned mode `0600` on the
encrypted data volume. Compose injects it only into the Infisical service. If
SMTP is not configured, Ansible creates an empty mode `0600` file so the stack
still validates. Do not commit `.smtp.env` or store Infisical's own SMTP
bootstrap credentials inside Infisical; startup and recovery must not depend
on the service being able to retrieve its own mail password.

Use port 587 with STARTTLS required, certificate verification enabled, and a
sender address authorized for the authenticated mailbox. Never disable TLS
verification to work around a certificate or SMTP error.

## OVH encrypted data-volume setup

1. Apply the OVH Terraform adapter and verify
   `terraform-ovh.py output -raw encrypted_data_at_rest` returns `true`.
2. Prepare the volume using the approved OVH and Debian storage procedure.
   Identify it by a stable device ID, verify whether it contains data before
   any initialization, and mount it by filesystem UUID at
   `/srv/hashpass-infisical`. Configure Docker and containerd to use the data
   roots listed above. Storage formatting, migration, and mount setup are
   operator-controlled prerequisites; this package never wipes or relocates
   host data.
3. Confirm the mount and both container data roots before deployment. Ansible
   checks these paths and stops if the encrypted volume is absent or the
   runtime directories point elsewhere.

Record the volume UUID and mount configuration in the private operations
inventory. Do not record credentials or secret values there.

## Route 53 and HTTPS access

The target host is `secrets.hashpass.tech`; its A record points to the
replacement at `51.79.94.184`, and public resolvers 1.1.1.1 and 8.8.8.8 return
that address. Caddy and Infisical are running on the replacement. The
restored edge uses the preserved certificate and the pinned Caddyfile, which
requires TLS 1.3 with `x25519mlkem768`, uses Let's Encrypt, and allows the
configured operator IPv4 `/32`. TCP/80 is for ACME HTTP-01 and redirects;
PostgreSQL and Redis remain unexposed.

DNS is managed separately in [`dns/route53/`](dns/route53/README.md). That
adapter manages only the `secrets.hashpass.tech` A record and a CAA policy for
Let's Encrypt. Its runner refuses to continue unless AWS profile `hashpass`
matches the private expected account ID. Route 53 DNSSEC signing is currently
disabled, and the domain is not listed under Route 53 Domains; confirm the
registrar before setting the DS record. Do not treat DNSSEC or CAA as a
replacement for the network allowlist or Infisical authentication.

Deployment status and remaining setup:

1. The replacement VM is live under Terraform. The old VM is deleted; the
   encrypted data volume is preserved, attached, and mounted by UUID.
2. The SSH host key was verified through OVH's authenticated serial console.
   A fresh SSH session succeeds with key-only auth and sudo. OVH provider
   ingress permits TCP/22 from all IPv4 under the owner's explicit approval
   so SPA can reach the host; the active nftables gate drops new public SSH
   unless the source has a valid 120-second SPA grant. Root and password SSH
   are disabled.
3. Tailscale 1.106.6 is online, and a fresh SSH session over Tailscale
   succeeded. fwknop is installed and active; the provider UDP rule and host
   nftables gate are active. SPA opens public SSH for 120 seconds, then the
   host blocks it again. The tailnet policy is applied and `tag:infisical` is
   assigned. Keep production secrets gated on boot-disk protection and
   administrator-access checks.
4. Docker, Caddy, Infisical, PostgreSQL, and Redis are restored. PostgreSQL
   and Redis report healthy; the Infisical loopback `/api/status` endpoint
   returns HTTP 200. The Caddy certificate validates locally, while Caddy
   denies loopback HTTPS with 403. Public DNS now points to `51.79.94.184` and
   has been confirmed through two public resolvers. TCP/443 remains restricted
   to the configured operator `/32`.
5. The development runtime and SMTP files remain on the encrypted data
   volume. The operator backup script has produced and checked PostgreSQL and
   Redis snapshots, and an isolated restore succeeded. The VM timer remains
   disabled until an unattended identity and schedule are configured. Do not
   test secret CRUD until the authorized management path, administrator MFA,
   closed signup, available audit events, and a disposable path-scoped identity
   are verified.

The old boot disk had no verified at-rest encryption. The replacement uses
the same OVH flavor and boot-disk class; do not load production values until
the storage, access, backup, and restore gates pass.

For private management, use the `edcalderon` GitHub identity with a reviewed,
least-privilege Tailscale policy. Keep Infisical loopback-bound and access it
through an SSH local forward. Before enabling the host-level SPA gate, verify
fresh SSH sessions through both Tailscale and fwknop, then keep OVH TCP/22 and
UDP/62201 ingress available while SPA remains the recovery path. Follow the
procedure in [`tailscale/`](tailscale/README.md).

1. For the development-first deployment, use an authenticated SSH tunnel to
   the host's loopback-bound port. Load the private AWS expected-account ID
   into `AWS_TARGET_ACCOUNT_ID` and run
   `python3 packages/infra/infisical/scripts/render-dev-env.py --site-url http://localhost:8080 --dev-loopback`.
   This explicit development mode accepts only that loopback URL; remote access
   remains encrypted and host-authenticated by SSH, and the service is not
   exposed publicly. The script verifies the AWS account, reads the
   development bootstrap secret, writes a mode-`0600` file to `/dev/shm`
   (tmpfs) by default, and never prints the values. Stream it to the host and
   remove the local copy after deployment. Use an approved HTTPS hostname for
   later non-loopback access. The initial development-only deployment may run
   without backups and may contain only disposable development data. The
   current operator backup route uses the separate AWS backup stack and does
   not place AWS credentials on the VM.
2. Generate independent 256-bit `ENCRYPTION_KEY`, `AUTH_SECRET`, PostgreSQL
   password, Redis password, and Restic repository password. The key fields in
   the samples are placeholders; replace every one. Use high-entropy hex for
   database and Redis passwords because the connection URLs use those values.
3. Review image versions and digests. The example pins Infisical `v0.167.29`,
   Postgres `16-alpine`, Redis `7.4-alpine`, and Restic `0.20.0` to immutable
   OCI manifest digests. When upgrading, review release notes and update each
   version and digest together. Do not use `latest`.
4. Set `SITE_URL` to the final HTTPS address before first administrator
   enrollment. The package binds to loopback. For initial setup, access the UI
   through an SSH tunnel or private VPN; do not open the port to the public
   internet. Disable open registration after creating the first administrator
   and verify the supported SSO/MFA and machine-identity controls for the
   selected edition. If a public TLS edge is later approved, enable hybrid TLS
   key exchange as described by Infisical's current post-quantum guidance.
5. Use `scripts/operator-backup.sh` from the operator workstation for manual
   backups. It verifies the private AWS account guard, assumes a one-hour
   prefix-scoped role, reads the Restic password from AWS Secrets Manager, and
   writes temporary credentials only under `/dev/shm`. Keep the systemd timer
   disabled until a separately scoped unattended identity and scheduler are
   available. The current AWS bucket is versioned but not immutable and shares
   the Hashpass AWS account; add a separately controlled provider before
   production data.
6. Deploy from the operator workstation with Ansible. Provide an inventory
   group named `infisical` and set the local paths without printing their
   contents:

   ```bash
   export INFISICAL_ENV_FILE=/secure/path/infisical.env
   export INFISICAL_BACKUP_ENV_FILE=/secure/path/infisical.backup.env
   ansible-playbook -i /secure/path/hosts.ini ansible/deploy.yml
   ```

   For the initial development bootstrap, set
   `INFISICAL_DEVELOPMENT_ONLY=true` and omit `INFISICAL_BACKUP_ENV_FILE`.
   Production deployment validation always requires independent backup
   storage and recovery credentials.

7. Verify `/api/status` through the private route, administrator enrollment,
   audit events, DB/Redis health, and that public ports 5432/6379 are closed.
   Record the deployment revision and image digests, never resolved
   configuration.

`make -C packages/infra/infisical config` runs the fail-closed local
configuration checks and Compose's quiet parser. The checks reject placeholder
values, non-HTTPS site URLs, weak/non-hex database passwords, invalid root-key
lengths, insecure file permissions, and unpinned `latest` images without
displaying secret values.

Run the manual operator backup from the repository workstation over the pinned
Tailnet route. It uses AWS temporary credentials locally and sends only
client-side encrypted Restic data to S3:

```bash
INFISICAL_TAILNET_IP=<current-vm-tailnet-ip> \
  packages/infra/infisical/scripts/operator-backup.sh
```

The operator script initializes the repository if needed, streams PostgreSQL
and Redis snapshots over pinned SSH, applies the 30-day/12-week/12-month
retention policy grouped by snapshot tags (so timestamped PostgreSQL dump
filenames share one retention group), checks Restic integrity, and rejects
unexpectedly small snapshots. Ansible still installs the host timer but intentionally leaves it
disabled; verify a dedicated unattended identity and external schedule before
enabling recurring jobs. The one-time restore drill used disposable,
network-disabled containers and tmpfs, and did not modify the live database.

Image upgrades are explicit: review the Infisical and database release notes,
update the pinned tag/digest, pull the exact images, back up the database and
Redis, then apply the new configuration. The deployment playbook does not
silently pull a newer tag on each run.

Do not put `.env`, `.backup.env`, exports, database dumps, Restic passwords,
Infisical root keys, or provider values in GitHub Actions variables shared
across environments, IaC state, command logs, or issue comments. The initial
Infisical encryption/auth keys and backup recovery password must live in
independent operator-controlled recovery escrow; Infisical cannot be the only
place that stores its own recovery material.

## Backups and recovery

Restic encrypts snapshots before upload. `scripts/operator-backup.sh` runs on
the operator workstation, assumes a one-hour S3 role scoped to the
`infisical-dev/` prefix, and streams database and Redis data over pinned SSH
into the pinned Restic container. Temporary AWS credentials and the repository
password exist only in a mode-0600 `/dev/shm` file and are removed on exit. The
password is escrowed in AWS Secrets Manager outside Infisical. The separate
`scripts/backup.sh` and daily systemd timer remain available for a future
host-side setup that supplies a reviewed unattended identity; the timer is
currently disabled and `.backup.env` is absent. The AWS bucket is encrypted,
versioned, private, and TLS-only, but is neither immutable nor independent of
the Hashpass AWS account. Monitor backup age, storage capacity, and failed
snapshots once recurring execution is configured. Run `restic check` regularly
and repeat restore drills after major upgrades.

Recovery material must be available without Infisical or the workload cloud:
the Infisical `ENCRYPTION_KEY`, `AUTH_SECRET`, PostgreSQL/Redis credentials,
Restic password, and restore-only backup access. Keep an independently
encrypted/offline copy with designated recovery custodians. The host's backup
writer credential should not be the only way to restore; use provider
versioning/immutability and a separate read-only recovery identity where
supported.

Restore rehearsal runbook:

The 2026-12-23 UTC rehearsal restored the PostgreSQL custom dump into a
disposable network-disabled PostgreSQL container and loaded the Redis RDB in a
disposable network-disabled Redis container. Both containers used tmpfs-backed
data and were removed after verification. This confirmed database-file
recoverability; it did not validate a full host rebuild, Infisical login,
secret decryption, or recovery from loss of the AWS account.

1. Provision an isolated recovery host and matching reviewed image versions.
   Do not point it at production DNS or production workloads.
2. Use recovery-only backup credentials and the escrowed Restic password to
   inspect snapshots. Select the PostgreSQL and Redis snapshots using their
   `infisical-postgres` and `infisical-redis` tags.
3. Restore into empty volumes on the isolated host. Stream the PostgreSQL dump
   into `pg_restore` for the empty database; stop Redis before restoring its
   snapshot to `/data/dump.rdb`, then restart it. Do not restore into the live
   service as a rehearsal.
4. Start Infisical with the escrowed instance keys. Verify login, secret
   decryption, audit history, service health, and a representative test
   machine identity. Remove the isolated copy after recording timings and
   evidence that contains no secret values.

Set RPO/RTO with the owner before production cutover. A successful backup job
is not proof of recoverability; repeat the restore rehearsal after major
Infisical or PostgreSQL upgrades.

## CIG and AWS coexistence / migration

The owned instance is the only approved target for new HASHPASS integrations.
Shared CIG Infisical is deprecated for new use by owner direction dated
2026-12-27. Existing CIG and AWS Secrets Manager consumers may remain
temporarily operational until each is migrated and verified. This package does
not clone the CIG database or entire CIG instance:
only HASHPASS-owned projects, environments, secret families, identities, and
policies may be migrated. CIG is a shared service.

Cut over incrementally:

1. Establish the owned instance, private/admin access, machine-identity scopes,
   audit trail, independent encrypted backups, and a successful isolated
   restore drill.
2. Inventory consumers and classify each secret with the owner. Do not copy
   every production value simply because an export is available.
3. Migrate one non-critical development secret family to a matching isolated
   project/environment. Create a new least-privilege identity on the owned
   instance and validate the consumer while retaining a rollback path.
4. Observe the development consumer, then migrate production families in a
   separately reviewed order and change window. Keep AWS and CIG sources until
   each consumer passes its verification window.
5. Revoke old machine identities, remove only proven-unused copies, and
   update application bootstrap to the owned endpoint. Never log values or
   place exports in CI artifacts.

The production application reads each stage's Infisical bootstrap through
AWS Secrets Manager. Its runtime requires an explicit
`https://secrets.hashpass.tech` origin; missing origins and any other origin
are rejected. Before deploying the updated client,
create separate read-only Hashpass identities for development and production,
validate their project/environment/path scopes, and replace the corresponding
AWS bootstrap records through an authenticated `hashpass` account session.
Never reuse a CIG client ID or secret against the Hashpass endpoint, and never
print bootstrap values during verification. Read-only verification on
2026-12-27 confirmed both development and production AWS bootstrap records
still use the deprecated CIG origin. Their values were not printed or
changed. The organization-level admin machine identity now authenticates, but
its Secrets Management product membership is empty and the inference project
lookup returns 403. Grant the identity Secrets Management product access,
then provision and validate the stage-scoped identities before either AWS
record is rotated. This repository change does not claim a completed cutover.

## Reusable base OS blueprint

The Infisical host is a service-bearing deployment and is not itself the
generic image baseline. The provider-neutral hardened OS playbooks, the
variable-driven OVH adapter, staged Tailscale/SPA access, and encrypted
operator-bundle generator are available under
[`packages/infra/vm-baseline`](../vm-baseline/README.md). New project VMs
should start there and add an explicit service overlay. This extraction does
not rebuild or change the running Infisical VM.

## References

- [Infisical self-hosted HA reference architecture](https://github.com/Infisical/infisical/blob/main/docs/self-hosting/reference-architectures/on-prem-k8s-ha.mdx)
- [Infisical self-hosted deployment guidance](https://github.com/Infisical/ai-skills/tree/main/skills/infisical-self-host)
- [Infisical v0.167.29 release](https://github.com/Infisical/infisical/releases/tag/v0.167.29)
- [Infisical post-quantum advisory](https://infisical.com/blog/post-quantum-advisories)
