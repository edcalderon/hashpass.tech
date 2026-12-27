# HASHPASS secrets management

**Status:** Accepted direction; implementation and migration are in progress.
Tracked under [issue #644](https://github.com/hashpass-tech/hashpass.tech/issues/644).

See the [self-hosted secrets and status platform architecture](self-hosted-secrets-and-status-platform.md)
for the shared VM baseline, current service boundaries, operator-access model,
and security gates across Infisical and the separate monitoring VM.

## Current deployment — 2026-12-23 UTC

The former OVH VM was deleted after SSH access was lost. A clean Debian 12
`d2-4` replacement was provisioned and its SSH fingerprint was verified from
the OVH serial console before login. Key-only SSH and non-interactive sudo
work; root login, password login, and keyboard-interactive authentication are
disabled. Local SSH forwarding is restricted to `127.0.0.1:8080`.

The existing 10 GB OVH-managed LUKS data volume was preserved, inspected
read-only, then mounted by UUID at `/srv/hashpass-infisical`. Docker Engine
29.10.2 and Compose 5.8.1 are installed with Docker/containerd roots on that
volume. The Compose stack was recreated from the pinned package using the
preserved named volumes. PostgreSQL and Redis are healthy, and the Infisical
loopback `/api/status` endpoint returns HTTP 200. Caddy's local TLS handshake
uses a valid certificate; loopback requests receive 403 from the configured
source allowlist. Route 53 points `secrets.hashpass.tech` to `51.79.94.184`
with a 60-second TTL; both 1.1.1.1 and 8.8.8.8 resolve the replacement. HTTPS
is still limited to the configured operator `/32` at OVH and Caddy.

The security group permits TCP/22 from any IPv4 for SPA recovery under the
owner's explicit approval; the host accepts key-only SSH and its nftables gate
drops new public connections without a 120-second SPA grant. TCP/443 remains
restricted to the configured operator `/32`. Tailscale is online, and fresh
SSH over the tailnet succeeds. fwknop is installed with root-only SPA
configuration; its UDP/62201 provider rule is applied. End-to-end tests
confirmed public SSH blocks without SPA, opens after an authenticated packet,
and blocks again after the grant expires. The reviewed tailnet policy is
applied and the VM has `tag:infisical`; fresh SSH and Infisical health checks
passed after tagging. The policy preserves access to the same-owner untagged
`ed-System` node, which was offline during the latest inventory. This policy
applies to Tailscale traffic only and does not modify OVH firewall rules or
reach OVH VMs that are not enrolled in the tailnet. The policy's self-device
grant permits a member to access devices owned by that same user on all ports;
recheck that scope if the tailnet adds other users or shared devices. No
production or customer secrets have been migrated; keep them out until the
remaining storage, administrator-access, backup, and restore gates pass.

## Security status and remaining gates — 2026-12-23 UTC

The host audit found AppArmor, unattended security updates, synchronized time,
and persistent journald active. Docker, containerd, Tailscale, fwknop, and the
host SSH gate are active. The LUKS data volume is mounted by UUID and contains
the runtime and application data. The guest-visible boot disk has no verified
at-rest encryption; OVH-side boot-disk encryption has not been confirmed. A
controlled reboot on 2026-12-23 UTC verified the data mount, application
startup, loopback health, audit rules, and pinned Tailnet SSH recovery.

| Area | Verified now | Missing before production use |
| --- | --- | --- |
| Network and administration | Tailscale policy/tag, pinned operator SSH over tailnet, key-only SSH, and controlled reboot/service recovery passed; node-key expiry enabled with about 179 days remaining on 2026-12-22 | Renew/re-enroll before node-key expiry; verify the rotated SPA path from an authorized source; authorized external HTTPS/TLS check; private CI route to HTTPS |
| Infisical access | Service health endpoint returns 200; deployment configuration disables Google and GitHub OAuth | Recheck the live login page, closed signup, administrator MFA/recovery, and access policy on the replacement |
| Audit and host monitoring | `auditd` active/enabled after reboot; focused identity, SSH, SPA, firewall, systemd, runtime, backup-config and audit-policy rules loaded; bounded local rotation | Central log forwarding and alerts; verify licensed Infisical authentication, policy-change, and secret-read events |
| Data recovery | Encrypted 10 GB data volume; private versioned S3 bucket; one-hour prefix-scoped IAM role; encrypted PostgreSQL and Redis snapshots; `restic check` passed; both restored in isolated tmpfs containers | Boot-disk protection unverified; recurring timer/scheduler disabled; same AWS account, no immutable or provider-independent copy; full host/app restore and offline password escrow |
| SSH recovery keys | Rotated fwknop pair matches AWS `AWSCURRENT`, the mode-0600 local file, and active server config; AWS-managed KMS encryption | AWS IAM reader scope and repeatable rotation procedure; public SSH did not complete after rotation |
| Container boundary | Caddy and backup container use read-only roots, drop capabilities, and `no-new-privileges` in Compose | Infisical/PostgreSQL/Redis have only `no-new-privileges`; review runtime users, capabilities, and read-only filesystem support |
| DNS and availability | A/CAA records resolve; TLS handshake validates locally | DNSSEC/registrar DS absent; no failover or independent region recovery on this single shared-capacity VM |

HTTPS is source-limited at OVH and Caddy to the configured operator IPv4
`/32`; this is a public route with a source allowlist, not a tailnet-only
service. The Tailscale policy denies ports 80 and 443, so use the loopback
management path through SSH. The current workspace is outside the HTTPS
allowlist and cannot verify the public route. Do not infer a certificate error
from that denied request. Infisical's current documentation says self-hosted
audit logs require a license; verify entitlement before treating their events
as available. For this existing instance, verify **Admin Console →
Authentication → Allow user signups** is **Disabled**. Initialized instances
keep their current signup setting after upgrades. Verify MFA and recovery for
each human administrator. In Audit Logs settings, `management` and
`data-access` events are always on, `authentication` is on by default, and
`authorization` denial events are off by default and require the new privilege
system. Confirm license entitlement and live event settings in the admin UI.
See [Infisical signup behavior](https://upgrade.infisical.com/) and [audit log
requirements and event classes](https://infisical.com/docs/documentation/platform/audit-logs).

Before using noncritical Agent MVP secrets, verify administrator MFA and
recovery, closed public signup, the authorized UI path, usable audit events,
and a disposable read-only machine identity scoped to one development path.
For GitHub Actions, use a separate OIDC machine identity per workflow and
environment, restrict its repository/workflow/environment claims, and grant
only the required path. Infisical's [GitHub Actions OIDC guidance](https://infisical.com/blog/github-actions-secrets)
describes this short-lived authentication pattern. The current Tailscale
policy's explicit human-to-`tag:infisical` grant allows TCP/22 only (the
separate self-device rule still applies), and public HTTPS accepts only the
configured operator `/32`; CI cannot currently reach the Infisical API. The
repository policy file contains a separate CI-tag TCP/443 grant as a draft;
the live policy does not include it. Before wiring GitHub-hosted Actions, an
owner must create a Tailscale federated OIDC
identity with `auth_keys` scope and a separate ephemeral `tag:infisical-ci`,
then permit that tag to reach only `tag:infisical` on TCP/443. Keep human SSH
at TCP/22. The private route also needs Caddy to accept tailnet source
addresses and the runner to resolve `secrets.hashpass.tech` to the VM's
Tailnet address without changing the public `/32` allowlist. Authenticate the
workflow with `tailscale/github-action@v4`, `id-token: write`, and the
federated client ID/audience; use a separate Infisical machine identity with
GitHub OIDC claims limited to this repository, workflow/environment, and one
development path. Tailscale's [GitHub Action guidance](https://tailscale.com/docs/integrations/github/github-action?tab=federated+oidc+identity)
documents ephemeral runners and OIDC federation. Keep workload bootstrap
material outside Infisical. Tailscale federation authorizes network access;
the Infisical machine identity authorizes secret reads. Both checks are
required. Continue using synthetic fixtures until these access and audit
checks are evidenced.

Before any production or critical secret, also verify boot-disk protection,
add an immutable backup under a separately controlled provider/account, enable
and monitor recurring backups, complete a full host/application restore,
configure host/application alerts, and verify the public TLS path from an
authorized external client. The data restore and reboot have passed, but the
current host has no HA or
automatic failover; agree an RPO/RTO and a provider-independent rebuild and
restore procedure before treating this VM as a production secrets service.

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

The replacement OVH host is provisioned in Canada (`BHS5`) on the `d2-4` Discovery
flavor (2 vCPU, 4 GB RAM, 50 GB boot disk). The owner approved this as the
initial size. OVH positions Discovery instances for test, development, and
sandbox use, so this choice accepts shared-capacity and single-node
availability risk. The restored Infisical stack is development-only. A 10 GB
OVH-managed LUKS data volume retains its runtime environment and Docker,
containerd, PostgreSQL, and Redis data. One encrypted Restic bucket and a
prefix-scoped, one-hour AWS role now support operator-run backups; one
PostgreSQL and Redis snapshot set has been restored in isolated tmpfs
containers. The bucket and password secret are in the same AWS account, and
there is no recurring schedule. The boot disk has no verified at-rest
encryption, so production values remain gated until boot storage protection,
reviewed administrator and workload access paths, MFA and signup restrictions,
provider-independent immutable backups, recurring backup monitoring, and a
full host/application restore are verified.
The last recorded baseline estimate was about CA$22.10/month before VAT and
backup storage (compute, public IPv4, and encrypted block storage); verify
current pricing with the [OVH Canada price list](https://www.ovhcloud.com/en-ca/public-cloud/prices/).

The selected hostname is `secrets.hashpass.tech`, using the existing Route 53
public hosted zone. The initial 2026-12-18 inventory found 15 zones and no
existing `secrets.*`/`vault.*` records or CAA policies; DNSSEC signing was
disabled across the zones. The Infisical A and CAA records remain published;
the A record now points to `51.79.94.184` and CAA allows Let's Encrypt while
denying wildcard certificates. The replacement's Caddy serves the preserved certificate;
OVH and Caddy restrict HTTPS to the configured source. Infisical remains on
host loopback and PostgreSQL/Redis have no host-published ports. Docker-published
edge ports are controlled by the OVH security group because published ports can
bypass UFW. DNSSEC signing and registrar DS publication remain follow-up work;
neither DNSSEC nor CAA replaces private routing or application authorization.
Administrator MFA, signup restrictions, licensed Infisical audit events, and
scoped identities have not been reverified after replacement. Data snapshots
and an isolated database/Redis restore passed, but recurring and
provider-independent recovery remain open. Do not use real agent or production
values until the access and audit gates have been reverified.

**Owner direction (2026-12-27):** the shared CIG Infisical service is deprecated
for HASHPASS workloads. Do not add new integrations or secrets there. Existing
deployed consumers must be migrated with a Hashpass project, path-scoped
read-only machine identity, secret set, and approved network route before
deployment. The mobile runtime requires the explicit origin
`https://secrets.hashpass.tech` in local configuration and AWS bootstrap
records; missing origins and any other origin are rejected. Update the `dev`
and `prod` bootstrap records separately with their matching Hashpass
credentials before deploying the code change.
Do not redirect an old CIG client ID/secret to the Hashpass hostname: create
new identities on the owned instance, validate each stage's scope, then
rotate the corresponding AWS bootstrap. A read-only verification on
2026-12-27 confirmed that both development and production bootstrap records
exist in the validated Hashpass AWS account and still name the deprecated CIG
origin. Their values were inspected only in memory and were not printed or
changed. The previous local Infisical user token has an invalid instance
signature. A separate organization-level Universal Auth machine identity now
authenticates successfully with the `admin` organization role, but has no
Secrets Management product membership; the inference project read still
returns 403. Add that identity to the Secrets Management product before
creating the replacement stage identities. No AWS bootstrap was rotated and
no production cutover is claimed.

Production values must not be copied to the owned instance until it has
verified administrator and workload access controls, least-privilege
identities, an approved consumer network path, independently encrypted
backups, and a successful isolated restore rehearsal. There is no automatic
cutover and no deletion of existing values as part of provisioning.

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
  coordination state and must be backed up. The initial encrypted off-host
  AWS snapshots restored into isolated tmpfs containers. Put the next recovery
  copy in a separately controlled provider/account and keep a recovery-only
  reader that can restore without the normal backup writer.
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
