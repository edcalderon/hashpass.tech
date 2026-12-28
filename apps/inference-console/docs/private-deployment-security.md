# Private deployment security report

**Internal use only.** This report covers the private CI-to-Infisical path for
the inference console and Bifrost on the OVH runtime VM. It does not authorize
public access or change the provider-subscription restrictions in issue #672.

## Current state

- GitHub Actions builds the immutable image on a GitHub-hosted runner and
  deploys it from the repository-scoped self-hosted OVH runner.
- GitHub OIDC authenticates separately to Tailscale and Infisical. Infisical
  returns short-lived credentials; the deployment identity has Viewer access
  to the isolated runtime project.
- The `inference-console-v0.1.13` deployment reached the VM, passed Tailscale
  OIDC, the encrypted-volume check, Infisical HTTPS/TLS, and both Infisical OIDC
  secret retrieval steps. Runtime validation then failed because
  `INFERENCE_CONSOLE_ORIGIN` is absent from `/inference-console`. The Bifrost
  variable loop was not reached, and no application containers were deployed.
  The earlier v0.1.12 `ENOENT` path issue is fixed by routing action output
  through a run-specific symlink on the encrypted runtime volume.
- The deployment workflow's Tailscale connection is for CI access to the
  private Infisical service. The console container remains bound to loopback;
  no browser-facing private HTTPS route for the admin UI has been verified.
  A plain localhost SSH tunnel alone does not satisfy the production HTTPS
  origin and relying-party checks.
- The CI Tailscale identity is deliberately ephemeral: its hostname includes
  the workflow run and attempt, and cleanup logs it out. It must not be reused
  as the console's stable browser identity or Serve hostname.
- The stable Serve bootstrap was rejected twice by the active Tailscale
  control plane with `requested tags [tag:inference-console-serve] are invalid
  or not permitted`. The operator helper removed the container and temporary
  auth file after each failed verification. The candidate policy in
  `packages/infra/infisical/tailscale/policy.hujson` assigns the tag to the
  narrower `group:inference-console-admins`. That group currently contains the
  approved operator. Confirm the owner mapping, TCP/443 grant, and Serve-specific
  allow/deny tests are saved in the active tailnet policy before retrying; do
  not replace unrelated tailnet rules. Check whether the one-off key remains
  active, and generate a fresh one after the policy fix if it is used or
  revoked.
- `INFERENCE_CONSOLE_ORIGIN` must exactly match both the browser's HTTPS origin
  and the allowed origin registered with Hashpass Links. The SDK contract test
  uses `https://inference.hash.technology`, but that does not prove the
  production API allowlist or a private browser route is configured. Verify
  both before storing the value or retrying deployment. Keep public DNS and
  ingress closed.
- The alternate `ovh-vrack` transport is implemented in the workflow and host
  bootstrap, but it is **not provisioned or validated**. Keep Tailscale as the
  selected transport until OVH networking and both endpoints are verified.
- The Tailscale logout can reset the daemon operator to unset on the runtime
  host. The v0.1.13 run proves the current connection succeeded, but reapply
  the approved one-time operator setting before a later retry if logout has
  reset it. A persistent passwordless-sudo workaround remains rejected; the
  deployment does not grant the runner durable root access.
- The previous `.env` user token still fails signature verification against
  the live self-hosted instance. The new organization-level Universal Auth
  machine identity now logs in successfully; a read-only membership lookup
  confirms its `admin` organization role. Its Products section is empty, and
  a project-slug lookup for `hashpass-inference-console-pv3t` returns HTTP 403.
  Add the identity to the Secrets Management product before project-level API
  administration. No project or secret mutation has been made with this
  identity. Keep the human browser session and all credential values out of
  this process's output and tracked files.

## Browser access route (separate from CI secret transport)

The first private browser route should use Tailscale Serve, subject to the
stable-node gate below. Serve proxies the console through a dedicated internal
Docker network to a MagicDNS HTTPS name reachable inside the tailnet, and
tailnet access rules also apply to the served port. HTTPS certificates and
MagicDNS must be enabled. Do not use Tailscale Funnel. Keep the existing
`127.0.0.1:13001` binding for local diagnostics; Serve does not use the host
binding.

