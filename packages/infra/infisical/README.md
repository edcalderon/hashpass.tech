# HASHPASS self-hosted Infisical

This package runs an owned Infisical instance on a dedicated Linux host. The
Compose core is independent of the cloud provider. Provider-specific VM,
network, DNS, and storage provisioning belong in separate adapters; the host
must exist before this package is applied.

## Current status

This is a deployment package, not a live deployment. The OVH Public Cloud
project exists; the project-scoped Terraform credential is awaiting one-time
OVH browser approval. No VM or production credentials have been provisioned.
The default host port is bound to loopback, so an operator must choose an
approved VPN or TLS edge before remote workloads can connect. CIG Infisical and
the current AWS Secrets Manager bootstrap remain in service during migration.

The supported OVH Public Cloud adapter is in [`ovh/`](ovh/README.md). It creates
one operator-SSH-restricted host and stores local Terraform state under the
ignored, root-only `config/keys/` directory. It does not create a public
Infisical endpoint or move any secrets.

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
- Persistent volumes are provider-neutral Docker volumes. Protect the host
  disk with provider encryption and keep backups on a different provider or
  independent storage account.

## Bootstrap

Requirements: a Linux host with Docker Engine and the Compose v2 plugin, plus an
operator-controlled private path for the final `.env` files. The Ansible
playbook deploys the files and runtime; it deliberately does not create cloud
resources, install Docker, or change host firewalls. Complete the selected
provider's SSH, host firewall, disk encryption, VPN/TLS edge, DNS, and
monitoring baseline before deployment.

1. Copy `.env.example` to `.env` and `.backup.env.example` to `.backup.env` on
   the operator workstation. Set both files to mode `0600`.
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
   group named `infisical` and set the two local paths without printing their
   contents:

   ```bash
   export INFISICAL_ENV_FILE=/secure/path/infisical.env
   export INFISICAL_BACKUP_ENV_FILE=/secure/path/infisical.backup.env
   ansible-playbook -i /secure/path/hosts.ini ansible/deploy.yml
   ```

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

The timer is installed but intentionally left disabled by Ansible until the
operator initializes and verifies the backup repository. Check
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

Restic encrypts snapshots before upload. The backup password and backup
provider credentials are in the root-only `.backup.env`, separate from
Infisical's `.env`. `scripts/backup.sh` creates tagged PostgreSQL and Redis
snapshots, streams the database dump without writing a plaintext dump to the
host filesystem, and applies a 30-day/12-week/12-month retention policy.
The package includes a daily systemd timer, installed but not enabled until the
operator initializes the repository and verifies a manual snapshot. Monitor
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
