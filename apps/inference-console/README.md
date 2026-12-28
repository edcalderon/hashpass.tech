# HASHPASS Inference Console

**ADMIN CONSOLE · RESTRICTED SERVICE API.** The console is for HASHPASS
administrators. Its inference API serves HASHPASS first-party applications and
individually approved partner projects with issued private credentials. There
is no customer signup or self-service access. This app has an independent
semantic version and release stream; its releases do not change the root
platform or mobile version.

The dashboard is available at <https://hash.technology/>. The landing page
uses HASHPASS sign-in; workspace access still requires a valid, verified
HASHPASS session. The `www` host redirects to the apex. Releases containing the
service API expose it at `https://hash.technology/api/v1`; it requires an active
HASHPASS-issued Bifrost virtual key.

## Restricted inference API

The service API exposes only OpenAI-compatible `GET /models` and
`POST /chat/completions` under `/api/v1`. Clients send a model alias granted to
their project. HASHPASS resolves that alias to its configured provider model,
checks that the project, grant, provider connection and key are still active,
then forwards the request to Bifrost over the private Docker network. The
client never receives the provider's OpenAI key, Bifrost's admin credential,
or access to arbitrary Bifrost paths. Bifrost enforces the per-key request and
token limits; its virtual key is configured with content logging disabled.

Operators can link the provider key already configured in Bifrost without
copying its secret into HASHPASS again. The global-admin route
`GET /api/admin/provider-connections/link?providerCode=openai` lists enabled,
unlinked provider key IDs and safe metadata. `POST` to the same route records
the chosen key and the provider-terms review reference. Creating a project
defaults to `projectKind: "first_party"`; creating a partner project requires
`projectKind: "partner"` and a `partnerApprovalReference`. Both operations
require the existing global-admin session and CSRF checks.

After an operator links the provider key, creates an active model profile,
grants it to the project, and creates a project key at
`POST /api/admin/internal-keys`, the response returns the API bearer secret
once. Store it in that service's secret manager. HASHPASS stores only a
domain-separated HMAC fingerprint, and Bifrost owns the virtual key. The
`INFERENCE_SESSION_ENCRYPTION_KEY` must stay stable across app instances;
rotating it invalidates project-key fingerprints and requires reissuing those
keys. The previous Bifrost provider credential named `inference` is an upstream provider
credential; it is not a client API key. Existing virtual keys created before
the fingerprint migration must be revoked and reissued before they can call
this API.

The production tag workflow also runs one live OpenAI smoke request after deploy.
It uses a short-lived GitHub OIDC token restricted to this repository's
`inference-production` deployment workflow. The Console verifies the token
signature and exact repository, environment, workflow file and release tag,
then creates a reserved first-party `inference-openai-smoke` scope and a
single-request Bifrost virtual key limited to the configured OpenAI model. The
Console records the exact trusted workflow principal as the machine actor; it
does not depend on a human Console session or create an administrator account.
The workflow calls the public smoke endpoint; the Console exercises
`/api/v1/models` and `/api/v1/chat/completions` through its local Next.js HTTP
listener. The Console revokes the temporary key in a cleanup
path and records safe audit metadata. The raw key and prompt are never returned
or logged. Production tag `inference-console-v0.1.25` passed a live request
through HASHPASS and Bifrost to OpenAI: 28 total tokens, about 5.2 seconds, and
successful temporary-key revocation. The v0.1.24 attempt stopped before a
completion because its Bifrost catalog preflight rejected the configured model;
v0.1.25 now lets the actual completion verify routing. This route cannot create
or administer arbitrary projects, profiles, provider keys or user sessions. The
provider connection stores a durable
terms-review reference; the workflow is recorded as the actor that creates the
connection. Root release `v1.9.252` deployed V194 before this route. The
successful v0.1.25 response required its audit write to complete; a direct
audit-row readback was not performed. The default model is
`gpt-6-luna`; set
`INFERENCE_SMOKE_MODEL_ID` in the Console's protected Infisical runtime path to
test another OpenAI model allowed by the Bifrost provider key. The smoke request
uses the actual completion result to verify model routing; it does not require
the model to appear in Bifrost's management catalog first.

This smoke is not a partner-readiness test. As of v0.1.25, source review found
two P2 API-control gaps covering model-profile limits and key-revocation
failure handling. Keep partner key issuance gated until both controls are
fixed and tested.

