# HASHPASS self-hosted Infisical

This package runs an owned Infisical instance on an isolated Linux VM. The
Compose core is independent of the cloud provider. Provider-specific VM,
network, DNS, and storage provisioning belong in separate adapters; the host
must exist before this package is applied.

## Current status

The owner approved the OVH `d2-4` as the initial size. The Debian 12 host is
provisioned and hardened, and the development-only Infisical, PostgreSQL, and
Redis stack is running. OVH classifies Discovery instances for test,
development, and sandbox use; this single-node choice accepts shared-capacity
and availability risk. The OVH security group now permits SSH from the
operator workstation's `/32`, HTTP for ACME, and HTTPS from that same `/32`.
The Route 53 A and CAA records and Caddy HTTPS edge are active. From the
approved operator `/32`, `https://secrets.hashpass.tech/api/status` returned
HTTP 200 with a verified certificate and TLS 1.3; HTTP redirects to HTTPS.
The host UFW and OVH security group both restrict TCP/443 to that `/32`, while
TCP/80 is open for ACME and redirects. Infisical remains bound to
`127.0.0.1:8080`; PostgreSQL and Redis have no host-published ports. Caddy's
validated configuration enables `x25519mlkem768` with `x25519` fallback. The
available OpenSSL 3.0 client cannot independently verify hybrid negotiation.
CIG Infisical and the AWS development bootstrap remain in service during
migration. This verifies the endpoint, not readiness for agent secrets.

A private Tailscale management path is documented in
[`tailscale/`](tailscale/README.md). Tailscale is installed on the workstation
and VM. The workstation node is online, but its intended tailnet identity and
policy have not been confirmed. The VM is waiting for sign-in. Keep the current
SSH `/32` rule until restricted tailnet access, post-reboot connectivity, and
OVH console recovery all work. Tailscale provides administration connectivity;
it does not replace encrypted off-host backups.

Outbound SMTP is configured on the owned Infisical instance using the approved
no-reply mailbox. DNS identifies the configured mail host as an MX target for
the sender domain, STARTTLS certificate validation and SMTP authentication
both pass, and the API returned HTTP 200 after the service was recreated. No
message was sent. The password is held separately in `.smtp.env` as a
root-owned mode `0600` file on the encrypted volume; it is not committed or
stored inside Infisical.

The `hashpass.tech` public hosted zone is in Route 53. The A record for
`secrets.hashpass.tech` points to the OVH VM, and its CAA policy allows
Let's Encrypt while denying wildcard certificates. Route 53 DNSSEC signing
remains disabled; the zone has no public DS/DNSKEY record. The hostname matches
the existing first-party domain, but the name itself provides no access
control. DNSSEC is a follow-up protection, not a substitute for HTTPS, network
restriction, MFA, or Infisical authorization.

A 10 GB OVH Block Storage volume is attached with OVH-managed LUKS encryption
enabled. The runtime environment, Docker data root, containerd data root, and
database volumes are on this volume at `/srv/hashpass-infisical`. Docker and
containerd require that mount before starting, so a missing disk does not
silently create plaintext service state on the boot disk. The 50 GB boot disk
has no verified at-rest encryption; the data-volume encryption does not cover
the operating system or its SSH host keys.

Do not load production secret values until boot-disk encryption is resolved,
private TLS access, MFA and signup restrictions, independent encrypted
backups, and an isolated restore rehearsal have passed. See the
[production security baseline](../../../docs/architecture/infisical-production-hardening.md).

The supported OVH Public Cloud adapter is in [`ovh/`](ovh/README.md). It manages
the `d2-4` host in `BHS5`, an operator SSH key, a LUKS-encrypted data volume,
and a security group. The live group allows SSH from the operator `/32`, TCP/80
for ACME, and TCP/443 from that same `/32`. The Caddy edge, matching UFW rules,
and Route 53 A/CAA records were applied on 2026-12-18. Infisical is reachable
only through the allowlisted HTTPS edge and still listens on loopback.
Terraform state is stored under the ignored, mode-`0600` `config/keys/`
directory. No production secrets were moved.

