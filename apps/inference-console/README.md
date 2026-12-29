# HASHPASS Inference Console

**ADMIN CONSOLE · RESTRICTED SERVICE API.** The console is for HASHPASS
administrators and, after explicit enablement, approved project managers. Its
inference API serves HASHPASS first-party applications and individually
approved partner projects with issued private credentials. There is no public
self-signup. Partner access requires a project-scoped account created by a
global administrator and explicit feature enablement. The v0.1.26 application
is deployed. A credential-free live project sign-in check returned HTTP 503
with the message that sign-in is not enabled, so partner onboarding is
currently disabled in production. This app has an independent semantic
version and release stream; its releases do not change the root platform or
mobile version.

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
keys. The previous Bifrost provider credential named `inference` is an upstream
provider credential; it is not a client API key. Existing virtual keys created
before the fingerprint migration must be revoked and reissued before they can
call this API.

### Project accounts and MCP

The Console provides global-admin management for project accounts at
`/api/admin/project-accounts` and a project-only key surface at
`/api/project/keys`, backed by the project-scoped account guard. Project
accounts attach to one approved partner project, use scrypt password hashes,
receive an eight-hour absolute and thirty-minute idle session, and must change
the initial password before key or MCP access. The Console generates a
high-entropy temporary password and shows it once after creation or admin reset;
it is never written to `.env` or stored in plaintext. Admins can list active,
suspended, and deleted account records, assign a temporary password, set or
change the recovery email, send a one-time reset link, suspend accounts, and
delete them. A reset link expires after 30 minutes and can be used once. Reset
completion revokes browser sessions and MCP tokens. Login and reset requests
are throttled by keyed identifier/source-address pairs, and reset requests give
the same response for existing and unknown usernames or emails. Project API
keys are project credentials and stay active until explicitly revoked,
including after an account reset, suspension, or deletion.

Reset email delivery uses `NODEMAILER_HOST`, `NODEMAILER_PORT`,
`NODEMAILER_USER`, `NODEMAILER_PASS`, and `NODEMAILER_FROM` from the Console
runtime. Use an approved transactional SMTP sender; `NODEMAILER_PASS` must stay
in the deployment secret store. Recovery emails are unique across active and
suspended project accounts. Reset tokens are stored only as SHA-256 hashes.

Partner account creation, sign-in, and MCP access are disabled by default.
`INFERENCE_PARTNER_ACCOUNTS_ENABLED=true` is the explicit global switch for all
partner projects. A narrower rollout can leave it false and set
`INFERENCE_PARTNER_ACCOUNT_PROJECT_SLUGS` to a comma-separated project allowlist.
The production deploy currently allows only `a-quant`; account and key routes
still require the project to be active, approved, and scoped to that project.
There is no anonymous guest account or public self-signup.

The Streamable HTTP MCP endpoint is `/api/mcp`. Its OAuth authorization server
uses dynamic public-client registration, exact HTTPS or loopback redirect URI
matching, authorization code with S256 PKCE, one-use five-minute codes, and
one-hour opaque access tokens stored only as hashes. It supports project-scoped
`inference.models.list`, `inference.keys.list`, `inference.keys.create`, and
`inference.keys.revoke` tools. The protected-resource and authorization-server
metadata endpoints are under `/.well-known/`. It issues no refresh tokens.
Project key management derives scope from the authenticated project session or
OAuth token; a caller-supplied project ID cannot change the project boundary.
Public client registration receives a dedicated 5-requests-per-minute source
address limit at the public Nginx edge, in addition to the shared API limit.
This edge change is included in root release `v1.9.253`; a live `429` response
has not been verified. Project-manager key creation is capped at 60 requests
per minute and 100,000 tokens per minute per Bifrost key. Feature enablement
does not replace project grants or these platform caps.

The production tag workflow runs one live OpenAI smoke request after deploy. It
uses a short-lived GitHub OIDC token restricted to this repository's
`inference-production` deployment workflow. The Console verifies the token
signature and exact repository, environment, workflow file and release tag,
then creates its reserved first-party `hashpass-inference-ci-smoke` project,
separate from user-managed projects, and a single-request Bifrost virtual key
limited to the configured OpenAI model. The
Console records the exact trusted workflow principal as the machine actor; it
does not depend on a human Console session or create an administrator account.
The workflow calls the public smoke endpoint; the Console exercises
`/api/v1/models` and `/api/v1/chat/completions` through its local Next.js HTTP
listener. The Console revokes the temporary key in a cleanup path and records
safe audit metadata. The raw key and prompt are never returned or logged.

