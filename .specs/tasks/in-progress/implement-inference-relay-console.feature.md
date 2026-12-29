---
title: Implement a standalone Hashpass inference relay console
---

## Initial User Prompt

now we need to cratf a proper stand alone app, for the admin panel of the inference relay system, where need to we public sign only sign wiht hashpass is enable so any user can autengicate with hashpass account , edward@hashpass.app need to be global andin of the platform , any other can enter but these will be a freemiun aproach only few request per free user then we need to cratf a fair tier system for each request, or suscritpion model, in the admin panel the global admin can cratf model profiles conect more privier torue a aminirotuter fecade admin all users, etc, the user view can check what available model are select whyci model to use generate api keys admin request and mintorir status of their request etc..

The later product correction in this task supersedes the customer/freemium wording in this original prompt: the MVP is an internal superadmin console only, labeled `INTERNAL USE ONLY · NOT FOR CUSTOMER OR COMMERCIAL USE`.

## Description

Build a standalone, server-backed Hashpass Inference admin console for internal use on the shared CPU-only OVH host tracked in GitHub #667. The MVP is restricted to the verified global administrator and has no customer-facing dashboard, self-service sign-up, free tier, public key issuance, or commercial inference offering. The current product direction is one centrally administered provider subscription for internal Hashpass projects when that provider explicitly permits server-side multi-project use; later, users may bring their own subscriptions through supported per-user authorization. Internal-only labeling does not grant provider permission. Until the provider-specific terms or written agreement and Bifrost auth path are verified, use provider API/business credentials or permitted service accounts and keep consumer-subscription connectors disabled.

The console lets the global administrator manage Hashpass-side provider metadata, model profile records, internal projects, policy records, and audit history, and inspect safe Bifrost health/model/key/usage metadata. Provider credentials and internal virtual-key configuration are written through the server-only Bifrost management API. Hashpass stores safe metadata only; a newly created internal Bifrost key is returned to the admin once and never persisted by Hashpass. It is an administrative control surface, not a user product. Every app page and operator guide must show `INTERNAL USE ONLY · NOT FOR CUSTOMER OR COMMERCIAL USE`.

The TypeScript control plane and Bifrost Go gateway remain separate services and authorization surfaces on the existing d2-4 host. Bifrost inference and management ports bind only to the private container network/loopback; no public ingress is part of this MVP. Hashpass browser sessions cannot access provider credentials or Bifrost management secrets.

### Gateway decision

| Candidate | MVP fit | Decision |
|---|---|---|
| Bifrost | Go gateway with OpenAI-compatible APIs, provider routing/fallbacks, virtual keys, budgets, and rate limits; Apache 2.0. OSS runtime state is single-node oriented. | **Choose for the MVP.** Keep it as the request data plane and integrate it through a server-only TypeScript BFF. |
| LiteLLM | Broad provider support, OpenAI-compatible proxy, virtual-key spend budgets, teams, and rate limiting; Python runtime with a Rust core and MIT-licensed non-enterprise content. | Viable alternative if Bifrost proves insufficient, but it is not the selected runtime. |
| Sub2API | Its stated core purpose is distributing quotas from AI product subscriptions through platform-generated API keys and multi-account scheduling. | **Do not use as a workaround.** Its README warns that use may violate Anthropic's terms; it does not establish provider authorization for our central internal subscription model. |

Keep the TypeScript console and PostgreSQL as the Hashpass-owned control plane and durable admin/audit store. Do not treat that PostgreSQL instance as Bifrost OSS's shared runtime state: run one Bifrost OSS node only. Bifrost's provider configuration, virtual keys, and runtime governance remain under Bifrost's single-node persistence/runtime model. Valkey is for optional exact-match cache/vector-store use only; PostgreSQL remains authoritative for Hashpass admin records, and Valkey is not a quota ledger or provider credential store.

The MVP uses only Bifrost OSS features verified for this deployment: virtual keys, provider/model filtering, key/provider budgets and rate limits, provider routing/fallbacks, and OpenAI-compatible inference. Bifrost's documented OAuth key configuration supports OAuth-minted provider credentials for compatible upstreams, but does not provide a generic consumer-subscription pool; specific passthrough flows do not establish permission to share a central account across projects. Do not depend on Bifrost Enterprise-only identity federation, data-access controls, clustering, customer/team hierarchy, or secret-manager integrations. Keep direct response caching disabled until an internal app sends a scope-specific cache key; never enable semantic embeddings before payload handling and privacy are reviewed.

