# HASHPASS self-hosted infrastructure architecture

**Status:** Current architecture and security baseline, updated 2026-12-23.
This page records the deployed Infisical and monitoring services, the reusable
VM direction, and the controls that remain open. It is not a production
security certification. Delivery is tracked in [Infisical #644](https://github.com/hashpass-tech/hashpass.tech/issues/644),
[Infisical security #662](https://github.com/hashpass-tech/hashpass.tech/issues/662),
[VM baseline #663](https://github.com/hashpass-tech/hashpass.tech/issues/663),
and [status monitoring #664](https://github.com/hashpass-tech/hashpass.tech/issues/664).

## Architecture

```mermaid
flowchart TB
  clients[Public browsers and mobile clients] -->|HTTPS| status[Caddy edge]
  status --> gatus[Gatus public availability page]
  gatus -->|public HTTP checks| services[Approved public HASHPASS surfaces]
  operator[Named operator] -->|host-key-pinned SSH| statusvm[Status VM]
  statusvm -->|loopback only| zabbix[Zabbix UI and API]
  operator -->|SSH tunnel to loopback| infisicalvm[Infisical VM]
  infisicalvm -->|loopback only| infisical[Self-hosted Infisical]
  infisical --> pg[(PostgreSQL)]
  infisical --> redis[(Redis)]
  infisicalvm -->|operator initiated encrypted backup| aws[(AWS Secrets Manager and S3)]
  workload[Future approved workload] -.->|OIDC and private HTTPS; not configured| infisical
```

The services are separate single-VM deployments in OVH Public Cloud. The
separation limits application and data coupling; it does not create high
availability or a shared failover path.

### Infisical development service

- Placement: Debian 12 `d2-4`, OVH BHS5.
- Public entry: `https://secrets.hashpass.tech`, source restricted by OVH and
  Caddy.
- Administration: pinned SSH and a loopback tunnel. Tailscale is an additional
  operator route.

### Status and monitoring

- Placement: Debian 12 `d2-8`, OVH SBG5.
- Public entry: `https://status.hashpass.tech` serves Gatus only.
- Administration: Zabbix is bound to loopback and reached through a pinned
  SSH tunnel.

Both sizes use OVH Discovery/shared capacity. Infisical has a separate 10 GB
LUKS data volume; the status host has a 50 GiB LUKS data volume for Docker and
containerd. At-rest encryption of both boot disks is unverified. Neither VM
has automatic failover.

Gatus checks nine approved public surfaces: production and development sites
and APIs, Club, Companion preview, Lukas landing, Plane, and the MCP gateway.
BSL has been removed from the monitored list. These checks measure public
availability; they do not read secrets or establish the health of private
Infisical, Zabbix, database, or host controls. Zabbix is the private
infrastructure-monitoring UI, but host enrollment, notifications, and alert
delivery are still pending.

## Secret lifecycle and trust boundaries

- The owned Infisical service is the intended home for newly created,
  noncritical development secrets after its human access, audit, and workload
  identity gates pass. Keep values disposable, revocable, and isolated by
  project, environment, workload, and path.
- The shared CIG Infisical service is deprecated for new HASHPASS integrations
  by owner direction dated 2026-12-27. Existing consumers remain a temporary
  compatibility path until their Hashpass project, scoped identity, secrets,
  and network route are migrated and verified. No automatic cutover is
  configured. Do not move production or customer secrets, signing keys, payment credentials,
  control-plane credentials, or Infisical recovery material to the current
  instance.
- Bootstrap material needed to start or recover Infisical stays outside
  Infisical. The existing development bootstrap and current recovery copies
  must not be reused as production material.
- GitHub Actions has no approved private route to the Infisical API yet.
  Future CI access needs both a short-lived network identity (Tailscale OIDC
  and a dedicated ephemeral tag) and a separate Infisical OIDC machine
  identity scoped to one repository/workflow/environment and the minimum
  development path. The repository's CI tag grant is a proposal, not a live
  permission. Do not widen human SSH or the public HTTPS allowlist for CI.
- Keep secret values, private keys, SPA keys, tokens, account IDs, and
  allowlist addresses out of Git, IaC state, chat, issue/PR text, CI logs,
  screenshots, and generated docs. Use a local secret store or protected
  operator runtime files with owner-only access; review command and tool
  output before sharing it.

## VM baseline and operator access

`packages/infra/vm-baseline` is the intended reusable, service-free Debian 12
blueprint. Terraform provisions the VM and provider edge; Ansible applies the
portable host policy; a service overlay separately declares data storage,
runtime, application ports, secrets, backups, and health checks. The baseline
is not a golden image and has not yet been applied to the existing Infisical
host. The current status VM also predates the new automated serial-console
host-key marker, so automatic first-contact pinning is not yet proven there.
Validate the blueprint on a disposable VM before adopting it for either
existing service.

For new hosts, the intended access sequence is:

1. Create a unique operator SSH key locally and install only its public key.
   Pin the host key using authenticated OVH serial-console output; fail
   closed if the fingerprint is missing or ambiguous. Do not accept a network
   scan candidate or disable `StrictHostKeyChecking`.
2. Keep SSH key-only, disable root/password login, and retain an authenticated
   session while setting up recovery. Restrict SSH at provider and host
   firewall layers.
3. Set up fwknop Single Packet Authorization with unique AES and HMAC keys
   and a source-specific, short-lived nftables SSH grant. This is packet
   authentication rather than a static sequence of open ports. Keep the
   provider's SSH and SPA ingress only while the gate is needed and tested.
4. Verify a fresh pinned SSH login after SPA, the provider serial-console
   recovery route, and recovery after reboot before removing any bootstrap
   path. Keep an encrypted offline operator bundle on two protected media
   copies, with its age decryption identity stored separately. The bundle
   contains operator access material, not server data or a database backup.
5. Tailscale may provide a second private route. If enabled, grant only the
   named operator group to that VM's dedicated tag and required port. Review
   the complete policy: a tag-specific grant does not isolate devices if
   broader self/member rules exist. Tailscale rules affect enrolled tailnet
   devices; they do not change OVH firewall rules or reach other OVH VMs.

AWS may hold an encrypted convenience copy for recovery, but the new baseline
must not require AWS or Tailscale for routine SSH. The existing Infisical VM
still uses AWS for SPA recovery material and its post-rotation public SPA SSH
test has not passed; do not describe that current path as provider-independent.
The status VM still has temporary key-only TCP/22 ingress from any IPv4. Keep
it until SPA and independent OVH-console recovery both pass, then restrict it
in a reviewed change. The generic offline access bundle has not yet been
created for either running VM.

## Current security evidence and open gates

### Host identity and SSH

- **Infisical:** OVH-console fingerprint pinned; key-only SSH; pinned Tailscale
  SSH passed after reboot. Post-rotation SPA SSH and OVH console recovery
  rehearsal remain open.
- **Status:** operator SSH uses a pinned host key. Automated serial-console
  pinning from the new baseline is unverified. Public key-only TCP/22 remains
  allowed from any IPv4 pending recovery setup.

### Service network

- **Infisical:** loopback health passed; DB/Redis are not host-published; HTTPS
  is source-limited. Authorized external HTTPS check and private CI route
  remain open.
- **Status:** Gatus public TLS check passed after reboot. Zabbix UI/API stay on
  loopback; host/agent enrollment and notifications remain open.

### Storage and recovery

- **Infisical:** data volume is LUKS encrypted. Manual encrypted DB/Redis
  backup integrity and isolated data restore passed. Boot encryption,
  recurring schedule, independent immutable copy, and full service restore
  remain open.
- **Status:** Docker/containerd use an encrypted data volume and reboot
  recovery passed. Off-VM backup and restore are absent; boot encryption is
  unverified.

### Host monitoring and application access

- **Infisical:** `auditd` local rules are active; central forwarding and alerts
  are not configured. Deployment config disables Google/GitHub OAuth; recheck
  the live login page, public signup, administrator MFA/recovery, licensed
  audit events, and scoped workload identities.
- **Status:** Zabbix runs, but host enrollment and notification/alert delivery
  are not configured. Keep Zabbix private and protect its admin credentials.

### Security order of work

1. Keep the Infisical deployment development-only; verify signup is disabled,
   admin MFA and recovery work, audit-log entitlement/settings are known, and
   secret-read/policy-change evidence can be retrieved.
2. Complete and rehearse SSH recovery on both VMs. For status, retain current
   key-only ingress until fwknop and OVH console recovery pass after reboot.
   For Infisical, verify the rotated SPA path and preserve Tailscale as the
   already-tested secondary route. Produce and test separate encrypted
   offline access bundles.
3. Create encrypted off-VM backups for status and an independent immutable
   recovery copy for Infisical. Rehearse full service restoration with
   non-production data, credentials, and keys; set RPO/RTO and monitor backup
   age and failure.
4. Verify boot-disk protection or document an approved mitigation; review
   container users, capabilities, writable paths, and read-only filesystem
   support; forward host and application audit events to an independent
   destination and test alerts.
5. Finish DNSSEC and authorized external TLS checks. For Infisical CI, only
   then implement and test the separate Tailscale and Infisical OIDC grants.
   Keep each service single-node risk explicit until a tested recovery design
   meets its owner-approved RPO/RTO.

Production or critical secrets remain blocked until the required controls,
restore rehearsal, and independent security review have evidence. “Hardened”
and “production ready” are not implied by the running services, successful
health checks, or this documented target.

## Detailed runbooks

- [Secrets management and migration](secrets-management.md)
- [Infisical production hardening](infisical-production-hardening.md)
- [Infisical implementation package](../../packages/infra/infisical/README.md)
- [Status and monitoring overlay](../../packages/infra/status/README.md)
- [Reusable VM baseline](../../packages/infra/vm-baseline/README.md)
