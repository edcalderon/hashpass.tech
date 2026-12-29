# Inference Console security status

**Public summary, reviewed 2026-12-28.** This file intentionally omits hostnames,
account and project identifiers, secret path names, IP addresses, and private
network layout. Keep detailed deployment runbooks in an access-controlled
location and never add credentials here.

## Verified state

- The separately versioned production tag `inference-console-v0.1.25` and its
  bounded live OpenAI smoke completed successfully. The request returned 28
  total tokens in about 5.2 seconds, and normal cleanup revoked the temporary
  key. The successful response required an audit write, but no direct audit-row
  readback was done. The main branch at this PR's base has app package version
  0.1.23, so this result is historical evidence for the separately deployed
  v0.1.25 tag, not a test of the main-branch package snapshot.
- The current main-branch deployment workflow contains the live completion
  step. The app package on main predates the v0.1.25 change that removed the
  model-catalog preflight which blocked the earlier production smoke attempt.
- The workflow builds on a GitHub-hosted runner, validates that the tag version
  matches the app version and that its commit is on `develop`, then deploys the
  release image by digest from a dedicated self-hosted runner. Third-party
  Actions are pinned to commit SHAs.
- Deployment uses GitHub OIDC for short-lived access to runtime secrets and the
  private network. Secret files are restricted to the deployment process and
  stored on the dedicated encrypted runtime volume. Temporary deployment
  credentials and network access are cleaned up in an `always()` step.
- The app image runs the Console as a non-root user. The public edge terminates
  HTTPS, applies request and connection limits, and protects the Bifrost
  dashboard with the Console admin session. The deployment workflow checks that
  unauthenticated Bifrost access is denied. Private Serve has Funnel disabled.
- Bifrost content logging is disabled and callers cannot override that setting.
  Operational metadata logging is enabled with a 30-day retention period.

## Findings

- **P2 — Model-profile limits are not enforced.** The v0.1.25 completion route forwards
  caller token fields without applying the selected profile's configured
  limits. Partner API keys should remain gated until request-time enforcement
  and regression coverage are added.
- **P2 — Revocation can leave inconsistent state.** Bifrost and the HASHPASS
  database are updated in separate steps. A failure can leave a binding active
  or leave the two systems disagreeing. Make the local authorization state
  fail closed and add retryable reconciliation for the Bifrost operation.
- **P2 — App release tags lack deployment-time approval and complete tag
  protection.** Readback of the production environment found an allowlist for
  `inference-console-v*` tags and no required reviewer. The active repository
  tag ruleset protects the root release tag pattern, not these app-specific
  tags. The workflow's version and ancestry checks help, but do not replace a
  required deployment reviewer or protected app tags.
- **P3 — Container hardening is uneven.** The Console runs non-root, but its
  Compose service does not explicitly use a read-only root filesystem, drop
  capabilities, or enable `no-new-privileges`. Bifrost also lacks those
  explicit settings; the Nginx gateway and loopback proxy already use them.
  Validate writable paths, then apply the same restrictions where supported.
- **P3 — HTTPS strict-transport policy is short.** The edge currently sets a
  one-day HSTS max age. Increase it after confirming all intended subdomains
  support HTTPS.
- **P3 — Build base image is tag-pinned, not digest-pinned.** The deployed
  release image is addressed by digest, but the Node build and runtime base
  references use version tags. Pin verified base-image digests for reproducible
  builds.
- **Defense in depth — The temporary smoke key has no automatic expiry after
  an abrupt process stop.** Normal cleanup passed in the live test. Add expiry
  or orphan reconciliation.

## Remaining verification

The live smoke proves the reserved internal request path only. It does not
prove partner onboarding, cross-project isolation, signed-in admin acceptance
and non-admin denial, a live rate-limit response, or host backup and recovery.
The current environment and tag settings are now read back as described above.

A source review found no higher-priority authentication or project-isolation
bypass. The internal smoke is healthy; partner rollout remains gated on the P2
controls and the open live checks above.