For a narrow technical evaluation, Bifrost's per-user Claude Code subscription passthrough may be exercised through the opt-in loopback-only SSH tunnel overlay documented in `ops/self-hosted/inference-relay/README.md`. Each caller authenticates in their own Claude Code client and supplies a narrow Bifrost virtual key; the console does not ingest or store the provider token. This does not permit a centrally shared account, Sub2API quota pooling, generic Anthropic SDK use, or ChatGPT subscription routing. A live provider request remains gated on documented provider authorization for this exact caller and deployment use.

## Product rules

### Identity, roles, and project boundaries

- Hashpass is the only console sign-in method. Only the persisted global-admin subject can enter the MVP. Register the app with exact origins/redirects, dedicated audience/scopes, and an approval prompt that names the app and origin.
- The relying-party client is pre-registered and operator-controlled. Do not use dynamic client registration, wildcard origins, or caller-supplied display names. Bind PKCE/state/nonce to the registered client ID, exact redirect/origin, dedicated audience, and requested scopes. Resolve the mobile approval name and origin from that trusted registration.
- Keep the authorization-code/PKCE exchange on the server. Validate the trusted Hashpass/Supabase token's issuer, signature or trusted user lookup, configured token audience, expiry, and stable `(iss, sub)`. Separately validate the registered Inference relying-party audience and scopes against the one-time server-bound client challenge, and persist that client/audience/scope context in the session; do not assume the Supabase JWT itself carries the relying-party audience or scopes. Require server-confirmed email verification for owner bootstrap. The browser receives only an opaque server-session cookie, never Hashpass access/refresh tokens in JavaScript.
- Use a Secure, HttpOnly, SameSite=Lax, host-only session cookie and server-side session storage. Require CSRF protection and same-origin checks on mutations. Sessions expire after 30 minutes idle or 8 hours absolute. Revalidate Hashpass session state on sensitive mutations and at least every 5 minutes; use back-channel invalidation if the identity issuer supports it. Do not promise immediate upstream account-revocation propagation without such a signal.
- The browser cannot set its user ID, email, role, plan, project, or provider identity.
- Do not create personal projects, customer memberships, free-plan assignments, user API keys, or customer sessions in the MVP. Persist the verified admin identity and internal project/configuration records only.
- Bootstrap `edward@hashpass.app` as global administrator only after Hashpass provides a verified identity. Use a database compare-and-set/unique singleton grant so only one verified `(iss, sub)` can claim it; audit the grant. If the grant exists for another subject, fail closed. Email equality alone never grants admin access on later requests.
- Keep inference-admin authority independent from existing broad platform admin roles. Any other Hashpass identity must be denied by the BFF and receive no console session.
- The admin can register internal projects/scopes for future Hashpass applications, but those records do not enable customer sign-in, customer access, customer API keys, or external usage in this MVP.

### Internal admin experience

- Every authenticated page shows the internal-only and non-commercial-use banner.
- The dashboard shows Bifrost, PostgreSQL, and Valkey health, configured providers/models, recent safe request metadata, and admin actions. Prompt content, provider secrets, authorization headers, and raw API keys are excluded from ordinary logs and views; the one-time internal key is the only deliberate display exception.
- The admin can add/revoke approved provider connections, configure provider-neutral model aliases and allowed internal scopes, create/revoke internal Bifrost virtual keys with provider/model allowlists and request/token rate limits, manage internal access, and review usage and audit events.
- The console never creates customer accounts or user API keys. If an internal Bifrost virtual key is created, show it once to the admin and store only Bifrost's safe metadata in Hashpass records; do not build an external key management flow.
- BYOK credential entry is write-only. A connector is enabled only for an approved provider API credential or explicitly permitted authorization flow. Do not accept or pool consumer subscription sessions by default.
- Show provider-reported upstream spend separately from internal usage/quota. The MVP does not charge money, sell model access, or advertise subscription plans.

### Global administration