The initial development runtime and recovery keys are generated and stored in
AWS Secrets Manager at `hashpass/infisical/dev/server-bootstrap`, encrypted
with the AWS-managed Secrets Manager KMS key. The secret contains only
development bootstrap material and must not be reused by production workloads.
The deployment rendered this bootstrap to tmpfs and installed the runtime file
on the encrypted volume with mode `0600`; values were not printed.

The backup timer unit is not installed on the host yet. There is no configured
backup destination, completed snapshot, or restore rehearsal. One super-admin
account exists and public signup is disabled, but the account's MFA is off and
there are no audit settings or recorded audit events. No path-scoped workload
identity has been verified. Until these controls are completed, use synthetic
fixtures only; do not add agent connector credentials.

## Hostname and access policy

Use `https://secrets.hashpass.tech` for the owned service. The Route 53 name
and HTTPS edge are active. Public DNS does not make the service open: OVH,
UFW, and Caddy restrict HTTPS to one operator IPv4 `/32`. Use a VPN before
allowing access from changing or multiple networks. Infisical stays on host
loopback; PostgreSQL and Redis have no host-published ports. Keep Infisical
login, MFA, and machine-identity authorization as separate controls.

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
  restic -->|encrypted snapshots| store[(Independent S3-compatible backup storage)]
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

Requirements: Debian 12, Docker Engine and Compose v2.24.0 or later, a
private operator path for runtime configuration, and a completed host-hardening
baseline. Prepare the host and encrypted data storage outside this package
before running Ansible. The required layout is:

- `/srv/hashpass-infisical` is the mounted encrypted data volume.
- Docker stores writable container data under
  `/srv/hashpass-infisical/docker`.
- Containerd stores writable snapshots under
  `/srv/hashpass-infisical/containerd`.

The deployment playbook verifies these prerequisites. It does not partition,
format, or migrate disks. Apply and verify boot-volume encryption, the approved
host-hardening baseline, VPN/TLS edge, DNS, monitoring, and backup storage as
separately reviewed operations.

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

The selected host is `secrets.hashpass.tech`; its A and CAA records are live,
and the API remains loopback-only behind the pinned Caddy edge. Caddy proxies
over the private Compose network, requires TLS 1.3 with `x25519mlkem768`, pins
Let's Encrypt as its issuer, and allows the approved operator IPv4 `/32`. The
OVH security group and UFW apply the same source restriction to TCP/443. TCP/80
is open for ACME HTTP-01 and HTTPS redirects only; PostgreSQL and Redis remain
unexposed.

DNS is managed separately in [`dns/route53/`](dns/route53/README.md). That
adapter manages only the `secrets.hashpass.tech` A record and a CAA policy for
Let's Encrypt. Its runner refuses to continue unless AWS profile `hashpass`
matches the private expected account ID. Route 53 DNSSEC signing is currently
disabled, and the domain is not listed under Route 53 Domains; confirm the
registrar before setting the DS record. Do not treat DNSSEC or CAA as a
replacement for the network allowlist or Infisical authentication.

Deployment status and remaining setup:

1. The existing operator `/32` was confirmed against the OVH security group.
   SSH remains open on that `/32`; HTTP is reserved for ACME/redirect, and
   HTTPS is allowlisted at OVH, UFW, and Caddy.
2. Route 53 A/CAA records are published and resolve to the OVH host. The
   expected AWS account was checked privately against the `hashpass` profile.
3. The development bootstrap was rendered to tmpfs and deployed with
   `SITE_URL=https://secrets.hashpass.tech`; no values were printed.
4. The Caddy edge is active. TLS 1.3, certificate validation, HTTP redirect,
   Infisical API health, loopback binding, and unexposed database/cache ports
   were verified from the approved source. The configured hybrid group is
   active in Caddy's validated config; the local OpenSSL 3.0 client cannot
   independently verify hybrid negotiation. DNSSEC and an outside-source
   negative test remain follow-up checks.
