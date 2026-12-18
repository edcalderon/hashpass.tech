# HASHPASS secrets management

**Status:** Accepted direction; implementation and migration are in progress.
Tracked under [issue #644](https://github.com/hashpass-tech/hashpass.tech/issues/644).

## Decision

HASHPASS will operate a dedicated, self-hosted Infisical instance as the
long-term source of truth for application, agent, and infrastructure secrets.
The instance will be separate from the shared CIG Infisical service and
deployable on a provider-neutral Linux host. The portable Compose/Ansible
package lives in `packages/infra/infisical`; compute, network, DNS, storage,
and VPN/TLS edge are separate provider adapters.

AWS Secrets Manager and CIG Infisical remain in use during a staged migration.
They are compatibility sources until each consumer has been moved, validated,
and observed. Production values must not be copied to the owned instance until
it has private/admin access controls, least-privilege identities, independently
encrypted backups, and a successful isolated restore rehearsal. There is no
automatic cutover and no deletion of existing values as part of provisioning.

This supersedes the 2026-08 hybrid note that designated a permanent AWS-only
critical tier. Existing critical production values remain in their current
approved source during coexistence; the target is eventual migration after a
separately reviewed classification and cutover. This decision does not itself
authorize moving, rotating, or deleting any production credential.

## Trust and recovery boundaries

- Infisical must not be the only storage location for its own `ENCRYPTION_KEY`,
  `AUTH_SECRET`, backup password, or admin recovery material. Keep independent
  offline/operator recovery escrow.
- The database is the main durable state; Redis also contains queues and
  coordination state and must be backed up. Use encrypted off-host backups on
  a separate provider/account and rehearse restores into isolation.
- Give each workload a separate machine identity limited to the required
  project, environment, and path. Keep development and production isolated.
- Keep the management UI private. Expose service APIs only through a reviewed
  private/authenticated network path; the portable package binds to loopback
  by default.
- Do not put secret values in Git, IaC state, issue/PR content, CI artifacts,
  screenshots, or deployment logs. Track names/locations and validation
  evidence without values.

## Migration sequence

1. Deploy and harden the owned instance on an isolated host.
2. Verify audit access, TLS/private routing, dependency health, encrypted
   backups, and a full restore with the independent recovery material.
3. Inventory current CIG, AWS Secrets Manager, CI, application, and host
   consumers without reading secret values into reports. Classify ownership,
   sensitivity, and required availability with the owner.
4. Move one non-critical development family. Verify its consumer and rollback.
5. Migrate remaining development and production families in reviewed batches,
   preserving AWS/CIG sources until each consumer and recovery path is proven.
6. Revoke replaced identities, remove stale copies after an observation
   window, then update bootstrap integrations and documentation.

Agent Core issue #642 and draft PR #643 depend on this foundation before
external secret injection or production credentials are configured. They can
continue with synthetic fixtures and secret-free local configuration.