- Providers: configure Bifrost provider connections through its private management API. Accept only provider-issued API credentials for the MVP after a manual terms review; forward them only to Bifrost and never persist or return them from Hashpass.
- Model profiles: map safe public aliases to Bifrost providers/models and configure internal scope grants and request bounds. Provider identifiers and credentials remain server-side.
- Bifrost governance: create/revoke internal virtual keys with deny-by-default provider/model/key allowlists and request/token rate limits, plus safe usage visibility through supported Bifrost OSS features. Budget mutation and gateway routing/failover configuration remain in the private Bifrost admin surface. No customer or paid tier model is activated.
- Internal projects/scopes: register which internal Hashpass applications may use which aliases and map them to Bifrost virtual keys. These records do not grant access to arbitrary Hashpass users.
- Operations: show provider/model health, Bifrost usage aggregates and safe virtual-key metadata, plus append-only Hashpass admin audit entries. Bifrost remains authoritative for gateway limits and usage. Each Hashpass audit event includes actor, action, target and time; it excludes prompts, keys, credentials and authorization headers.

### Gateway behavior and provider policy

- Bifrost owns OpenAI-compatible inference, provider routing/fallback, virtual-key validation, request/token limits, and provider usage reporting. The Hashpass app must not ship a second custom inference proxy.
- Keep Bifrost on one OSS node for this MVP. Do not depend on OSS multi-node state synchronization or treat PostgreSQL as a shared Bifrost state bus. Persist the Bifrost data/config volume; PostgreSQL is Hashpass control-plane state; Valkey is cache only.
- The internal BFF maps admin-approved aliases/scopes and calls Bifrost management APIs using a server-only credential. The browser cannot reach Bifrost management routes or receive the Bifrost admin credential.
- No consumer subscription OAuth/session pooling, subscription quota distribution, end-user relay keys, or external inference access. A provider connector is enabled only when the provider permits that credential and gateway use; an internal-use banner does not change provider terms.
- Keep the initial d2-4 host within a configurable ceiling of 8 simultaneous upstream requests/streams using an enforced Bifrost/runtime or reverse-proxy limit. Reject excess work with a retryable overload response and `Retry-After`; do not keep an unbounded queue. Bound request bodies and timeouts, and monitor memory/CPU/socket pressure.

## Technical architecture

- Add `apps/inference-console` as a distinct server-rendered Next.js workspace app. Do not modify the static-exported HashPass Club app into a dynamic admin app.
- Run Bifrost OSS as the separate Go data-plane service. Bind its inference and management routes only on loopback/private container networking. The Hashpass BFF is the only path from the admin browser to Bifrost management APIs.
- Follow the existing pnpm workspace and app conventions. Use `@hashpass/ui/tokens` and `@hashpass/ui/primitives`; read `DESIGN.md` and relevant production Storybook stories before UI changes.
- Generalize the existing Hashpass QR/PKCE flow for a pre-registered relying party and server-side code exchange. Current QR naming is HashPass Club-specific and current Better Auth OAuth scopes are MCP-oriented; neither is a generic inference-console identity contract. The mobile approval must show “Hashpass Inference” and its registered origin. Do not reuse open MCP dynamic client registration.
- Store Hashpass admin identity, internal project/scope mappings, connector approval metadata, and audit history in the existing managed Hashpass PostgreSQL service under a dedicated `inference_relay` schema and restricted DB role. Do not run production PostgreSQL on d2-4.
- Bifrost OSS owns its gateway configuration and governance state in its own persistent single-node runtime store. Do not attempt to synchronize multiple Bifrost OSS instances through PostgreSQL. Use Valkey only for optional cache/vector-store support; never for durable audit or quota ledger state.
- Provider credentials are managed through Bifrost's supported write-only management path and injected or encrypted by the gateway. The browser never receives provider credentials or Bifrost management credentials. A new internal virtual-key value is returned to the global admin once for secure storage. Exclude prompt text, key values, auth headers and provider secrets from Hashpass logs.
- Define separate deployable services/configuration for console and data plane. CI builds pinned artifacts; deploy only after #667's host identity, hardening, backup/restore plan, and DNS/TLS prerequisites are verified. Do not change DNS or public host ingress as part of this app task.