5. A super-admin account exists and public signup is disabled. Before testing
   secret CRUD, enable MFA for that account, configure and verify audit events,
   then create a development-only project and narrowly scoped test identity.
   Use only a disposable sentinel value.

The hostname is publicly resolvable and the port-80 ACME challenge is public;
the service UI/API is reachable only from the allowed HTTPS source range and
still requires Infisical authentication. If access must work from changing or
multiple networks, establish a VPN before widening the allowlist.

For this planned private management path, use the `edcalderon` GitHub identity
with a reviewed, least-privilege Tailscale policy. Keep Infisical loopback-
bound and access it through an SSH local forward. Do not remove public SSH
until the procedure in [`tailscale/`](tailscale/README.md) passes from a
separate client and after a reboot.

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
   without backups and may contain only disposable development data. Create
   `.backup.env` after the OVH backup bucket and its least-privilege S3
   credentials are ready.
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
5. Configure `.backup.env` with an independent S3-compatible repository and a
   dedicated backup identity. Keep backup access separate from compute
   credentials. Review object versioning/immutability and recovery-only access
   before creating the Restic repository.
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

After deployment, initialize the backup repository once and take a manual
snapshot before enabling the timer. Run these commands on the host; keep all
output private because Restic may include repository metadata:

```bash
cd /opt/hashpass/infisical
docker compose --env-file .env --profile backup run --rm backup init
./scripts/backup.sh
sudo systemctl enable --now hashpass-infisical-backup.timer
```

Ansible installs the timer unit but intentionally leaves it disabled until the
operator initializes and verifies the backup repository. The unit is not
installed on the current host yet. After Ansible deployment, check
`systemctl list-timers hashpass-infisical-backup.timer` and the latest service
exit status in monitoring.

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

Restic encrypts snapshots before upload. The backup script resolves the
runtime .env and .backup.env links to their targets, requires separate
root-owned mode-0600 regular files directly under the mounted runtime
directory, and checks that directory is on the data-volume mount. It also
validates the approved HTTPS edge and matching operator IPv4 /32 before
creating snapshots. The systemd unit requires the data-volume mount. The
backup password and provider credentials are in the root-only `.backup.env`, separate from
Infisical's `.env`. `scripts/backup.sh` creates tagged PostgreSQL and Redis
snapshots, streams the database dump without writing a plaintext dump to the
host filesystem, and applies a 30-day/12-week/12-month retention policy.
The package includes a daily systemd timer. The current host has not received
the backup Ansible deployment, so the unit is not installed and no backup
repository is initialized. After deploying the backup environment, initialize
the repository and verify a manual snapshot before enabling the timer. Monitor
every non-zero service exit, backup age, storage capacity, and failed
snapshots. Run `restic check` regularly.

Recovery material must be available without Infisical or the workload cloud:
the Infisical `ENCRYPTION_KEY`, `AUTH_SECRET`, PostgreSQL/Redis credentials,
Restic password, and restore-only backup access. Keep an independently
encrypted/offline copy with designated recovery custodians. The host's backup
writer credential should not be the only way to restore; use provider
versioning/immutability and a separate read-only recovery identity where
supported.

Restore rehearsal runbook:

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

The owned instance is the long-term target. Existing CIG Infisical and AWS
Secrets Manager consumers remain operational until each is migrated and
verified. This package does not clone the CIG database or entire CIG instance:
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

The production application currently reads its Infisical bootstrap through
AWS Secrets Manager and uses the CIG endpoint. Changing that runtime path is a
separate cutover after the owned endpoint is reachable through an approved
private/authenticated route; this package does not change that application
behavior.

## References

- [Infisical self-hosted HA reference architecture](https://github.com/Infisical/infisical/blob/main/docs/self-hosting/reference-architectures/on-prem-k8s-ha.mdx)
- [Infisical self-hosted deployment guidance](https://github.com/Infisical/ai-skills/tree/main/skills/infisical-self-host)
- [Infisical v0.167.29 release](https://github.com/Infisical/infisical/releases/tag/v0.167.29)
- [Infisical post-quantum advisory](https://infisical.com/blog/post-quantum-advisories)
