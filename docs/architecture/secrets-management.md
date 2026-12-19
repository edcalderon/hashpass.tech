# HASHPASS secrets management

**Status:** Accepted direction; implementation and migration are in progress.
Tracked under [issue #644](https://github.com/hashpass-tech/hashpass.tech/issues/644).

## Current deployment — 2026-12-19

The owned Infisical development stack is running on the OVH `d2-4` host behind
the allowlisted HTTPS edge. The application, database, and cache remain
development-only. Tailscale is installed on the workstation and VM; the VM's
interactive sign-in is pending tailnet policy review, so the existing
restricted SSH path remains enabled. No production or customer secrets have
been migrated.

Outbound SMTP is configured using the approved no-reply mailbox. The mail host
was verified against the sender domain's MX records, its STARTTLS certificate
validated, and SMTP authentication succeeded. No test message was sent. Its
credential is a bootstrap secret stored separately from Infisical in a
root-owned mode `0600` runtime file on the encrypted OVH data volume. It is not
committed or placed in Infisical: the secrets service must not depend on itself
to retrieve a credential needed for startup and recovery.

## Decision

HASHPASS will operate a dedicated, self-hosted Infisical instance as the
long-term source of truth for application, agent, and infrastructure secrets.
The instance will be separate from the shared CIG Infisical service and
deployable on a provider-neutral Linux host. The portable Compose/Ansible
package lives in `packages/infra/infisical`; compute, network, DNS, storage,
and VPN/TLS edge are separate provider adapters.

The initial OVH host is provisioned in Canada (`BHS5`) on the `d2-4` Discovery
flavor (2 vCPU, 4 GB RAM, 50 GB boot disk). The owner approved this as the
initial size. OVH positions Discovery instances for test, development, and
sandbox use, so this choice accepts shared-capacity and single-node
availability risk. The development-only Infisical stack is running. A 10 GB
OVH-managed LUKS data volume stores its runtime environment and Docker,
containerd, PostgreSQL, and Redis data. The boot disk has no verified at-rest
encryption, so production values remain gated until that storage boundary is
resolved, private HTTPS access, MFA and signup restrictions, independent
encrypted backups, and an isolated restore rehearsal are verified. The listed
baseline is about CA$22.10/month before VAT and backup storage (compute, public
IPv4, and encrypted block storage); see the [OVH Canada price list](https://www.ovhcloud.com/en-ca/public-cloud/prices/).

The selected hostname is `secrets.hashpass.tech`, using the existing Route 53
public hosted zone. The initial 2026-12-18 inventory found 15 zones and no
existing `secrets.*`/`vault.*` records or CAA policies; DNSSEC signing was
disabled across the zones. The Infisical A and CAA records are now published,
and a pinned Caddy edge serves verified HTTPS with TLS 1.3 from the approved
operator `/32`. OVH and UFW restrict port 443 to that source. Infisical remains
bound to host loopback and PostgreSQL/Redis have no host-published ports. The
hostname does not provide privacy by itself. DNSSEC signing and registrar DS
publication remain follow-up work; neither DNSSEC nor CAA replaces private
routing or application authorization. The instance remains development-only:
public signup is disabled, but its existing super-admin has not enabled MFA;
there are no recorded audit events, and scoped identities and backup/restore
checks remain unfinished. No real agent or production values belong there yet.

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
- Keep SMTP bootstrap credentials outside Infisical and on encrypted storage
  with root-only mode `0600`. Require STARTTLS and certificate validation; use
  a sender authorized for its SMTP account. Never weaken TLS checks to work
  around a provider or certificate error.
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
external secret injection or production credentials are configured. Once the
approved endpoint, administrator MFA, closed signup, audit events, and a
read-only machine identity scoped to one development path are verified, the
Agent MVP may use Infisical for disposable, revocable development values only.
Keep every machine-identity bootstrap credential outside Infisical. Until
those access controls exist, Agent Core continues with synthetic fixtures and
secret-free local configuration. Do not store production or customer-access
credentials, signing keys, payments credentials, AWS/OVH control-plane keys,
Infisical recovery material, or backup credentials in the current instance.

“100% audited” is treated as a go-live gate: documented network/access
controls, independent encrypted backups, a successful isolated restore, and
an independent security review must be recorded before any critical secret is
considered. This wording does not claim zero risk or formal certification.