Production tag `inference-console-v0.1.26` passed a bounded live request through
HASHPASS and Bifrost to OpenAI, and temporary-key cleanup succeeded. This
verifies the reserved first-party route; it does not verify partner onboarding
or tenant isolation. The smoke route cannot create or administer arbitrary
projects, profiles, provider keys or user sessions. The provider connection
stores a durable terms-review reference; the workflow is recorded as the actor
that creates the connection. Root release `v1.9.253` is also deployed. The
successful response required its audit write to complete; a direct audit-row
readback was not performed. The default model is
`gpt-6-luna`; set `INFERENCE_SMOKE_MODEL_ID` in the Console's protected
Infisical runtime path to test another OpenAI model allowed by the Bifrost
provider key. The smoke request uses the actual completion result to verify
model routing; it does not require the model to appear in Bifrost's management
catalog first.

This smoke is not a partner-readiness test. Release v0.1.26 includes
request-time model-profile limits, fail-closed retryable key revocation,
database-clock session timestamp handling with bounded skew tolerance, and the
legacy MCP initialization compatibility fix. The partner-account sign-in gate
currently returns 503. Tenant isolation, signed-in admin/non-admin behavior,
and partner rate-limit responses have not been verified live.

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

Production deployment is automated from an app release tag. The workflow checks
that the tag version matches the app version and that its commit is on
`develop`, builds on a GitHub-hosted runner, and deploys the published image by
digest from a dedicated self-hosted runner. GitHub OIDC supplies short-lived
access for the deployment. Detailed infrastructure identifiers and operator
commands belong in an access-controlled runbook, not this public README.

Production app tag `inference-console-v0.1.26` is deployed. Its image build,
deployment, public reachability checks, live bounded OpenAI completion, and
temporary-key cleanup passed. It only verifies the reserved first-party route;
partner onboarding, cross-project isolation, and signed-in admin/non-admin
behavior remain unverified. Root release `v1.9.253` is deployed as well.

The 2026-12-28 production settings readback found that the deployment
environment allows app release tags matching `inference-console-v*`, but has no
required reviewer. The active repository tag ruleset does not cover these
app-specific tags. The workflow's version and ancestry checks remain active,
but a deployment reviewer and matching tag protection are needed before
calling production approval-gated.

The Console's Docker image runs as a non-root user. The edge terminates HTTPS,
applies request and connection limits, and gates the Bifrost dashboard through
the Console admin session. Unauthenticated Bifrost access is checked during
deployment. Bifrost content logging is disabled; operational metadata logging
is retained for 30 days.

### Security review status

The v0.1.26 release includes model-profile limits, fail-closed retryable
key-revocation handling, database-clock session timestamp handling with bounded
skew tolerance, and the MCP legacy-initialization fix. These controls shipped,
but partner-specific live behavior remains unverified. The production
partner-account sign-in route returned 503 with the disabled message, and no
partner account or credentials were created. The raw runtime flag was not read
back. A temporary smoke key also has no automatic expiry after an abrupt
process stop.

The infrastructure review found additional hardening work around explicit
container restrictions, HSTS duration, and digest-pinning the Node base image.
See the [public security status](docs/security-status.md) for the current
findings and verification scope. The report excludes hostnames, project
identifiers, secret paths, IP addresses, and private network layout.

### Release operator checks

Before the next production deploy:

1. Configure a required reviewer on the production deployment environment.
2. Extend the active tag ruleset to protect inference-console release tags from
   deletion and update.
3. Confirm the dedicated deployment runner accepts only trusted production
   jobs. Docker-capable self-hosted runners have host-level privilege.
4. After deployment, verify the exact app version, unauthenticated admin
   denial, a small live completion, and temporary-key cleanup.
5. Track signed-in admin/non-admin authorization, cross-project isolation,
   rate-limit responses, audit readback, and backup/recovery checks separately.

Keep credentials and private deployment identifiers in approved access-controlled
systems. Never add them to public documentation or logs.