```mermaid
flowchart LR
  H[Hashpass identity / consent] -->|registered SSO, admin only| C[TypeScript admin console and BFF]
  B[Admin browser] -->|opaque secure session| C
  I[Internal Hashpass services only] -->|internal Bifrost virtual key /v1| R[Bifrost OSS Go gateway]
  C --> D[(Managed Postgres: Hashpass control-plane records)]
  C -->|private management API + server secret| R
  R -->|approved BYOK credential| P[Provider API allowed by provider terms]
  R -. optional direct cache .-> V[(Valkey)]
```

The console owns Hashpass admin sessions, internal project records, connector approval workflow, and audit history. Bifrost owns gateway configuration, virtual keys, provider routing, limits, and inference requests. The services communicate over a private network; PostgreSQL and Valkey have separate, explicit roles.

## In-scope delivery slices

1. **Foundation and SSO:** app package, pre-registered relying-party identity and approval, server-side code exchange and opaque secure session, persisted admin role, compare-and-set global-admin bootstrap, dedicated database schema/role and migrations.
2. **Internal control plane:** admin-only dashboard, internal project/scope records, Bifrost connection adapter, connector policy, and audit history.
3. **Bifrost runtime:** pinned Bifrost OSS container, private-only ports, persistent data volume, single-node constraint, gateway admin integration, and optional Valkey cache wiring.
4. **Admin operations:** provider connections/health, model aliases, Bifrost virtual keys and limits, internal project access, usage/health views, and audit trail.
5. **Runtime/deployment:** independent services, internal-only ports, reverse-proxy contract, health endpoints and rollback notes for the existing OVH d2-4.

## Implementation Process

### Step 1: Add Hashpass relying-party sign-in and session foundation [CRITICAL] [IMPLEMENTED; REVIEW PENDING]

Expected output:

- Dedicated registered Hashpass Inference client metadata with exact redirects/origins, audience, scopes, and trusted display name/origin.
- Server-side PKCE exchange and BFF session support in `apps/inference-console`; Hashpass tokens never enter browser JavaScript.
- Hashpass mobile approval UI displays only registration-derived app identity and origin.
- Issuer/session validation, session expiry/revalidation, CSRF/origin protections, and fail-closed owner bootstrap contract.

Success criteria: state/nonce and PKCE binding reject mismatch/replay; the console validates the issuer token claims and separately enforces registered client audience/scopes from the consumed challenge; a user gets an opaque secure session bound to that client context; only the first verified owner subject can claim global admin and the grant is audited.

#### Verification (critical; panel of two judges, threshold 4.5/5)

Review identity trust boundaries, token exposure, relying-party registration, replay controls, session invalidation, and atomic admin bootstrap. Do not rely on unverified browser claims.

### Step 2: Add durable internal control-plane records and project scopes [CRITICAL] [IMPLEMENTED; REVIEW PENDING]

Expected output:

- Portable migration(s) under the repository's active `db/migrations` flow for admin role, internal project/scope records, connector approval metadata, and audit.
- Dedicated `inference_relay` schema and restricted admin-console DB role using the existing managed Hashpass PostgreSQL service.
- Server-side contracts for global-admin-managed internal projects, aliases, connector policy, and audit history.
- Atomic one-time admin bootstrap and append-only admin audit records. Gateway usage and limits remain in Bifrost; no Hashpass quota or credit ledger is created.

Success criteria: only the persisted global administrator can mutate internal control-plane records, migration changes are additive, owner bootstrap is unique/audited, and no customer identity, personal project, user key, free plan, quota ledger, or reservation is created. No host-local database is introduced.

#### Verification (critical; panel of two judges, threshold 4.5/5)

Review admin-boundary enforcement, schema ownership, constraints, migration compatibility, audit writes and least-privilege roles. No production migration is applied in this task.

### Step 3: Re-scope the console to internal superadmin only [IMPLEMENTED; REVIEW PENDING]

Expected output:

- Server-rendered admin-only console with an internal/non-commercial-use banner and no customer signup, user dashboard, free tier, personal project, or customer key endpoints.
- Hashpass SSO accepts only the persisted global-admin subject; all other identities are denied before session creation.
- UI uses Hashpass design tokens/primitives and exposes only internal configuration and operational status.