Client smoke check (use a small prompt and an alias returned by `/models`):

```bash
read -r -s -p 'Project API key: ' HASHPASS_INFERENCE_API_KEY && export HASHPASS_INFERENCE_API_KEY
printf '\n'
curl --fail-with-body --max-time 125 \
  https://hash.technology/api/v1/models \
  -H "Authorization: Bearer $HASHPASS_INFERENCE_API_KEY"

curl --fail-with-body --max-time 125 \
  https://hash.technology/api/v1/chat/completions \
  -H "Authorization: Bearer $HASHPASS_INFERENCE_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"model":"approved-model-alias","messages":[{"role":"user","content":"Reply with OK."}],"max_tokens":8}'
```

The chat request may use JSON or `"stream": true`. API key creation and
revocation are controlled by the admin console; model aliases are restricted
per key. The service API requires the V193 schema, a linked approved provider
connection, an active project grant, and a newly issued virtual key. The
automated deployment smoke test also requires V194 for machine-actor audit
records. The OpenAI-compatible route shape is provided by Bifrost's
[official OpenAI SDK integration](https://docs.getbifrost.ai/integrations/openai-sdk/overview).

## Release

Start from a clean `develop` checkout after the app change has merged:

```bash
pnpm run release:inference-console:patch
# or :minor / :major
```

The release command updates this app's `package.json` and `CHANGELOG.md`, creates
an app-scoped release commit and an immutable `inference-console-vX.Y.Z` tag,
then pushes `develop` and the tag to `origin` and `upstream`. Use `--dry-run` on
the script to preview a release. Pushing the tag starts
`.github/workflows/deploy-inference-console.yml`.

## VM deployment

The tag workflow builds an immutable app image and deploys the published digest
through a dedicated self-hosted GitHub Actions runner. The runner must be
registered only for this repository and must not accept untrusted pull-request
jobs. It needs Docker Compose and outbound HTTPS access to GitHub and GHCR. The
workflow installs the repository-pinned Node version from `.nvmrc` before its
OIDC smoke request, so Node need not be preinstalled on the runner. The
protected GitHub environment is the deployment boundary. The v0.1.25 tag was
accepted; the environment's current branch/tag policy and required-reviewer
setting have not been read back, so stable-production approval gating remains
unverified. The dashboard has an approved public HTTPS sign-in front door,
while workspace operations remain authenticated. The restricted bearer-key
API is deployed, and the v0.1.25
workflow made a successful bounded completion through it. That smoke proves
OpenAI routing for the reserved internal test project; it does not prove
partner onboarding, cross-project isolation, or signed-in admin/non-admin
access. Restore and verify a required reviewer before declaring stable
production.
The deploy workflow pins its external checkout and Docker Actions to verified
full commit SHAs because the build and deployment jobs handle OIDC and runtime
secret access.

The tag deploy job joins the private management network and retrieves runtime
values from Infisical with short-lived GitHub OIDC credentials. Keep these
values in a dedicated project and use separate paths for console and Bifrost
runtime settings. The identity should have no organization access, read-only
access to this project, and trust limited to this repository's protected
deployment environment and release tags. Do not reuse a local-development
Universal Auth identity for CI. Runtime files are installed on the encrypted
OVH Block Storage volume. The deploy workflow requires the runtime path to be
an exact mount on a block device separate from the boot filesystem. OVH's
managed LUKS encryption is transparent inside the guest, so a guest-level
`cryptsetup` mapping is not expected. Terraform must keep the data volume's
`encryption.enabled` setting on. The mount path, Infisical
project/environment/identity identifiers, secret paths, and OIDC audience
belong in the protected GitHub environment. Network connection settings belong
in its protected secrets. Keep the mount root root-owned and non-writable by
the runner. The runner-owned `secrets` directory is mode `0700`; CI installs
the `0600` env files there. Store the non-secret Bifrost config beneath
`runner-work/.runtime/inference-console` on the same encrypted mount, because
the runner cannot create files at the mount root.

The console env file follows `.env.example`: `INFERENCE_CONSOLE_ORIGIN`,
`HASH_PASS_LINKS_API_BASE_URL`, `HASHPASS_INFERENCE_AUTH_CLIENT_SECRET`,
`INFERENCE_DATABASE_URL`, `INFERENCE_SESSION_ENCRYPTION_KEY`, `SUPABASE_URL`,
`SUPABASE_ANON_KEY`, `HASHPASS_AUTH_ISSUER`,
`HASHPASS_AUTH_TOKEN_AUDIENCE` (use the value in `.env.example`), and
`BIFROST_ADMIN_BASE_URL`. The `/bifrost` path must provide
`BIFROST_ADMIN_USERNAME`, `BIFROST_ADMIN_PASSWORD`, and
`BIFROST_ENCRYPTION_KEY`. CI copies only the Bifrost username and password into
the console runtime file, so the console does not receive Bifrost's encryption
key. Bifrost starts with dashboard and management API authentication enabled
from its config; no setup-token or first-login bootstrap step is needed. The
The Bifrost gateway has no host-published port. The public console edge serves
its native dashboard at `https://hash.technology/bifrost/` after the edge
validates the same database-backed global-admin session used by the console.
Bifrost's own dashboard sign-in remains enabled as a second access check. The
edge proxies to the gateway's fixed address on its internal Docker network;
only the Nginx edge can reach that route. The compose service joins the
Bifrost private network and its egress network so it can call the configured
HASHPASS auth services while keeping Bifrost administration off a host-bound
port.

Create an OIDC-only Infisical machine identity for CI, separate from local
development identities. Give it read-only access to the dedicated runtime
project and set its access token TTL and max TTL to one hour. Universal Auth
lockout does not apply to this OIDC identity. For the current GitHub OIDC
subject format, set the discovery URL and issuer to
`https://token.actions.githubusercontent.com`, subject to
`repo:hashpass-tech/hashpass.tech:environment:inference-production`, and the
allowed audience to the existing `INFISICAL_OIDC_AUDIENCE` environment
variable. The workflow triggers only on app tags and the smoke verifier checks
the exact release ref. Read back the GitHub environment's allowed-tag policy
and confirm it is limited to `inference-console-v*`.
Read back the current required-reviewer setting and restore it if it is absent
before calling the deployment process stable.
Keep runtime secret files out of Git and never print their values in runner
logs. Configure these protected environment variables:
`INFISICAL_PROJECT_SLUG`,
`INFISICAL_IDENTITY_ID`, `INFISICAL_ENV_SLUG`, `INFISICAL_OIDC_AUDIENCE`,
`INFISICAL_CONSOLE_SECRET_PATH`, `INFISICAL_BIFROST_SECRET_PATH`,
`INFISICAL_HOSTNAME`, `TAILSCALE_AUTH_TAG`, and `INFERENCE_RUNTIME_ROOT`.
Configure `INFISICAL_TAILNET_IP` as a protected environment secret. Configure
`TAILSCALE_OAUTH_CLIENT_ID` and `TAILSCALE_OIDC_AUDIENCE` as protected
environment variables; Tailscale documents both as non-sensitive identifiers.
The workflow defaults to `INFISICAL_TRANSPORT=tailscale`. Its alternate
`ovh-vrack` mode is implemented but must stay disabled until both VMs are
attached to the same OVH private network, the private Infisical address and
return route are verified, and TCP/443 is restricted to the inference runner.
For that mode set `INFISICAL_TRANSPORT=ovh-vrack`,
`INFISICAL_VRACK_IP=<private IPv4>`, and
`INFISICAL_VRACK_INTERFACE=<private interface name>` in the protected
deployment environment.
The deploy job confirms the Infisical hostname resolves only to that address,
checks that the kernel route uses the named private interface, and still
validates HTTPS using the normal hostname and certificate. It never falls back
to public DNS. `tests/deploy-transport.test.mjs` exercises each transport's
configuration checks and confirms the deploy workflow routes through the same
resolver; these tests do not verify that the vRack is provisioned or reachable.
To switch the host route, apply the Ansible overlay with
`inference_infisical_transport=ovh-vrack`,
`inference_infisical_vrack_ip=<private IPv4>`, and
`inference_infisical_vrack_interface=<private interface name>`; switch both
the playbook and the GitHub environment together. To roll back, restore
`tailscale` and the tailnet IP in both places. The detailed comparison and prerequisites are in
[the private deployment security report](docs/private-deployment-security.md).
The app container remains bound to loopback. Browser access uses the public
Nginx edge at `https://hash.technology/`; `www.hash.technology` redirects to
the apex. The edge accepts only HTTP for ACME challenges and redirects, and
HTTPS for the dashboard. It applies per-IP limits to `/api/` and a stricter
limit to QR sign-in starts, then proxies the console to `127.0.0.1:13001`.
`/bifrost/` is gated by an internal Nginx auth subrequest to the console's
global-admin session guard, then proxied to the gateway's private Docker IP;
Bifrost's native sign-in is still required. The Bifrost container has no
host-published port. Tailscale Funnel remains disabled; Tailscale OIDC is
still used for CI-to-Infisical access.

Set `INFERENCE_CONSOLE_ORIGIN` in Infisical and
`HASHPASS_INFERENCE_AUTH_ORIGINS` in the Links API runtime to the exact
`https://hash.technology` origin. The landing page is public, while workspace
data and actions require a valid HASHPASS session and the configured access
grant. Keep every unauthorized identity denied. The public origin is enabled
with Route 53, the OVH 80/443 security-group rules, the TLS certificate, Nginx
rate limits, and an external reachability check in place. The tag workflow
fails before rollout if the Infisical origin is not the exact public origin,
then verifies the landing page, tagged health version, and QR sign-in start
over HTTPS.
The sign-in screen offers QR approval or a browser fallback. Both reuse the
same short-lived PKCE challenge; the fallback opens the HASHPASS web app's
`/auth/connect/` route with the public challenge ID, then keeps polling the
same challenge. It does not place a token, verifier, or binding secret in the
URL. The trailing slash is required so the static web host preserves the
challenge query.
The installer creates `hashpass-inference-console-ingress`, an internal
network shared only by the console and the separate Serve sidecar; the app
Compose file reuses it as an external network. The public browser path is
Nginx → `127.0.0.1:13001` → the console. The private Tailscale Serve route
remains separately available to authorized operators through its loopback
relay and is not the public relying-party origin. The Serve node never joins
the Bifrost network, and the console's host binding remains loopback-only. The
Bifrost dashboard is served at same-origin `/bifrost/` only after an internal
Nginx auth subrequest validates the console's global-admin session; Bifrost's
own dashboard authentication remains enabled. The edge forwards to the
gateway's private Docker address, and neither the dashboard nor Bifrost has a
host-published port. Install the
operator-only sidecar manifest with
`ops/self-hosted/inference-relay/install-private-serve-manifest.sh`; it does
not start a container or enroll a node. The installed `bootstrap.sh` helper
prompts for a one-use tagged auth key without echo, holds it in a root-only
temporary file under `/run`, waits for Tailscale and Serve configuration, then
recreates the container without the file so the consumed key is removed from
container metadata. The Serve sidecar has no host ports and no host network
mode; the loopback relay connects to the console over the internal Docker
network, avoiding the Infisical edge's existing host TCP/443 listener. Apply
the matching tag, group, and TCP/443 grant from
`packages/infra/infisical/tailscale/policy.hujson` through the reviewed tailnet
policy before enrollment. This is a separate optional private operator route;
it does not set or replace the public browser origin. Verify the stable node,
private certificate, and Serve ACL before using it. The public
`https://hash.technology` origin is configured independently, and admin access
must still pass HASHPASS authentication and the global-admin grant.

To create the bootstrap key, open **Tailscale Admin → Settings → Keys →
Generate auth key**. Use a **one-off** key (leave reusable off), leave
**Ephemeral** off, select only `tag:inference-console-serve`, and set a short
auth-key expiry such as one day. If device approval is enabled for the tailnet,
select **Pre-approved** for this explicitly authorized server. Generate and
copy the key, then paste it only into the hidden prompt from the bootstrap
command below. Do not put it in shell history, `.env`, GitHub settings, or chat.
This is a standard Tailscale one-off auth key, not a Tailnet Lock pre-signed
key. Tailscale revokes one-off auth keys after use; the enrolled server's
persistent node state is kept separately on the encrypted runtime volume.

If bootstrap reports `requested tags [tag:inference-console-serve] are invalid
or not permitted`, fix the active tailnet policy before retrying. In **Access
controls → JSON editor**, merge the `groups`, `tagOwners`, Serve TCP/443 grant,
and Serve-specific allow/deny tests from
`packages/infra/infisical/tailscale/policy.hujson` into the existing policy;
preserve the other tailnet rules. The auth-key creator must be a member of the
owner group. The candidate policy maps `tag:inference-console-serve` to the
narrower `group:inference-console-admins`. After saving and confirming the tag
owner in **Definitions → Tags**, generate a new one-off key if the prior key is
shown as used or revoked. This error is a tailnet policy rejection, not a TLS,
Serve, or Infisical-origin failure.

Historical sign-in verification from 2026-12-28 (`inference-console-v0.1.21`):
the tag built and deployed. Its GitHub
public-reachability job passed the landing page, parsed footer version,
anti-framing headers, tagged `/api/health` version, and QR sign-in start. Direct
HTTPS checks confirmed the live footer and health endpoint both report
v0.1.21. Headless Chromium confirmed the minimal auth view shows QR and browser
sign-in, and that browser continuation reaches the existing HASHPASS approval
route with the same challenge. An unauthenticated GET to `/api/admin/overview`
returned 401. Authenticated admin approval and signed-in non-admin denial still
need an end-to-end operator check.

The public route is `https://hash.technology/` through the Nginx overlay in
`packages/infra/vm-baseline/ansible/inference-dashboard-public.yml`. Only
TCP/80 and TCP/443 are public on the OVH security group. TLS private keys live
on the encrypted runtime volume, Nginx rate-limits public API requests, and
the renewal timer reloads Nginx after successful certificate renewal.
The edge sends `X-Frame-Options: DENY` and a CSP `frame-ancestors 'none'`
policy. The tag workflow parses the footer version and requires both
headers, the footer version, the health version, and QR sign-in start to pass
before it reports success.
Tailscale Serve remains a separate, non-Funnel private route. The tag workflow
also runs a GitHub-hosted public check that requires the landing page, exact
tagged version in the footer and `/api/health`, anti-framing headers, and a
successful public QR sign-in start; a
successful private container health check alone is not a successful
deployment.

### One-time Infisical and GitHub setup

1. In the dedicated Infisical runtime project, open **Access Control → Machine
   Identities → Add machine identity**. Create `inference-console-github-actions`
   with the project-level **Viewer** role. The project must contain only
   inference runtime secrets because Viewer can read the project secrets.
2. Infisical adds Universal Auth by default when you create an identity in the
   UI. In the identity's **Authentication** section, remove Universal Auth and
   add **OIDC Auth**; do not create a Universal Auth client secret. Set both
   **OIDC Discovery URL** and **Issuer** to
   `https://token.actions.githubusercontent.com`, the subject to
   `repo:hashpass-tech/hashpass.tech:environment:inference-production`, and the
   **Audiences** field to the value of the existing GitHub environment
   variable `INFISICAL_OIDC_AUDIENCE`. Leave the CA certificate and optional
   claims empty. Set **Access Token TTL** and **Access Token Max TTL** to one
   hour. This is the Infisical audience; it is separate from the Tailscale
   audience used by the private network step.
3. In GitHub, open **Settings → Environments → inference-production → Variables**
   and add `INFISICAL_PROJECT_SLUG`, `INFISICAL_IDENTITY_ID`, and
   `INFISICAL_ENV_SLUG`. In Infisical, find the project slug under the project
   **Administration → Settings**. On that project's Settings page, inspect
   **Project environments** and copy the slug for the exact environment that
   holds the runtime secrets. Use the slug, not the display name; do not assume
   `prod` unless that is the actual slug. Copy the identity ID from the machine
   identity details. These are identifiers, not credentials. The other
   required values are already listed above.
4. In the same GitHub environment, add the public Tailscale values as
   `TAILSCALE_OAUTH_CLIENT_ID` and `TAILSCALE_OIDC_AUDIENCE` variables. The
   audience must be exactly `api.tailscale.com/<client ID>`. Read back the
   environment protection rules and confirm it permits only
   `inference-console-v*` tags. Confirm the required reviewer is configured;
   restore it if absent before stable production. OIDC trust, identity checks,
   encrypted-volume guards, anti-framing headers, and the public
   reachability/version check remain enforced by the workflow.

See Infisical's [GitHub Actions OIDC setup guide](https://infisical.com/blog/github-actions-secrets)
for the machine identity flow. The repo's deployment workflow additionally
checks the encrypted runtime mount, secret paths, and required secret names
without printing secret values.

### Programmatic Infisical administration

Do not promote the GitHub deployment identity: it remains project Viewer and
OIDC-only so CI can read runtime values but cannot change secrets or access
control. For deliberate local API administration, create a separate project
machine identity named `inference-console-infisical-maintainer`, assign the
least-privilege project role that can edit secrets (Member on this isolated
project), and enable Universal Auth with a short-lived client secret. Store
that one-time secret in the workstation keyring; never in `.env`, repository
files, workflow variables, or terminal history. Keep its access limited to
this project and delete/revoke it after the setup window. Use the existing
human admin UI for machine-identity/project-role administration if the
Infisical plan or role permissions do not allow the scoped machine identity to
create folders. This identity is not a global organization admin.

The old user token in local configuration still fails signature verification
on this instance. A separate organization-level Universal Auth machine
identity named `admin` logs in successfully and has the organization `admin`
role. Keep its identity UUID (`INFISCAL_MACHINE_ADMIN_ID`) separate from its
Universal Auth Client ID and client secret
(`INFISCAL_MACHINE_ADMIN_CLIENT_ID` and
`INFISCAL_MACHINE_ADMIN_CLIENT_SECRET`). The identity now has the
Secrets Management product **Member** role. Read-only lookups of
`hashpass-inference-console-pv3t` and its machine-identity memberships return
HTTP 200. Its write permissions have not been verified. Keep the global
identity limited to one-time bootstrap work; remove unrelated product grants
if they were added only for this setup. Keep the
`inference-console-github-actions` identity OIDC-only and project Viewer.

The `inference-production` GitHub environment is configured for project
`hashpass-inference-console-pv3t`, environment `prod`, the `/inference-console`
and `/bifrost` paths. Version
`inference-console-v0.1.25` is deployed; image build, private deploy, both
Infisical OIDC reads, live OpenAI routing, temporary-key revocation, and public
landing/version checks passed. The first successful deployment needed a 15-minute Tailscale
daemon-operator grant; cleanup revoked the grant and cleared its rollback
timer. The
non-secret Bifrost config stays in the runner-writable directory on the
encrypted volume, while the mount root remains protected. A complete HASHPASS
approval/session, identity-denial check, and restoration of the GitHub
required-reviewer gate remain open.
Never use a placeholder or public origin, and never print client secrets,
tokens, or secret values.

### Troubleshooting the Tailscale OIDC connection

If the deploy stops while connecting to the private tailnet, open **Tailscale
Admin → Access controls → Trust credentials**, find the GitHub Actions OIDC
credential, and inspect its latest token-exchange error. The generic CLI error
is intentionally not enough to identify a claim mismatch. Check that the
credential trusts `https://token.actions.githubusercontent.com`, matches the
GitHub job's repository and `inference-production` environment subject, and
uses the Tailscale-generated audience `api.tailscale.com/<client ID>` for that
credential as `TAILSCALE_OIDC_AUDIENCE`. The workflow asks GitHub for this
audience and passes the resulting ID token to Tailscale; it is separate from
`INFISICAL_OIDC_AUDIENCE`. For node registration,
the credential needs the `auth_keys` scope, and the tag passed in
`TAILSCALE_AUTH_TAG` must exactly match the tag selected on the federated
credential. Do not put the OIDC token or any credential value in issue comments
or logs. See Tailscale's [workload identity federation guide](https://tailscale.com/docs/features/workload-identity-federation)
for token-exchange diagnostics and scope requirements. If the error is
`checkprefs access denied`, enable the short-lived Tailscale operator grant for
the self-hosted runner service account before rerunning the job. The current
daemon's logout resets that grant; keep an automatic expiry armed and clear
the grant after the run.

Each deployment checks `/api/health` locally and requires the response version
to match the tag. A release tag is rejected if its package version differs or
if the tagged commit is not reachable from `origin/develop`. The job removes
its temporary secret exports and logs out the ephemeral Tailscale OIDC node
when it finishes. Final runtime secret files remain mode `0600` under the
dedicated runner account on the encrypted data volume.

The OVH runner host must be bootstrapped with
`packages/infra/vm-baseline/ansible/inference-runtime-bootstrap.yml` before a
tag deployment. The playbook requires the mounted data volume, configures both
Docker and containerd to store state there, installs the signed Docker and
Tailscale packages, gives only `inference-runner` access to the Tailscale
daemon, and pins the private Infisical hostname to its Tailscale IP. The
workflow uses GitHub OIDC with the system Tailscale daemon and does not need
sudo or Node.js on the runner. Python 3 on the Debian host handles the
short-lived OIDC token exchange.
