# HashPass Links API

Backend service for **HashPass Auth**: passwordless, QR-code login. A browser
(currently `apps/web-app` / hashpass.club) starts a login challenge, the
HashPass mobile app scans and approves it under the user's own session, and
the browser exchanges the resulting one-time code for a real HashPass
session.

This package is intentionally its own service, separate from the main
`api.hashpass.tech` (Expo Router) API — see "Why a separate service?" below.

## Status: Auth-QR login, QR links, and public attending artwork links

Phase 1 is the auth-QR login flow, end to end, on real infra (Lambda + API
Gateway, real Supabase-backed sessions).

Phase 2 — "HashPass Links": custom/dynamic QR links an admin creates for an
event or campaign, with full lifecycle administration (create, edit,
pause/resume, archive) and scan tracking — is now live too (2026-08-15), as
part of `.agents/active/task-panel-web-club-events-qr.md`. It's consumed by
`apps/web-app`'s `/panel/qr` section via `@hashpass-tech/sdk`'s `QrLinksClient`
(`client.qrLinks`). See "Routes" below for the live route table; there are
no more Phase-2 stub routes.

The attending artwork flow publishes a user-generated image only after Cap
proof-of-work verification. It creates an opaque `/a/:token` page with Open
Graph/Twitter metadata and a hosted PNG preview; links expire after 90 days.
An email address is optional, used only for delivery, and is never stored.
Email delivery requires the optional `NODEMAILER_*` settings below.

Still outstanding for Phase 2: real end-to-end verification against a live
(non-fake) Supabase project and a deployed Lambda (this service's own tests
only exercise the code against the in-memory fake Supabase client, see
"Testing" below), and the multi-domain cutover itself (see "Multi-domain
cutover" below — Terraform is wired up, but each domain's `enable_*` flag
is still deliberately deferred until its DNS is confirmed live).

## Why a separate service?

`apps/web-app` (hashpass.club) is a **static export** — no server, deployed
as static files. Adding auth here the way `apps/mobile-app`'s API routes
work (Expo Router + Lambda) isn't an option without turning `apps/web-app`
into a standalone Next.js server, which would need entirely new
infrastructure this repo doesn't have. Instead, this service is its own
small Lambda + API Gateway pair, modeled on the existing
`packages/infra/terraform/modules/aws_expo_router_api` pattern (the same
module, actually — see the Terraform section below), and `apps/web-app`
calls it over plain HTTP via `@hashpass-tech/sdk`'s `AuthQrClient`. `apps/web-app`
itself stays 100% static.

## Architecture

```
apps/web-app (hashpass.club, static)      apps/mobile-app
  SignInModal.tsx                            auth-qr-approve.tsx
  @hashpass-tech/sdk AuthQrClient                  @hashpass-tech/sdk AuthQrClient
        │  create / poll / exchange                 │  respond (approve/deny)
        ▼                                            ▼
  ┌─────────────────────────────────────────────────────────┐
  │  packages/hashpass-links-api  (this package)             │
  │  lambda/index.ts  -> src/router.ts -> src/routes/auth-qr │
  │  Supabase (challenges, sessions)                         │
  └─────────────────────────────────────────────────────────┘
```

