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

The current main-branch deployment workflow also runs one live OpenAI smoke request after deploy.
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
or logged. The separately versioned production tag
`inference-console-v0.1.25` passed a live request through HASHPASS and Bifrost
to OpenAI: 28 total tokens, about 5.2 seconds, and successful temporary-key
revocation. The main branch at this PR's base has app package version 0.1.23;
the v0.1.25 production result is historical evidence for that separately
deployed tag, not a run of the main-branch package snapshot. The v0.1.24 attempt
stopped before a completion because its Bifrost catalog preflight rejected the
configured model; v0.1.25 removed that preflight dependency. This route cannot create
or administer arbitrary projects, profiles, provider keys or user sessions. The
provider connection stores a durable
terms-review reference; the workflow is recorded as the actor that creates the
connection. Root release `v1.9.252` deployed V194 before this route. The
successful v0.1.25 response required its audit write to complete; a direct
audit-row readback was not performed. The default model is
`gpt-6-luna`; the supported optional `INFERENCE_SMOKE_MODEL_ID` setting can
select another OpenAI model allowed by the Bifrost provider key. The smoke request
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

Production deployment is automated from an app release tag. The workflow checks
that the tag version matches the app version and that its commit is on
`develop`, builds on a GitHub-hosted runner, and deploys the published image by
digest from a dedicated self-hosted runner. GitHub OIDC supplies short-lived
access for the deployment. Detailed infrastructure identifiers and operator
commands belong in an access-controlled runbook, not this public README.

Production app tag `inference-console-v0.1.25` is deployed. Its image build,
deployment, public reachability checks, live bounded OpenAI completion, and
temporary-key cleanup passed. The live smoke returned 28 total tokens in about
5.2 seconds. The main branch at this PR's base still has app package version
0.1.23, so this production result belongs to the separately deployed v0.1.25
tag. The smoke verifies the reserved first-party route; partner onboarding,
cross-project isolation, and signed-in admin/non-admin behavior remain
unverified.

The 2026-12-28 production settings readback found that the deployment
environment allows app release tags matching `inference-console-v*`, but has
no required reviewer. The active repository tag ruleset does not cover these
app-specific tags. The workflow's version and ancestry checks remain active,
but a deployment reviewer and matching tag protection are needed before
calling production approval-gated.

The Console's Docker image runs as a non-root user. The edge terminates HTTPS,
applies request and connection limits, and gates the Bifrost dashboard through
the Console admin session. Unauthenticated Bifrost access is checked during
deployment. Bifrost content logging is disabled; operational metadata logging
is retained for 30 days.

### Security review status

Source review found two P2 API-control gaps covering model-profile limits and
key-revocation failure handling. Keep partner key issuance gated until both
controls are fixed and tested. A temporary smoke key also has no automatic
expiry after an abrupt process stop.

The infrastructure review found additional hardening work around explicit
container restrictions, HSTS duration, and digest-pinning the Node base image.
See the [public security status](docs/security-status.md) for the
current findings and verification scope. The report excludes hostnames,
project identifiers, secret paths, IP addresses, and private network layout.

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