Success criteria: other Hashpass accounts receive no session or admin data; there are no reachable customer routes; no browser access to provider/control secrets.

#### Verification (single judge, threshold 4.0/5)

Review page/API wiring, design-system use, loading/empty/denied states, accessibility, and secret handling.

### Step 4: Integrate the Bifrost OSS Go gateway [CRITICAL] [PARTIAL; PRIVATE RUNTIME SCAFFOLD ONLY]

Expected output:

- Pinned Bifrost OSS gateway service with OpenAI-compatible `/v1` routes, provider routing, streaming, virtual keys, budgets/rate limits, persistent single-node state, and internal-only network binding.
- TypeScript server adapter for private Bifrost management APIs; no second custom inference proxy.
- Optional Valkey cache service behind a Compose profile. Bifrost vector-store and cache plugins are disabled until scope-specific cache keys and payload privacy are reviewed.

The runtime scaffold now places Bifrost behind a private Nginx gateway with an aggregate eight-active-request/stream limit, a retryable HTTP 429 plus `Retry-After: 1`, no queue, no direct Bifrost host port, and an internal-only backend network. The console's private Docker network reaches the gateway alias rather than Bifrost directly. `GET /health` bypasses the cap so deployment readiness remains observable during saturation. No inference route is exposed by the Hashpass app in this MVP.

Remaining before the step is complete: deploy the pinned single-node runtime and verify persistence, provider routing, and the eighth/ninth concurrent requests against the exact deployed image. No inference route is exposed by the Hashpass app in this MVP.

#### Verification (critical; panel of two judges, threshold 4.5/5)

Review Bifrost OSS versus Enterprise feature boundaries, private management API authentication, provider credential policy, single-node persistence/restart behavior, Valkey cache role, and bounded resource use.

### Step 5: Build Bifrost-backed internal administration [PARTIAL; PROVIDER AND INTERNAL KEY WRITES IMPLEMENTED; REVIEW PENDING]

Expected output:

- Admin pages/actions for safe provider metadata, model profile records, internal project scopes and policy grants, Bifrost health/model/virtual-key metadata, usage, and audit history.
- Server-only Bifrost management client with provider API-key create/list/revoke and internal virtual-key create/revoke operations. Provider secrets are forwarded to Bifrost and never persisted or returned by Hashpass. A newly minted internal Bifrost value is shown to the global admin once and never stored by Hashpass.
- Internal virtual keys are created deny-by-default with explicit provider, provider-key, and exact-model allowlists drawn only from active internal project grants. Request and token per-minute limits are set at Bifrost. Revocation deletes the Bifrost key and marks its safe Hashpass binding revoked.
- Visible internal-only/non-commercial-use label and provider-terms gate on every credential connection.

Success criteria: every Hashpass mutation requires persisted global-admin authority and emits an audit event. Provider credentials and raw Bifrost virtual keys remain owned by Bifrost. Hashpass scope/profile grants become enforceable for internal calls only through the explicit Bifrost virtual-key allowlists. No public inference endpoint is wired by this console. Remaining work includes review and verification, Bifrost budget mutations if needed, and the Step 4/6 runtime/deployment gates.

#### Verification (single judge, threshold 4.0/5)

Review admin authorization on every server action, provider credential lifecycle, project grant boundaries, plan safety, and audit completeness/redaction.

### Step 6: Package services and prepare gated OVH rollout [RUNTIME SCAFFOLD ONLY; DEPLOYMENT GATES PENDING]

Expected output:

- Separate pinned runtime configuration for the TypeScript console/BFF, Bifrost OSS Go gateway, PostgreSQL control-plane connection, and optional Valkey cache, with health/readiness behavior and internal-only service ports.
- Deployment/rollback notes, resource and DB connection limits, backup/restore ownership, and reverse-proxy routing contract for the existing d2-4.

Success criteria: service processes are independently deployable and the API is not opened publicly. The rollout checklist requires #667 host identity, hardening, database recovery, and DNS/TLS prerequisites before any public exposure.

#### Verification (single judge, threshold 4.0/5)

Review reproducibility, service separation, secret injection, 8-stream cap, health/rollback documentation, and absence of DNS or public-ingress mutation.

### Parallelization and dependencies

