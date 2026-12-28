# Infisical security remediation design

**Status:** Draft design for issue [#662](https://github.com/hashpass-tech/hashpass.tech/issues/662), under the Infisical platform work in [#644](https://github.com/hashpass-tech/hashpass.tech/issues/644). No new storage, VM, identity, or policy has been provisioned by this design.

## Goal and boundary

Close the recovery and security gates for the self-hosted development Infisical instance before placing any production or customer secret there. This design covers the existing OVH VM, its AWS recovery material, backups, Infisical account controls, host logging, and private access.

The VM is a single OVH `d2-4` host. Its 10 GB data volume uses LUKS; the local 50 GB boot disk has no verified at-rest encryption. The instance remains development-only. By owner direction dated 2026-12-27, shared CIG Infisical is deprecated for new HASHPASS integrations; existing consumers remain temporary compatibility paths until Hashpass identities, secret sets, and network routes are migrated and verified.

The monitoring and status platform is a separate OVH SBG5 `d2-8` VM. It runs
public Gatus checks and a private loopback Zabbix UI; its bootstrap SSH rule,
backup gap, and host-hardening work are tracked separately. See the
[cross-service platform architecture](self-hosted-secrets-and-status-platform.md)
before changing shared access conventions. The generic VM baseline remains
the target for future rebuilds and has not yet replaced either running host.

## Verified baseline

- A controlled reboot restored the encrypted data mount, Docker and Infisical services, loopback health, `auditd`, and pinned Tailscale SSH.
- A manual Restic backup of PostgreSQL and Redis passed integrity checks and a data-only restore into isolated containers.
- The current backup repository is a private, versioned AWS bucket with Restic client-side encryption and a one-hour, prefix-scoped role. It is in the Hashpass AWS account. The host timer remains disabled; immutable copy and full service restore are not proven.
- `auditd` has focused local rules and bounded rotation. There is no central log forwarding or alert delivery.
- Tailscale node-key expiry is enabled; the last inventory showed about 179 days remaining. The active policy permits operator SSH to `tag:infisical`; the separate CI HTTPS grant in the repo is a draft.
- The current SPA pair is stored in AWS Secrets Manager. Effective `GetSecretValue` access and CloudTrail evidence need review; a post-rotation public SSH login is unverified.
- Infisical signup, administrator MFA/recovery, license, and live audit event settings need owner-admin verification. Authorized external TLS validation and DNSSEC are also pending.

See the [production hardening baseline](infisical-production-hardening.md) for the complete service and host inventory.

## Proposed trust boundaries

1. **VM runtime:** keep Infisical bound to loopback, PostgreSQL and Redis private, and runtime files on the LUKS data volume. Do not give the OVH VM AWS backup credentials.
2. **Operator recovery:** current Infisical administration uses pinned SSH and Tailscale; its post-rotation SPA test remains open. The future baseline uses an independently stored encrypted operator bundle and fwknop SPA so routine SSH does not depend on AWS or Tailscale. Keep OVH serial-console recovery available and verify it before closing bootstrap access.
3. **Working backup:** retain the current AWS Restic repository as the mutable operational copy. Its existing retention/prune behavior is tested; avoid changing its storage lock configuration as part of this design.
4. **Independent immutable copy:** evaluate a second repository or immutable archive in a separately controlled storage project with independent credentials. Keep Restic client-side encryption. The copy job runs off the Infisical VM.
5. **Secrets access:** store only disposable development values in Infisical after its human and workload access controls pass. Keep Infisical bootstrap/recovery material outside Infisical.
6. **CI:** use separate identities for network admission and secret authorization. A Tailscale ephemeral CI identity grants TCP/443 to the Infisical tag; a separate Infisical OIDC machine identity reads only one development path.

## Backup design candidate

Keep the existing AWS Restic repository as the working backup and add an immutable recovery copy in a separate OVHcloud Public Cloud project. This gives a second provider/account boundary relative to the AWS copy while keeping backup data away from the VM. It does not protect against an OVHcloud-wide outage because the VM and second copy would share the provider; the AWS repository remains the other provider copy.

OVHcloud documents versioning and Object Lock support in Object Storage Regions. The regional S3 compatibility matrix lists Object Lock configuration and versioning operations as supported, while bucket policies are unavailable in Regions; access would need to use OVH IAM user policies and ACLs. Local Zones have partial Object Lock support, so they are excluded from the initial candidate. Object Lock activation is irreversible for the bucket, and retention semantics must be selected deliberately. See the [OVH S3 compatibility matrix](https://docs.ovhcloud.com/en/guides/storage-and-backup/object-storage/s3-s3-compliancy) and [OVH Object Lock guide](https://docs.ovhcloud.com/en/guides/storage-and-backup/object-storage/s3-managing-object-lock).

Before choosing or provisioning that candidate, run a disposable compatibility rehearsal that covers:

1. Create a synthetic Restic source and a dedicated test bucket with versioning and the intended lock mode/retention.
2. Copy snapshots to the target using the planned transfer method and verify encrypted content, repository configuration, indexes, and snapshot tags.
3. Run `restic check`, restore PostgreSQL and Redis data, then restore a complete Infisical stack with non-production bootstrap keys.
4. Exercise lock creation/removal, `forget`/`prune`, lifecycle expiry, and recovery from an older retained snapshot. Confirm that a backup job cannot bypass retention and a restore-only identity cannot write or delete.
5. Measure transfer time and storage/request cost using representative backup sizes. Get owner approval for region, retention duration, governance vs compliance mode, custodians, and RPO/RTO.

Object Lock protects object versions, not the logical Restic repository by itself. The compatibility rehearsal is a hard gate because Restic uses locks and pruning, while WORM retention prevents permanent deletion until expiry. Keep the current AWS repository unchanged until the second copy has been repeatedly restored and its retention behavior is understood. AWS documents that Object Lock requires versioning and cannot be disabled once enabled; use a dedicated new bucket if an AWS lock destination is selected ([AWS Object Lock setup](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock-configure.html)).

## Workstream design

### Recovery and operator access

- Run the reboot acceptance procedure from a separate operator device. Verify the data mount, Docker, Infisical `/api/status`, Tailscale SSH, then SPA SSH from an authorized external source and OVH serial-console recovery.
- Do not remove the SPA fallback until the post-rotation SPA test and the Tailscale SSH test both pass after reboot.
- Keep the current Tailscale node-key expiry state enabled while recording the renewal owner and a reminder well before expiry. The node is currently configured to expire; it must be checked periodically.

### AWS SPA recovery key

- Reauthenticate the AWS operator session, then inspect the effective IAM principal, identity/resource policies, permission boundaries, organization controls, and KMS access. Do not reveal the secret.
- Permit `GetSecretValue` only to named recovery operators or a reviewed short-lived workflow. Confirm successful and denied requests in CloudTrail.
- Keep a safe rotation runbook and verify a new client packet and SSH connection before retiring the prior secret version.

### Infisical access and audit

- Verify MFA and recovery for each human administrator and disable public signup in the admin console.
- Confirm the self-hosted audit-log license. Confirm management and data-access events, authentication events, and authorization denials where the new privilege system supports them.
- Use a dedicated development machine identity with only the required project, environment, and path. Keep its bootstrap credential outside Infisical.

### Host hardening and monitoring

- Preserve the active local `auditd` rules. Select an independent forwarding destination, protect its transport and credentials, and test alerts for SSH and Infisical authentication failures, policy changes, service health, certificate expiry, disk/memory pressure, and stale/failed backups.
- Review Infisical, PostgreSQL, and Redis runtime users, capabilities, writable paths, and read-only-root support against pinned image behavior. Apply only supported changes and follow with restore validation.
- For boot encryption, design a volume-boot replacement with tested backup and rollback, serial-console recovery, maintenance window, and cost. Do not change the current boot disk in place.

### Network and resilience

- Validate TLS 1.3, certificate chain, and the configured hybrid key exchange from an authorized external source; keep the current `/32` allowlist intact during the check.
- Enable Route 53 DNSSEC and publish its DS record only after confirming registrar control and validating the signing chain.
- Keep the current human Tailscale policy. Apply the CI tag grant only after Tailscale GitHub OIDC, ephemeral key issuance, Caddy source admission, hostname resolution, and the Infisical OIDC identity are configured and tested. Tailscale WIF and Infisical OIDC are separate controls.
- Record the current single-VM availability risk and owner-approved development/production RPO/RTO. Design failover only after backup restoration is repeatable.

## Delivery order

1. **Owner access:** refresh AWS auth; obtain an Infisical owner session, Tailscale admin access, and an authorized external check source.
2. **Design choices:** approve recovery operators, backup provider/project, Object Lock semantics and retention, log destination, RPO/RTO, and boot-volume maintenance constraints.
3. **Low-risk verification:** AWS policy/CloudTrail review, Infisical account controls, authorized TLS and SPA checks, post-reboot access evidence.
4. **Disposable rehearsals:** Object Lock/Restic semantics and full isolated Infisical restore before touching production storage.
5. **Implement and monitor:** least-privilege roles, immutable copy, recurring schedule, forwarding/alerts, container hardening, DNSSEC, and CI route as separately reviewed changes.
6. **Production gate:** obtain evidence for all controls and an independent security review before moving any critical value.

## Explicit design decisions still needed

- Backup region/project, retention, lock mode, monthly budget, credentials/custodians, and immutable-copy schedule.
- Central audit destination, alert recipients, retention, and who can acknowledge incidents.
- Boot-disk migration window and whether additional OVH storage cost is acceptable.
- Tailscale renewal reminder owner and CI GitHub workflow/environment claims.
- Target RPO/RTO and whether single-host availability is acceptable for development.

No production or customer secrets move as part of this design. Evidence must omit secret values, tokens, AWS account IDs, and private allowlist addresses.
