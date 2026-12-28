# Private deployment security report

**Internal use only.** This report covers CI-to-Infisical, the public
dashboard edge, and private Bifrost administration on the OVH runtime VM. It
does not change provider-subscription restrictions or permit customer use.

## Current state

- The v0.1.25 tag ran through the `inference-production` GitHub environment.
  The current environment branch/tag and required-reviewer rules have not been
  read back, so release approval gating remains an open operational check.
- This report is tracked in the public GitHub repository despite its
  `Internal use only` label. It contains infrastructure hostnames, a project
  identifier, secret-path names, and Tailscale topology, but no credential
  values were found in this review. Move it to a private knowledge store or
  remove operational details before treating it as internal-only.
- GitHub Actions builds the immutable image on a GitHub-hosted runner and
  deploys it from the repository-scoped self-hosted OVH runner.
- GitHub OIDC authenticates separately to Tailscale and Infisical. Infisical
  returns short-lived credentials; the deployment identity has Viewer access
  to the isolated runtime project.
- The protected production environment now selects the canonical
  `secrets.hashpass.tech` Infisical hostname. The v0.1.25 deployment verified
  OIDC retrieval for both the console and Bifrost production secret paths;
  development/staging identities, routes, and rotation remain separate work.
- The public `inference-console-v0.1.25` image is deployed. Image build, private
  OVH deployment, both Infisical OIDC reads, and public reachability passed in
  [deployment run 52399290370](https://github.com/hashpass-tech/hashpass.tech/actions/runs/52399290370).
  The public check verified the landing page, anti-framing headers, exact
  tagged version, health endpoint, and QR sign-in start. The protected OIDC
  smoke request made a live completion through HASHPASS and Bifrost to OpenAI
  using alias `openai-smoke` and model `gpt-6-luna`; it reported 28 total
  tokens in about 5.2 seconds and cleanup confirmed the temporary Bifrost key
  was revoked. The v0.1.24 run stopped at a model-catalog preflight before
  creating a temporary key or calling OpenAI. Version 0.1.25 removed that
  preflight dependency so the real completion verifies routing. The smoke test
  uses a reserved internal project; partner onboarding and cross-project
  isolation are not proven by this test. Earlier deployment setup needed a
  15-minute Tailscale daemon-operator grant; cleanup revoked it and cleared its
  rollback timer.
- A read-only unauthenticated GET to `/api/admin/overview` on the live site
  returned HTTP 401. This confirms the anonymous denial path only; acceptance
  for the global administrator and denial for a signed-in non-admin still
  need an end-to-end HASHPASS account check.
- The source review confirms token checks for the configured issuer,
  audience, subject, and verified account record. The database's one-time
  global-admin claim requires the single configured verified admin address and
  pins the first accepted issuer/subject pair. Session cookies are `HttpOnly`,
  `Secure` in production, host-prefixed, and `SameSite=Lax`; sessions have a
  30-minute idle limit and eight-hour absolute limit. Protected mutations
  require the exact configured Origin and a session-bound CSRF token. Focused
  tests now cover exact-origin rejection, timing-safe CSRF equality,
  malformed/duplicate cookie rejection, and shared admin-guard decisions for
  unauthenticated, non-admin, read-only, and invalid mutation requests. A
  pure session-policy check also tests the exact idle and absolute expiry
  boundaries and fails closed on invalid timestamps. A
  TypeScript-AST CI check also walks every admin API handler and requires its
  first statement to invoke the shared guard and return denials before handler
  work; develop CI runs all these checks. These source controls still need the
  signed-in positive and negative live checks noted above, including real
  session expiry and revocation behavior in the database-backed session path.
- Every current admin JSON mutation route checks for an `application/json`
  content type and parses through `readBoundedJson`, which caps streamed request
  bodies at 16 KiB even when `Content-Length` is missing or inaccurate. The
  public Nginx edge separately caps incoming request bodies at 1 MiB. These are
  source/configuration controls; they do not replace a controlled live check of
  the edge’s rate-limit response or signed-in authorization behavior. The
  admin-route guard test now enumerates all current mutation handlers and fails
  if one stops requiring JSON or switches to unbounded `request.json()` parsing.
- A source security review of the v0.1.25 implementation found no higher-priority
  authentication or project-isolation bypass. It identified two P2 API-control
  gaps covering model-profile limits and key-revocation failure handling.
  Partner key issuance should remain gated until both are fixed and tested.
  The bounded smoke key also has no automatic expiry if the process stops
  before cleanup; add expiry or orphan reconciliation for defense in depth.
  These are source-review findings, not evidence of production abuse.
  Signed-in production behavior, live Tailscale/Infisical policy readback, the
  current GitHub environment protections, and host backup and recovery controls
  remain unverified.
- The public Nginx edge applies a per-client API limit, a stricter QR-start
  limit, and a connection cap. The app is loopback-bound, so those edge
  controls are the deployed public rate boundary. A live threshold/429 check
  has not been recorded; avoid load testing the public sign-in route while
  operators are using it.
- The private relay Nginx config sets an aggregate eight-connection cap, an
  HTTP 429 overload response with `Retry-After: 1`, and a health-check
  exemption. Inference Console CI run [52257911597](https://github.com/hashpass-tech/hashpass.tech/actions/runs/52257911597)
  starts a loopback-only Nginx instance from the checked-in config with a
  delayed local upstream. Twelve concurrent requests produced eight 200s and
  four 429s with the retry header, while `/health` stayed available at
  capacity. This verifies the gateway configuration in CI; production relay
  concurrency behavior remains unverified.
- Inference Console CI run [52256393799](https://github.com/hashpass-tech/hashpass.tech/actions/runs/52256393799)
  starts the pinned Bifrost Compose stack with freshly generated admin and
  encryption credentials and no provider keys. Through the private Nginx
  gateway it verifies `/api/version`, requires anonymous `/api/providers` to
  return 401, and verifies that the configured admin credential receives 200
  from the same management route. Inference Console CI run
  [52259062488](https://github.com/hashpass-tech/hashpass.tech/actions/runs/52259062488)
  additionally created an active virtual key with `allow_all_providers=false`
  and no provider grants, confirmed it appeared in the management listing with
  no grants. Follow-up CI run
  [52260209169](https://github.com/hashpass-tech/hashpass.tech/actions/runs/52260209169)
  deleted that key through Bifrost's management API and confirmed no active
  copy remained in the listing, then removed the ephemeral Compose stack and
  volume. These are ephemeral integration checks; they do not verify production
  Bifrost, provider operations, or production key revocation.
- The new `project-scope-contracts.test.mjs` CI regression checks require key
  selection to join active grants to the requested project, active model
  profiles, and approved active provider connections. They also require
  deny-by-default Bifrost key configs, a locked grant recheck before the
  binding is stored, refusal to revoke a model grant while an active scoped
  key still includes it, and audit writes for both grant and key lifecycle
  changes. These are source-contract checks, not execution against PostgreSQL
  or production providers; project isolation and key revocation still need
  controlled operational verification.
- The global layout renders the runtime package version in a shared footer on
  both sign-in and workspace pages. The deployment workflow checks parsed
  footer text against the exact tagged version and pins checkout and Docker
  actions to verified full commit SHAs.
- The sign-in screen now offers both QR approval and a browser fallback. The
  browser route uses the same opaque challenge ID at the established
  `hashpass.tech/auth/connect/` approval page; no access token, PKCE verifier,
  or browser-binding secret is added to the URL. The challenge remains
  short-lived, PKCE-bound, and explicitly approved by an authenticated
  HASHPASS user. The public challenge ID can appear in browser history and
  first-party request logs; it is not sufficient to approve or exchange the
  challenge by itself. Local tests verify fixed production/dev/local origins,
  challenge ID validation, the static-host trailing slash, and that both
  methods share the same challenge. A live end-to-end browser approval and
  signed-in non-admin denial have not yet been rechecked after this UI change.
- After explicit approval, only the runtime `secrets` directory was made
  runner-owned with mode `0700`; the encrypted mount root stayed protected.
  The workflow stores the non-secret Bifrost config under
  `runner-work/.runtime/inference-console` on the same encrypted volume, where
  the runner has write access.
- The Nginx edge serves the dashboard at the apex domain with TLS termination
  on the OVH host; it does not expose Infisical or Bifrost. A fresh security
  review found the edge lacked an anti-framing policy. The Nginx template now
  sends `X-Frame-Options: DENY` and CSP `frame-ancestors 'none'`. Both were
  confirmed on the live public HTTPS response after Nginx reload, and the
  public release check requires both headers.
- The self-hosted runner now receives Tailscale operator access through an
  exact sudo wrapper with a root-owned 15-minute rollback timer. CI cleanup
  logs out the ephemeral OIDC node and clears the grant.
- The workflow's Tailscale connection is for CI access to private Infisical.
  Its identity is deliberately ephemeral: its hostname includes the workflow
  run and attempt, and cleanup logs it out. It must not be reused as the
  console's stable browser identity or Serve hostname.
- The stable serving container is running on the encrypted OVH runtime mount.
  Its node is authenticated, Serve is configured for HTTPS on port 443 with
  Funnel disabled, and the private certificate verifies from an authorized
  tailnet workstation. Route 53 apex and `www` records now resolve to the OVH
  host. OVH and guest firewalls allow TCP/80 for ACME and redirects and TCP/443
  for the public dashboard; the app remains bound to loopback.
- The public browser origin is `https://hash.technology` in the production
  `/inference-console` path and matching Links API allowlist. The v0.1.25
  release passed public QR-start verification. A complete HASHPASS
  approval/session and denial of non-admin identities still needs an
  end-to-end operator check.
- The checked-in `policy.hujson` assigns the Serve tag to
  `group:inference-console-admins`, grants that group TCP/443, and includes
  allow/deny tests for the admin and CI identities. A user-provided screenshot
  shows the tag owner and grant in the Tailscale UI. The live policy has not
  been read back through the API, and the checked-in tests have not been run
  against the live tailnet; keep live authorization verification open.
- The alternate `ovh-vrack` transport is implemented in the workflow and host
  bootstrap, but it is not provisioned or validated. The transport resolver's
  CI unit tests cover both mode-specific identity/config requirements, reject
  public or out-of-range route addresses, and confirm that Tailscale setup is
  conditional while vRack checks its private interface and keeps TLS hostname
  verification. Keep Tailscale selected until OVH networking and both
  endpoints are verified.
- The runtime host's system Tailscale daemon uses `--state=mem:` for the
  ephemeral CI identity. Successful OIDC steps logged the ephemeral identity
  out in cleanup. Keep that memory-only state and logout behavior unchanged;
  do not add durable root access for the runner.

## Browser access route (separate from CI secret transport)

The checked-in Serve manifest uses an isolated internal Docker network and
HTTPS on port 443. The stable Serve container is authenticated and its TLS
certificate verifies over the tailnet. The public v0.1.25 release passed the
landing, footer, anti-framing, health-version, and QR-start checks. Keep the existing
`127.0.0.1:13001` binding for local diagnostics. Funnel remains disabled. The
public dashboard is a separate Nginx edge terminating HTTPS on host ports
80/443 and forwarding the console to the loopback app. The edge also routes
`/bifrost/` to the private Bifrost gateway after an internal auth subrequest
validates the console's global-admin session. Bifrost's native dashboard
authentication remains enabled, and no Bifrost host port is published. Nginx
applies API and QR-start rate limits and redirects the `www` host to the apex.

The CI identity cannot provide this stable route. The deployment helper gives
it a unique `hashpass-inference-ci-<run>-<attempt>` hostname, requests an
ephemeral OIDC identity, and logs it out in job cleanup. Do not reuse the CI
identity as the browser-serving node. The public origin is the exact
`https://hash.technology` browser origin, not the SDK fixture
`https://inference.hash.technology` or the private Serve hostname.
Authentication still requires a verified HASHPASS identity and the
database-backed access grant.

The OVH host's current system Tailscale daemon uses `--state=mem:` for the
ephemeral CI identity. Keep that daemon and its logout behavior unchanged.
The browser route uses a separate Tailscale sidecar container with a stable
node identity. The sidecar has no host networking or published host ports. It
shares a dedicated internal Docker network only with the console and a
separate egress network for Tailscale control and relay traffic. Tailscale
Serve proxies only to `http://127.0.0.1:18080`, which is supported by Serve.
A small TCP relay shares the Serve container's network namespace and forwards
that loopback connection to the console's fixed address on the isolated
network. This avoids Docker DNS assumptions in the shared namespace, keeps
the sidecar off the Bifrost management network, and avoids conflicting with
the Infisical edge, which already owns the host's TCP/443 listener.

The operator manifest is
`ops/self-hosted/inference-relay/inference-console-serve.compose.yaml`; its
Serve configuration is
`ops/self-hosted/inference-relay/tailscale-serve/serve.json`. The normal
inference-console deploy workflow does not start or re-enroll this service.
The installer creates the internal bridge network
`hashpass-inference-console-ingress`; the app Compose file treats it as
external so the operator can start the stable sidecar before the console is
deployed. Only the console and Serve sidecar join it. The console and Serve
sidecar receive reserved static addresses, and the relay connects to the
console address without service discovery. The relay shares the Serve
sidecar's network namespace but has no capabilities and listens only on
loopback. The sidecar also joins its own egress network. It uses kernel
networking inside its own container
namespace with `/dev/net/tun` and `NET_ADMIN`; it does not share the host's
network namespace or the host Tailscale daemon.

Store the serving node's `TS_STATE_DIR` under
`$INFERENCE_RUNTIME_ROOT/tailscale-serve/state` on the already encrypted data
volume and set `TS_AUTH_ONCE=true`. This keeps the serving identity across
container restarts without changing the CI daemon's memory-only identity. The
state directory contains node credentials: restrict it to root, exclude it
from GitHub artifacts and ordinary backups, and treat loss or compromise as a
node re-enrollment event. Bootstrap once with a one-use, non-ephemeral auth
key restricted to `tag:inference-console-serve` using the installed
`$INFERENCE_RUNTIME_ROOT/tailscale-serve/bootstrap.sh` helper. It prompts
without echo, creates a root-owned mode-0600 temporary environment file under
`/run`, verifies authentication and applied Serve config without printing
status payloads, then recreates the container without that file. Keep the
persistent state directory; do not put the bootstrap key in Compose, the
process environment, the repository, or GitHub environment.

In Tailscale policy, make the serve tag owner-admin-only and grant only the
internal inference-admin group TCP/443 access to that tag. Tailscale grants
are additive, so inspect existing broad grants before calling access
restricted. Explicitly set the node-key expiry policy; tagged devices default
to having key expiry disabled. Document and rehearse reauthorization and
revocation before the route is enabled. The sidecar's `TS_SERVE_CONFIG` serves
HTTPS on 443, explicitly disables Funnel, and proxies only to
`http://127.0.0.1:18080`. Confirm
MagicDNS, HTTPS certificates, the resulting exact MagicDNS FQDN, and the
`tailscale serve status` output before setting the relying-party origin.

The Tailscale sidecar is an optional private operator route. It does not set
the browser relying-party origin and is not required for public HASHPASS
sign-in. Keep the serving identity pre-enrolled; routine CI releases must not
create or re-enroll this long-lived node. Verify full QR approval and session
creation with a HASHPASS account after the public QR-start check passes.

If the tailnet cannot provide a stable serving node, the operator-only
fallback is an SSH local port forward plus a workstation TLS reverse proxy
with a locally trusted certificate and a fixed localhost HTTPS origin. That
origin must also be explicitly allowed by HASHPASS Links. This fallback keeps
the OVH app port loopback-only, requires per-workstation certificate trust,
and is not a multi-user ingress design.

The `INFISICAL_TRANSPORT` switch controls only the CI-to-Infisical network
path (`tailscale` or the already implemented `ovh-vrack` mode); it does not
configure browser access. Selecting vRack removes Tailscale from that one
private path, but GitHub Actions/OIDC, OVH, and Infisical remain dependencies.
A fully third-party-independent build and release system would require a
separate self-hosted source, CI runner, artifact registry, and workload
identity design. It is not a variable-only switch and is outside the first
private deployment.

## Transport comparison

| Control               | Tailscale OIDC (active)                                                                                                                | OVH vRack private network (target)                                                                                                        |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Network path          | Ephemeral tagged Tailscale node from the self-hosted runner to the Infisical VM's tailnet address.                                     | Private OVH network between the inference VM and Infisical VM, with the service hostname pinned to the Infisical private address.         |
| Identity              | GitHub OIDC is exchanged by Tailscale; GitHub OIDC is also exchanged separately by Infisical.                                          | GitHub OIDC is still exchanged by Infisical. Only the Tailscale identity and network are removed.                                         |
| Dashboard edge        | Public HTTPS terminates at Nginx; Infisical is not exposed.                                                                            | Same public Nginx edge; the transport switch does not change dashboard access.                                                            |
| Infisical ingress     | No public Infisical ingress; the dashboard edge is independent.                                                                        | No public Infisical ingress; allow only private runner-to-Infisical TCP/443.                                                              |
| Encryption            | TLS to `secrets.hashpass.tech` remains enabled over the tailnet.                                                                       | Keep TLS hostname/SNI verification. vRack isolation is not a replacement for TLS.                                                         |
| Main dependency       | Tailscale control plane, trust credential, ACL/tag setup, and daemon operator state.                                                   | OVH vRack, private addressing, interface/route setup, OVH access controls, and firewall configuration.                                    |
| Main operational risk | The daemon's operator state resets when the temporary node logs out; this can make a subsequent job fail before the Infisical request. | Wrong address, route, VLAN, or security group can interrupt deployment. Multi-region networks need planned non-overlapping address pools. |
| Readiness             | Previously connected successfully; currently requires the temporary operator state to be reapplied before another run.                 | Not ready until both VMs are attached, routes and TLS are verified, and TCP/443 is restricted to the runner.                              |

### Recommendation

Keep Tailscale as the active CI-to-Infisical route until vRack is provisioned
and validated. The browser dashboard uses its separate Nginx HTTPS edge;
`/bifrost/` is protected by the console session guard and Bifrost's own sign-in.
Do not switch CI to vRack just by changing a GitHub variable: the workflow and
Ansible host route must change together, and the network must already carry
the private traffic. The workflow rejects public or mismatched addresses and
never falls back to public DNS.

OVH documents vRack as a way to place Public Cloud instances and other OVH
resources on a private network. For multi-region deployments, plan distinct
address pools to avoid duplicate addresses. Verify that both current instances
and their regions are eligible before provisioning; if they are not, retain
Tailscale or evaluate WireGuard between the VMs. A direct public HTTPS route
for the dashboard can be enabled independently; it terminates at Nginx and
does not expose Infisical. CI secret retrieval continues to use its separate
private transport.

The vRack mode removes Tailscale from this deployment path. It does not remove
GitHub Actions, GitHub OIDC, OVH, or the self-hosted Infisical service. Removing
all third-party control-plane dependencies would require replacing GitHub
Actions and its OIDC issuer with a self-managed CI and identity issuer, which
is a separate architecture project.

## Switch procedure

1. Add the OVH private network to both VMs. Assign unique RFC1918 addresses,
   confirm the Infisical VM has a return route, and restrict TCP/443 to the
   inference VM's private address. Keep the existing TLS certificate and
   hostname validation.
2. On the Infisical VM, verify its service/proxy listens on the private
   interface and that the private firewall policy does not permit unrelated
   peers. Keep public Infisical ingress closed; this does not change the
   separate dashboard Nginx edge.
3. Apply
   `packages/infra/vm-baseline/ansible/inference-runtime-bootstrap.yml` with
   `inference_infisical_transport=ovh-vrack` and
   `inference_infisical_vrack_ip=<Infisical private IPv4>` plus
   `inference_infisical_vrack_interface=<runner private interface>` using the
   existing protected operator procedure. This changes the `/etc/hosts` route,
   checks the kernel route on the named vRack interface, and stops/disables
   `tailscaled` on the inference runner.
4. Set the protected GitHub environment variable `INFISICAL_TRANSPORT` to
   `ovh-vrack`, `INFISICAL_VRACK_IP` to the same private IPv4, and
   `INFISICAL_VRACK_INTERFACE` to the same interface name. The workflow
   verifies exact hostname resolution, the selected kernel interface, and
   HTTPS before it requests secrets.
5. Deploy a new inference-console tag and verify the Infisical OIDC fetch,
   encrypted-volume guard, Bifrost/console health, and local version endpoint.
   If any guard fails, stop and roll back the private transport change. Public
   dashboard DNS and ingress are configured independently.
6. Roll back by applying the host bootstrap in `tailscale` mode with the
   protected tailnet address, then set the GitHub variable back to `tailscale`.
   Verify the route and Tailscale OIDC exchange before retrying.

Do not set `ovh-vrack` while the private network is absent. A mismatch is
intended to fail closed before secret retrieval.

## Infisical administrative access

The GitHub deployment identity remains OIDC-only and Viewer. It is a runtime
reader, not an administrator. Do not grant it Member/Admin or organization
permissions to make CI perform secret administration.

The safe automation pattern is a separate, temporary, project-scoped machine
identity with only the project role required to create folders and edit
secrets. Use Universal Auth from the operator workstation with a short-lived
client secret held in the workstation keyring; never use the human admin
password in scripts or store the client secret in `.env`. Revoke the temporary
identity or its client secret when the initial setup is complete. If project
roles on the current Infisical plan cannot scope the identity sufficiently,
perform folder/role setup through the human admin UI and keep runtime secret
values under a read/write project identity only for the brief setup window.

Infisical's API is intended for machine identities and supports folder and
secret operations. A successful API login is not proof that the identity can
write: verify only the expected project and permissions, and never echo secret
values. The currently configured `.env` token has the wrong instance
signature, so it must not be used for this self-hosted server.

## References

- [OVH: Configuring vRack for Public Cloud](https://docs.ovhcloud.com/en/guides/public-cloud/network-services/vrack)
- [OVH: Extending a private network across regions](https://docs.ovhcloud.com/en/guides/public-cloud/network-services/extend-private-network-multi-regions)
- [OVH: Public Cloud instance networking concepts](https://docs.ovhcloud.com/en/guides/public-cloud/compute/key-concepts)
- [Infisical: OIDC machine identity authentication](https://infisical.com/docs/documentation/platform/identities/oidc-auth/general)
- [Infisical: REST API overview](https://infisical.com/docs/api-reference/overview/introduction)
- [GitHub: Secure use of Actions](https://docs.github.com/en/actions/reference/security/secure-use)
- [Tailscale: GitHub Actions OIDC integration](https://tailscale.com/docs/integrations/github/github-action?tab=federated+oidc+identity)
- [Tailscale: Serve](https://tailscale.com/docs/features/tailscale-serve)
- [Tailscale: private web server with Docker](https://tailscale.com/docs/solutions/host-private-server-docker)
- [Tailscale: Docker configuration parameters](https://tailscale.com/docs/features/containers/docker/docker-params)
- [Tailscale: ephemeral nodes](https://tailscale.com/docs/features/ephemeral-nodes)
- [Tailscale: key expiry](https://tailscale.com/docs/features/access-control/key-expiry)