Critical path: Step 1 → Step 2 → Step 3 → Step 4 → Step 5 → Step 6. Keep the console BFF and Bifrost as separate processes even when they share the host. Do not put provider credentials into UI fixtures, local storage, or screenshots. Do not open public inference ingress in this MVP.

## Verification plan

Review the finished implementation against these end-to-end scenarios before calling it ready for production traffic:

1. Only the verified global-admin subject completes sign-in; a different Hashpass identity receives a denied response and no console session.
2. The one-time owner bootstrap is audited and cannot be repeated or claimed by a different subject.
3. Bifrost inference and management routes are private; the TypeScript BFF uses server-only management credentials and the browser cannot reach those routes.
4. Provider aliases, connections, Bifrost virtual keys, limits, and usage are visible to the admin without revealing provider secrets or existing raw gateway credentials; a newly created internal key is disclosed once for secure storage.
5. Only provider-approved BYOK credentials/flows can be configured; consumer subscription quota pooling is unavailable.
6. Bifrost single-node restart/persistence behavior, optional Valkey cache behavior, 8-stream capacity ceiling, PostgreSQL backup ownership, and private routing are reviewed against #667 before exposure.

These are acceptance scenarios; they do not authorize changing DNS, exposing public ingress, or running a production provider call until the #667 prerequisites are verified.

## Definition of Done (Task Level)

- [ ] All acceptance criteria are represented by implemented server and UI behavior.
- [ ] Only the verified global-admin subject can create a console session; other Hashpass accounts are denied.
- [ ] No customer login, customer key issuance, free tier, freemium workflow, or commercial offering is exposed.
- [ ] Provider credentials and Bifrost management secrets are never returned to the browser or normal reads/logs; new internal virtual keys are shown once and never stored by Hashpass.
- [ ] Console and Bifrost are separate services with the documented internal policy contract.
- [ ] Bifrost OSS runs as one node; PostgreSQL is Hashpass control-plane storage; Valkey is optional cache only.
- [ ] The deployment package targets the existing CPU-only OVH host and leaves DNS/public ingress untouched.
- [ ] The rollout documentation names the required #667 host, database recovery, and DNS/TLS gates.

## Out of scope for this task

- GPU/model hosting or local inference.
- Extra OVH instances or public DNS/registrar/TLS cutover; tracked in #667 and must be verified separately.
- Payment checkout, invoice collection, tax calculation, committed prices, or pooling consumer subscriptions.
- Customer-facing dashboards, customer API keys, free/freemium tiers, payments, or commercial inference access.
- Pooling or distributing third-party subscription quotas.
- A public provider-admin interface, prompt storage/analytics, or secret recovery after creation.

## Acceptance criteria

1. A pre-registered Hashpass Inference client completes server-side PKCE with state/nonce validation and replay rejection. The server validates issuer-token signature or trusted user lookup, configured token audience, expiry and `(iss, sub)`, then separately verifies the registered client audience/scopes bound to the consumed challenge before creating a Secure/HttpOnly/SameSite session. No access/refresh tokens are exposed to browser JavaScript.
2. Only the persisted global administrator can create a console session; all other Hashpass identities are denied before session insertion.
3. A one-time atomic bootstrap grants global admin only to the first qualifying verified `edward@hashpass.app` subject and records it in audit history; conflicting subjects fail closed and no later email-only check grants access.
4. Admin-only pages expose internal project scopes, provider metadata, model profile and grant records, safe Bifrost virtual-key metadata, health, usage, and audit state; no customer-facing routes or freemium language are served.
5. Bifrost is the sole inference data plane, supports the selected OpenAI-compatible routes/streaming, and is bound privately with server-only management authentication.
6. Provider connection is blocked unless the credential method and gateway use are permitted by the provider. A centrally administered subscription remains disabled until provider permission, supported Bifrost auth, ownership, refresh/revocation, and isolation have been reviewed; later BYO flows must keep each user's traffic on their own provider account. No consumer subscription token pool is implemented.
7. No customer billing, paid plan, or commercial inference access is claimed. The service carries the internal-use/non-commercial-use label.
8. Console, Bifrost, PostgreSQL, and Valkey (if enabled) have separate roles; Bifrost OSS stays single-node, PostgreSQL is Hashpass control-plane storage, and Valkey is cache only.
9. The d2-4 upstream concurrency cap is 8 with retryable overload; no GPU, public ingress, DNS mutation, or extra compute is included.