The current CI identity cannot provide this stable route. The deployment
helper gives it a unique `hashpass-inference-ci-<run>-<attempt>` hostname,
requests an ephemeral OIDC identity, and logs it out in job cleanup. A Serve
route on that identity would disappear at cleanup and would not provide a
stable relying-party origin. Before enabling Serve, provision a separate,
stable serving-node identity and a tailnet grant that permits only the
internal admin group to reach its HTTPS port. Record the resulting exact
`https://<machine>.<tailnet>.ts.net` origin in both the console's
`INFERENCE_CONSOLE_ORIGIN` secret and the Hashpass Links
`HASHPASS_INFERENCE_AUTH_ORIGINS` allowlist. Verify QR login and admin session
creation through that route, then verify the route fails from a device outside
the tailnet. The SDK fixture `https://inference.hash.technology` is not a
replacement for this verification.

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

Provision the stable service identity and ACL first, then set the exact
`https://<machine>.<tailnet>.ts.net` origin in the console secret and Hashpass
Links allowlist. From a separate admin device, verify the certificate, QR
login, and session creation; repeat with Tailscale disabled and confirm the
request fails. Only after these checks should a new inference-console tag be
deployed. The release workflow should check for the pre-enrolled Serve state
and configured origin, but must not create or re-enroll the long-lived serving
identity during routine CI releases.

If the tailnet cannot provide a stable serving node, the operator-only
fallback is an SSH local port forward plus a workstation TLS reverse proxy
with a locally trusted certificate and a fixed localhost HTTPS origin. That
origin must also be explicitly allowed by Hashpass Links. This fallback keeps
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

| Control | Tailscale OIDC (active) | OVH vRack private network (target) |
| --- | --- | --- |
| Network path | Ephemeral tagged Tailscale node from the self-hosted runner to the Infisical VM's tailnet address. | Private OVH network between the inference VM and Infisical VM, with the service hostname pinned to the Infisical private address. |
| Identity | GitHub OIDC is exchanged by Tailscale; GitHub OIDC is also exchanged separately by Infisical. | GitHub OIDC is still exchanged by Infisical. Only the Tailscale identity and network are removed. |
| Public ingress | No public application ingress is needed. | No public application ingress is needed. Allow only private runner-to-Infisical TCP/443. |
| Encryption | TLS to `secrets.hashpass.tech` remains enabled over the tailnet. | Keep TLS hostname/SNI verification. vRack isolation is not a replacement for TLS. |
| Main dependency | Tailscale control plane, trust credential, ACL/tag setup, and daemon operator state. | OVH vRack, private addressing, interface/route setup, OVH access controls, and firewall configuration. |
| Main operational risk | The daemon's operator state resets when the temporary node logs out; this can make a subsequent job fail before the Infisical request. | Wrong address, route, VLAN, or security group can interrupt deployment. Multi-region networks need planned non-overlapping address pools. |
| Readiness | Previously connected successfully; currently requires the temporary operator state to be reapplied before another run. | Not ready until both VMs are attached, routes and TLS are verified, and TCP/443 is restricted to the runner. |

### Recommendation

Use Tailscale to complete the first private deployment after the relying-party
origin and browser-facing private HTTPS route are verified. In parallel,
provision vRack as the alternate. Do not
switch to vRack just by changing a GitHub variable: the workflow and Ansible
host route must change together, and the network must already carry the
private traffic. The workflow rejects public or mismatched addresses and
never falls back to public DNS.

OVH documents vRack as a way to place Public Cloud instances and other OVH
resources on a private network. For multi-region deployments, plan distinct
address pools to avoid duplicate addresses. Verify that both current instances
and their regions are eligible before provisioning; if they are not, retain
Tailscale or evaluate WireGuard between the VMs. A direct public HTTPS route
with narrow source allowlists is a last resort because it leaves Infisical
reachable on a public interface.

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
   peers. Keep public ingress closed.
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
   If any guard fails, stop; do not open public DNS or ingress.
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