Route handlers (`src/routes/auth-qr.ts`) and their crypto primitives
(`@hashpass/backend`'s `auth-qr/challenge.ts`, `auth-qr/session.ts`) are
Web-standard `Request`/`Response` based, framework-agnostic, and unit-tested
directly (`src/router.test.ts`) without needing a real Lambda or database —
see "Testing" below.

## Local dev

```bash
pnpm --filter @hashpass/hashpass-links-api run build   # typecheck (tsc --noEmit)
pnpm --filter @hashpass/hashpass-links-api run test     # tsx --test, no live DB needed
```

To exercise the service as a real HTTP server locally:

```bash
SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... pnpm --filter @hashpass/hashpass-links-api run dev
# -> http://localhost:8788 (PORT env var to override)
```

`dev-server.ts` wraps `handleRequest` from `src/router.ts` in a plain Node
`http.createServer`, echoing CORS headers the same way `lambda/index.ts`
does in production. Point `apps/web-app`'s
`NEXT_PUBLIC_LINKS_API_BASE_URL` (and `apps/mobile-app`'s
`EXPO_PUBLIC_LINKS_API_BASE_URL`, for the approve side) at that URL for
local end-to-end testing. Requires the `V079__hashpass_links_dynamic_qr.sql`
and `V159__attending_artwork_shares.sql` migrations to have been applied to whichever Supabase project you point it
at (`node packages/tools/scripts/migrate-tenant-db.mjs --profile=core-development --groups=hashpass-auth-qr`
for the shared dev database).

To build the actual Lambda deployment artifact:

```bash
./packages/tools/scripts/package-hashpass-links-lambda.sh
# -> hashpass-links-api-lambda.zip at the repo root
```

This runs `esbuild` (`build:lambda` in `package.json`) to bundle
`lambda/index.ts` into a single-file CJS `dist-lambda/index.js` that already
inlines its dependencies, then zips just that one file — no `node_modules`
install step, unlike the Expo Router API's packaging script.

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `SUPABASE_URL` | yes | Admin Supabase client (`src/server.ts`'s `adminDb()`) |
| `SUPABASE_SERVICE_ROLE_KEY` | yes | Same — service-role key, never exposed to clients |
| `HASHPASS_INFERENCE_AUTH_ORIGINS` | required to enable the inference-console relying party | Comma-separated exact HTTPS browser origins; each entry must match the console's `INFERENCE_CONSOLE_ORIGIN` (no path, query, fragment, credentials, or trailing slash). Keep the list limited to verified internal console origins; add the public dashboard origin only while its authenticated Nginx edge and request limits are active. |
| `PUBLIC_ARTWORK_SHARE_ORIGIN` | no | Branded origin for public artwork pages (for example `https://hpass.id`); defaults to the API request origin |
| `CORS_ALLOW_ORIGINS` | no | Comma-separated extra allowed origins, added to the built-in default list (`lambda/index.ts`'s `DEFAULT_CORS_ALLOWED_ORIGINS`: `hashpass.club`, `hashpass.link`, `localhost:3000`) |
| `NODEMAILER_HOST` | no | SMTP host for optional artwork-link email delivery (primary transactional sender) |
| `NODEMAILER_PORT` | no | SMTP port (defaults to 587; port 465 uses implicit TLS) |
| `NODEMAILER_USER` | no | SMTP username |
| `NODEMAILER_PASS` | no | SMTP password; pass only through protected Terraform inputs |
| `NODEMAILER_FROM` | no | Verified sender email address |
| `NODEMAILER_HOST_UPDATES` / `NODEMAILER_PORT_UPDATES` / `NODEMAILER_USER_UPDATES` / `NODEMAILER_PASS_UPDATES` / `NODEMAILER_FROM_UPDATES` | no | Complete Hostinger updates-mailbox configuration used as a fallback when the primary transactional sender is not provisioned |
| `QR_ANALYTICS_SECRET` | no, but recommended | HMAC secret (32+ chars) `logScan()` in `src/routes/qr-links.ts` passes to `anonymizeVisitor()` to hash a scanning visitor's IP. Missing it doesn't break the redirect — every scan just collapses into one `'unconfigured'` visitor bucket instead of being individually anonymized-and-distinguished, so scan *counts* stay correct but per-visitor uniqueness doesn't. Rotate periodically; `anonymizeVisitor` itself already rotates the hash monthly so old and new hashes for the same visitor can't be correlated. |

The `qrUrl` returned by `POST /api/v1/auth/qr/challenges` is built from the
origin of the incoming request itself (`new URL(request.url).origin`), not
an env var — so it's always wherever this service is actually reachable
(the raw invoke URL pre-cutover, the real custom domain after), and can't
drift out of sync the way a separate `HASHPASS_LINK_ORIGIN` default could.

Consumers (`apps/web-app`, `apps/mobile-app`) point at this service via
their own `NEXT_PUBLIC_LINKS_API_BASE_URL` / `EXPO_PUBLIC_LINKS_API_BASE_URL`
— see each app's `.env.example`. Neither has a stable default yet (see
"hashpass.link cutover" below).

## Routes

| Method | Path | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/health` | none | Liveness check |
| `POST` | `/api/v1/attending-artworks` | Cap token | Publishes a PNG and optionally emails its public link |
| `GET` | `/a/:token` | opaque public token | Open Graph page for a public event artwork; expires after 90 days |
| `GET` | `/a/:token/image` | opaque public token | Serves the hosted PNG preview through the first-party share origin |
| `POST` | `/api/v1/auth/qr/challenges` | none | Browser starts a login attempt (PKCE `codeChallenge` in, `qrUrl`/`state`/`binding` out) |
| `GET` | `/api/v1/auth/qr/challenges/:id` | `x-hashpass-binding` header + `state` | Browser polls for the mobile app's decision |
| `POST` | `/api/v1/auth/qr/challenges/:id/approve` | bearer token (app's own session) | Mobile app approves/denies, called under the user's own authenticated session |
| `POST` | `/api/v1/auth/qr/exchange` | `x-hashpass-binding` header | Browser trades the one-time authorization code + PKCE verifier for a real session |
| `GET` | `/q/:slug` | none | Public QR redirect — 302s to the link's destination (with campaign UTM params merged in) and logs a scan event; 404 if the slug is unknown, paused, archived, or expired |
| `GET` | `/w/:network/:chain/:address` | none | Public non-custodial wallet-share redirect to the chain explorer for a validated public receiving address; no wallet secrets are accepted or stored |

| `GET` | `/api/v1/qr-links` | bearer token | Lists every QR link the caller owns |
| `POST` | `/api/v1/qr-links` | bearer token | Creates a new QR link owned by the caller |
| `GET` | `/api/v1/qr-links/:id` | bearer token, owner-only | Fetches one QR link |
| `PATCH` | `/api/v1/qr-links/:id` | bearer token, owner-only | Edits a QR link's fields, or transitions its status (`active`/`paused`/`archived`) |
| `GET` | `/api/v1/qr-links/:id/analytics` | bearer token, owner-only | Scan counts and device/bot breakdown over the trailing 30 days |

Published event artwork returns `shareUrl` and `imageUrl` values on the public
Links API origin, using `/a/:token` for the Open Graph page and
`/a/:token/image` for the first-party image proxy. This keeps shared artwork
links independent of tenant host routing.

Security properties, in one place since they're spread across a few files:
opaque/random/single-use/short-lived challenge IDs and codes
(`@hashpass/backend`'s `auth-qr/challenge.ts`, 180s TTL), browser-session
binding via an explicit opaque secret (see note below), explicit mobile-app
approval (never auto-approved), PKCE (`code_challenge`/`code_verifier`,
timing-safe comparison), and atomic single-use consumption at both the
approve and exchange steps (conditional `.eq('status', ...)` updates that
also check whether a row actually came back, not just the absence of an
error — see the comments on `approveChallenge`/`exchangeChallenge` in
`src/routes/auth-qr.ts` for the exact races these close, and
`src/router.test.ts`'s "concurrent exchange attempts" test for a real
demonstration that exactly one of two simultaneous exchanges wins).

**Why a header instead of a cookie:** the binding secret used to be an
`HttpOnly` cookie, but `hashpass.club` (browser) and `hashpass.link` (this
API) are different registrable domains, making it a *third-party* cookie —
and third-party cookie blocking (on by default in Safari, increasingly
elsewhere) operates independently of the `SameSite` attribute. A `SameSite`
fix alone does not make a blocked third-party cookie get sent; the browser
just never stores or attaches it, so the first poll would silently 401 for
a large and growing share of real users. Carrying the same opaque secret as
an explicit header instead sidesteps browser cookie policy entirely — the
SDK receives it directly in the create-challenge response body and sends it
back explicitly on every subsequent call (see `packages/sdk/src/auth-qr/client.ts`).

### QR link lifecycle

The `qr-links` routes (`src/routes/qr-links.ts`) build on pieces that
already existed and were already tested before Phase 2 went live: schema
(`qr_links`, `qr_scan_events`, `qr_link_audit_events` tables, in
`db/migrations/V079__hashpass_links_dynamic_qr.sql`), validation
(`@hashpass/backend`'s `qr-links/validation.ts` — destination SSRF
allowlisting, QR visual-config contrast/quiet-zone checks), and privacy-
conscious scan analytics (`@hashpass/backend`'s `analytics/privacy.ts` —
`anonymizeVisitor`'s monthly-rotating HMAC visitor hash, never the raw IP,
and `classifyAgent`'s bot/device detection).

A create/update writes a `qr_link_audit_events` row (actor, before/after
summary) the same way the auth-QR routes write `qr_auth_events`. The public
redirect (`GET /q/:slug`) never authenticates and never fails the redirect
itself because of a scan-logging error — `redirectQrLink()` awaits
`logScan()` but swallows its errors, since a real visitor waiting on the
redirect must never see an analytics hiccup as a broken QR code. Every
campaign field set on the link (`campaign.source`/`medium`/`campaign`/
`term`/`content`) gets merged into the destination as `utm_*` query params
on every redirect.

## Testing

`src/router.test.ts` drives the full challenge → approve → exchange sequence
(including expiry, deny, sequential replay, and a genuine concurrent-race
case); `src/routes/qr-links.test.ts` drives create/list/get/update/analytics
plus the public redirect (including the SSRF destination guard, owner-only
access, a paused link 404ing without logging a scan, and campaign UTM
merging on redirect) — both against a fake in-memory Supabase client
(`src/test-utils/fake-supabase-client.ts`), injected via
`setAdminDbForTesting()` in `src/server.ts`. No real Supabase project or
network access is needed to run these tests. `@hashpass/backend`'s own
`tsx --test` suite separately covers the crypto primitives, destination
validation, and visitor-anonymization logic in isolation.

## Terraform

### Legacy printed invite QR codes

`https://invite.hashpass.app/?code=9899` routes through this service and
returns an uncached 302 to HashPass registration. After the email address is
verified, the app returns to the pass wallet and redeems the code through an
authenticated, event-scoped Business-invitation RPC. Only the validated code
is forwarded; arbitrary redirect parameters are ignored. Other invite codes
use the same route. This records URL opens, including shared-link clicks, not
independently verified camera scans.

`9899` is a public campaign entry code, not a login credential or proof of
identity. It grants the Blockchain Summit Latam Colombia 2026 Business tier
only to a verified HashPass account, only once per account, and never reduces
an existing VIP entitlement.
Use a long, individually issued code or an email-scoped event-account grant
for a limited or high-value invitation.

Apply `db/migrations/V092__invite_scan_events.sql` to the database used by
the production links Lambda, then deploy the tested Lambda bundle. Finally,
enable `enable_invite_domain` in the links Terraform stack. The existing
extra-domain module provisions the TLS certificate, API mapping and Route 53
A/AAAA aliases in the `hashpass.app` zone. Use the `hashpass` AWS profile and
the repository's private account identity check before applying changes.
Do not point the domain directly at the static Club site: that bypasses tracking.

Each coded GET waits for a database acknowledgement (up to three seconds).
Database failures return an uncached 503 with Retry-After and emit the fixed
`invite_scan_persistence_failed` log marker without private request data.
HEAD, prefetch and requests without a code do not create events. Recognized
bots are classified separately. No IPs, cookies, referrers or raw user agents
are stored. Counts measure visits, not unique people; retries and repeated
opens can produce multiple events. Human classification is a user-agent
heuristic, not proof of a real person.

The table is private: only backend/service-role access is granted, with RLS
enabled and no end-user policies. Administrators can query counts in SQL:

```sql
SELECT invite_code,
       count(*) AS total_opens,
       count(*) FILTER (WHERE bot_classification = 'human') AS human_opens,
       count(*) FILTER (WHERE bot_classification = 'bot') AS bot_opens,
       min(scanned_at) AS first_recorded_open,
       max(scanned_at) AS last_recorded_open
FROM public.invite_scan_events
WHERE invite_code = '9899'
GROUP BY invite_code;
```

Tracking begins at deployment. Do not label a missing row as zero historical
scans: earlier opens can only be recovered from retained historical logs.
On 2026-09-10 the invite hostname returned NXDOMAIN, so requests during that
DNS outage could not reach the HTTP service and cannot be recovered here.

`packages/infra/terraform/stacks/hashpass-links-api` stands up dev + prod
Lambda + API Gateway pairs, reusing the existing generic
`packages/infra/terraform/modules/aws_expo_router_api` module (it's not
actually Expo-specific — just Lambda + HTTP API Gateway + an optional custom
domain — so this service reuses it directly rather than duplicating it).

```bash
cd packages/infra/terraform/stacks/hashpass-links-api
cp terraform.tfvars.example terraform.tfvars   # fill in real Supabase values
terraform init
terraform plan
```

### Multi-domain cutover: hpass.id, hashpass.link, hashp.link

Three public domains front this same service — one Lambda, one API Gateway,
one `qr_links` table, no per-domain analytics split, since `/q/:slug`'s
redirect logic never inspects which host a request arrived on:

| Domain | Role | Wiring |
|---|---|---|
| `hpass.id` | Primary short-link/QR domain | `enable_hpass_id_domain` in `hashpass-links-api`, additive `aws_apigatewayv2_extra_domain` module |
| `hashpass.link` | Explicit/trust-oriented alias | `enable_custom_domain` + `domain_name.prod`, the stack's own first-class `aws_expo_router_api` domain |
| `hashp.link` | Defensive alias | `enable_hashp_link_domain`, same additive module as hpass.id |

`hashpass.link`'s Route53 hosted zone is confirmed live and authoritative —
its `enable_custom_domain` flag can be flipped `true` freely. `hpass.id` and
`hashp.link` are both registered at Spaceship but need their nameservers
manually pointed at the zones created in `packages/infra/terraform/stacks/hashpass-dns`
(that stack's `name_servers` output has the 4 values for each) before their
own `enable_*_domain` flags can be flipped — flipping either before that NS
cutover has propagated will hang on ACM DNS validation and eventually time
out (non-destructive; just re-apply once `dig NS <domain>` matches the
zone's own NS set). Until a given domain's flag is `true`, this stack's
Lambda + API Gateway are still reachable at their default
`*.execute-api.<region>.amazonaws.com` invoke URL — enough to validate the
whole flow end-to-end without touching any DNS record. Point
`apps/web-app`/`apps/mobile-app`'s `*_LINKS_API_BASE_URL` env vars at
whichever origin (invoke URL or, once verified, `https://hpass.id`) should
be the one new links/QR codes actually get generated against — see
`links_api_base_urls` and `extra_domain_base_urls` in the stack's outputs.