## Implementation dependencies and risks

- The current web app is statically exported and Club-branded; a new server-backed workspace app and distinct deployment path are required.
- Auth QR implementation and mobile approval UX currently use a hard-coded relying-party name. Any new client needs exact redirect/origin registration and visible request identity to prevent phishing.
- Hashpass account/session invalidation must propagate by back-channel logout or bounded server-side revalidation (at most five minutes); a local session cookie alone is insufficient to claim upstream revocation.
- The current broad user-role model must not implicitly grant relay admin. Initial owner bootstrap should be auditable and idempotent.
- Bifrost OSS keeps critical runtime state in a single node; this MVP must not depend on multi-node shared state or treat its local runtime store as Hashpass PostgreSQL.
- Provider adapters and terms differ. Keep connector approval metadata, allow only documented provider credential/authorization classes, and enable a connector only after its auth flow and terms are reviewed.
- Current internal subscription preference is not proof of permission. Bifrost's client-credentials/JWT-bearer provider OAuth config and specific OAuth passthrough paths do not automatically cover a shared consumer subscription or a general multi-account pool. Record the provider-specific written basis and test the exact pinned version before enabling any such connector.
- Valkey cache availability must never change gateway authorization, audit completeness, or project scope enforcement.
- Provider rate cards and payment processor are outside the MVP. Do not fabricate customer prices or activate tiers.
- #667 notes host hardening and public ingress prerequisites are still pending; the console build alone does not mean the public endpoint is ready.
- QR-start creates upstream challenges before authentication. Apply a trusted ingress rate limit to `POST /api/auth/qr/start` before exposing the console; do not trust browser-supplied forwarding headers as client identity.
- The console can now write/revoke provider API keys and create/revoke scoped internal Bifrost virtual keys. The one-time raw internal key is intentionally returned only at creation. Hashpass scope/profile records alone do not create an inference route; no app data plane or public endpoint is implemented.
- Release/deployment gate: the current `infra-deploy` workflow deploys the main Expo Router API, not `packages/hashpass-links-api`. The existing `AWS_WEB_PIPELINE_ROLE_ARN` policy is scoped to the main API Lambdas. The new relying-party and auth-QR metadata routes are not deployed until a separate Links API deploy path and a least-privilege role for its dev/prod Lambda functions are provisioned and health-checked. Do not describe the QR routes or console as deployed from the root release alone.

## Tracking

- GitHub implementation issue: [#668](https://github.com/hashpass-tech/hashpass.tech/issues/668), related to shared relay infrastructure [#667](https://github.com/hashpass-tech/hashpass.tech/issues/667), under epic #455.

## Architecture references

- [Bifrost OSS repository and Apache 2.0 license](https://github.com/maximhq/bifrost)
- [Bifrost provider OAuth key configuration](https://docs.getbifrost.ai/api-reference/providers/create-a-key-for-a-provider)
- [Bifrost Claude Code OAuth passthrough status and multi-account pool gap](https://github.com/maximhq/bifrost/issues/1390)
- [Bifrost virtual keys](https://docs.getbifrost.ai/features/governance/virtual-keys)
- [Bifrost budget and limits, including OSS single-node limits](https://docs.getbifrost.ai/features/governance/budget-and-limits)
- [Bifrost Enterprise feature boundaries](https://docs.getbifrost.ai/enterprise/overview)
- [Bifrost direct and semantic cache behavior with Redis/Valkey](https://docs.getbifrost.ai/features/semantic-caching)
- [LiteLLM repository and license](https://github.com/BerriAI/litellm), [virtual-key budgets](https://github.com/BerriAI/litellm-docs/blob/main/docs/proxy/key_budgets.md)
- [Sub2API repository: subscription-quota distribution model](https://github.com/infometa/sub2api)
- [OpenAI Sign in with ChatGPT terms](https://openai.com/policies/sign-in-with-chatgpt-terms/)
- [Anthropic consumer terms](https://www.anthropic.com/legal/consumer-terms)
- [Valkey introduction](https://valkey.io/topics/introduction/)
