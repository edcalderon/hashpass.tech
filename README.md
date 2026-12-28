<p align="center">
  <img src="apps/web-app/public/logo-full-hashpass-black-cyan.svg" alt="HASHPASS" width="420" />
</p>

<p align="center">
  <img alt="Monorepo" src="https://img.shields.io/badge/monorepo-pnpm%20%2B%20Turborepo-111827?style=flat-square" />
  <img alt="Apps" src="https://img.shields.io/badge/apps-mobile%20%2B%20web-0ea5e9?style=flat-square" />
  <img alt="Docs" src="https://img.shields.io/badge/docs-Docusaurus-3b82f6?style=flat-square" />
  <img alt="Tracked version" src="https://img.shields.io/github/v/tag/hashpass-tech/hashpass.tech?label=tracked%20version&style=flat-square&color=0ea5e9&sort=semver" />
  <a href="https://codecov.io/gh/hashpass-tech/hashpass.tech">
    <img alt="Coverage" src="https://codecov.io/gh/hashpass-tech/hashpass.tech/branch/main/graph/badge.svg" />
  </a>
  <img alt="Release" src="https://img.shields.io/badge/release-patch-8b5cf6?style=flat-square" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.8.3-3178c6?style=flat-square&logo=typescript&logoColor=white" />
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-22.22.0%2B-339933?style=flat-square&logo=node.js&logoColor=white" />
  <img alt="PRs welcome" src="https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square" />
</p>

<p align="center">
  HASHPASS is the active monorepo for the mobile product, the new <code>hashpass.club</code> web app, shared UI, docs, and deployment tooling.
</p>

## 📋 Latest Changes (v1.9.251)

### Bug Fixes

* **ci:** exclude OVH baseline from AWS infra deploy ([e3edb98](https://github.com/hashpass-tech/hashpass.tech/commit/e3edb980b17e8917fa519e4c85644d828c4a1858))
* **inference-console:** accept GitHub OIDC endpoint hosts ([8057ec2](https://github.com/hashpass-tech/hashpass.tech/commit/8057ec25bb58f3d4503471c3ab94e78b046c37bc))
* **inference-console:** bootstrap private deployment runner ([6835d12](https://github.com/hashpass-tech/hashpass.tech/commit/6835d12220d211dc38a534df519dc3486622ea32))
* **inference-console:** clarify volume guard failures ([1b4b2dc](https://github.com/hashpass-tech/hashpass.tech/commit/1b4b2dcd43e9d2027eb51c9c27a11535243681a5))
* **inference-console:** classify Tailscale failures safely ([5fb7c97](https://github.com/hashpass-tech/hashpass.tech/commit/5fb7c971fbbb3a58f0496c1656ceb2042d7b2c28))
* **inference-console:** diagnose tailscale oidc claims ([2548585](https://github.com/hashpass-tech/hashpass.tech/commit/254858546473915dc0f96e3d4cd289d638b2a99b))
* **inference-console:** distinguish tailscale access failures ([cb090f1](https://github.com/hashpass-tech/hashpass.tech/commit/cb090f17dc8e89689a346a8a1a892720f63fb21b))
* **inference-console:** harden private secret deployment ([f22865c](https://github.com/hashpass-tech/hashpass.tech/commit/f22865cbd75be67dab23b4417c96b0d9e84799bb))
* **inference-console:** keep Bifrost config under runner workspace ([0656546](https://github.com/hashpass-tech/hashpass.tech/commit/06565465070bb837be8cfb8b00122018b17b8fbf))
* **inference-console:** parse rendered version footer in deploy check ([8b61c6c](https://github.com/hashpass-tech/hashpass.tech/commit/8b61c6caad599403314f3ce79dc69d4bf98b109a))
* **inference-console:** parse runtime device id reliably ([14115c6](https://github.com/hashpass-tech/hashpass.tech/commit/14115c6bdd61ee2f87bd64e4f669da8023cb8268))
* **inference-console:** probe private gateway health ([5135e3b](https://github.com/hashpass-tech/hashpass.tech/commit/5135e3b31c99b6bcfc0afd1189cbc2ed946fa6cf))
* **inference-console:** publish branded dashboard and verify QR origin ([74b1b4a](https://github.com/hashpass-tech/hashpass.tech/commit/74b1b4ae9dd4111820976028695bb541a04837d4))
* **inference-console:** reject malformed auth cookies ([2be1852](https://github.com/hashpass-tech/hashpass.tech/commit/2be1852f429664f00c386521e1d3b68099317811))
* **inference-console:** remove runner Node dependency ([d8f25de](https://github.com/hashpass-tech/hashpass.tech/commit/d8f25de31c55095517fad98259c6a72cd54e7e10))
* **inference-console:** report Serve bootstrap failure cause ([2a83c7a](https://github.com/hashpass-tech/hashpass.tech/commit/2a83c7a45f459769fc1d653e7a7e8eb6c4601604))
* **inference-console:** require isolated runtime storage ([133d26b](https://github.com/hashpass-tech/hashpass.tech/commit/133d26bcc42d0dc12cea78f83bcc21102dfb1e42))
* **inference-console:** trim Docker build context ([2deb905](https://github.com/hashpass-tech/hashpass.tech/commit/2deb90508b05a806abc0d6b323457fe70812fe4a))
* **inference-console:** use tailscale github action ([bd7ea03](https://github.com/hashpass-tech/hashpass.tech/commit/bd7ea036daf024928ce1bd8e9eaa63295e98aaa9))
* **inference-console:** validate Infisical dotenv export ([3ee2432](https://github.com/hashpass-tech/hashpass.tech/commit/3ee2432b8ddbdc2db7cdba8150219432d12933e5))
* **inference-console:** validate public tailscale oidc settings ([c9d8dda](https://github.com/hashpass-tech/hashpass.tech/commit/c9d8dda9a3b39d73f4f2bbfffcff68a22cb227fc))
* **inference-relay:** handle missing Docker IPAM config ([585c175](https://github.com/hashpass-tech/hashpass.tech/commit/585c17548478d885916294ec99a42deed8dbd6d9))
* **inference:** align Bifrost relay runtime ([226de72](https://github.com/hashpass-tech/hashpass.tech/commit/226de7223f2e5c0a7c575ed40d8643ac14c6b6a3))
* **inference:** keep relay gateway on private Docker network ([9ccce4e](https://github.com/hashpass-tech/hashpass.tech/commit/9ccce4e7e7374062d1993e6826ed8427da59e623))
* **inference:** narrow Serve tag ownership ([774d617](https://github.com/hashpass-tech/hashpass.tech/commit/774d6173178c6a7b68e4c5b50626fd91d9c1cf99))
* **infra:** prefer Hashpass secrets and gate console access ([d017434](https://github.com/hashpass-tech/hashpass.tech/commit/d017434308cc000e83039a2a2c29ddb48e5e11c8))
* **mobile:** reject deprecated CIG Infisical origin ([#647](https://github.com/hashpass-tech/hashpass.tech/issues/647)) ([2da81e8](https://github.com/hashpass-tech/hashpass.tech/commit/2da81e8389604eec91cef7310e87f6bb769f8e0a))


### Features

* **inference-console:** add browser sign-in fallback ([52c55f6](https://github.com/hashpass-tech/hashpass.tech/commit/52c55f6b410a1ce8d7cf5ba5897792d74737d45e))
* **inference-console:** add private Tailscale Serve route ([#668](https://github.com/hashpass-tech/hashpass.tech/issues/668)) ([6261da3](https://github.com/hashpass-tech/hashpass.tech/commit/6261da37435ecf17733b2f8987024b05263615c3))
* **inference-console:** add version footer and anti-framing ([f4b332d](https://github.com/hashpass-tech/hashpass.tech/commit/f4b332d656386a2e41378cde282617079c698980))
* **inference-console:** cap relay concurrency at eight ([9b5a32e](https://github.com/hashpass-tech/hashpass.tech/commit/9b5a32ee00a813d4a357216564f947c76d6fdac4))
* **inference-console:** deploy through private OIDC relay ([37e6990](https://github.com/hashpass-tech/hashpass.tech/commit/37e6990253f595ba69b0f2e3d7956e2810a1a0ef))
* **inference-console:** expose protected Bifrost dashboard ([66f98ee](https://github.com/hashpass-tech/hashpass.tech/commit/66f98ee863ccb11a248d5c24603da6adb9afb931))
* **inference:** add restricted project API ([eba87a5](https://github.com/hashpass-tech/hashpass.tech/commit/eba87a547257fac7b837aa4922138d8e3c6585bf))
### Release Highlights
- add restricted project API; expose protected Bifrost dashboard; add browser sign-in fallback; add version footer and anti-framing; add private Tailscale Serve route (#668); cap relay concurrency at eight; deploy through private OIDC relay; reject malformed auth cookies; parse rendered version footer in deploy check; validate Infisical dotenv export; publish branded dashboard and verify QR origin; keep Bifrost config under runner workspace; probe private gateway health; narrow Serve tag ownership; keep relay gateway on private Docker network; align Bifrost relay runtime; report Serve bootstrap failure cause; handle missing Docker IPAM config; reject deprecated CIG Infisical origin (#647); prefer Hashpass secrets and gate console access; harden private secret deployment; parse runtime device id reliably; diagnose tailscale oidc claims; use tailscale github action; validate public tailscale oidc settings; distinguish tailscale access failures; classify Tailscale failures safely; clarify volume guard failures; accept GitHub OIDC endpoint hosts; remove runner Node dependency; exclude OVH baseline from AWS infra deploy; bootstrap private deployment runner; trim Docker build context; require isolated runtime storage

### Release scope
- Compared with: `v1.9.250` (the previous global release tag)

### Affected products & packages
- Mobile app
- QR links API
- Database migrations
- Infrastructure
- Self-hosted operations
- Documentation
- Release tooling

For full version history, see [CHANGELOG.md](./CHANGELOG.md)

## Current Status

- The canonical GitHub source is `hashpass-tech/hashpass.tech`.
- `apps/mobile-app` is the primary Expo Router app and the production surface for `hashpass.tech`.
- `apps/web-app` is the new standalone Next.js app for `hashpass.club`.
- `packages/ui` provides the shared design system, club theme, and cross-platform primitives.
- `packages/infra` and `packages/tools` own infrastructure, release automation, and pipeline helpers.
- `apps/docs` is the active Docusaurus documentation source of truth.
- `archive/docs` stores historical docs, migration notes, and retired playbooks.
- `main` now backs the production `hashpass.tech` web deployment while the archived Amplify helpers remain available under `archive/amplify/`.
- `develop` is the integration branch for ongoing work across mobile, web, docs, and infra, and release promotion from `develop` to `main` now happens through a protected PR.
- Code coverage is tracked with Codecov from the `apps/mobile-app` Jest coverage report. Release PRs currently require `@edcalderon` codeowner approval, a minimum 69% patch coverage gate (new/changed lines in the PR, not the whole project), and the GitHub security scans before merge. Each GitHub repository needs its own `CODECOV_TOKEN` secret unless Codecov has been configured to treat both repos as the same project.
- Core sites build on GitHub-hosted runners and deploy through the active core paths. CBWeek and BSL web hosting was retired on 2026-12-20; existing site objects remain private.
- `hashpass.club` publishes through GitHub Pages from the `club-v*` release workflow.
- `club.hashpass.tech` and `docs.hashpass.tech` are Route53 aliases for the canonical club site.

## Codebase Memory MCP

Use `codebase-memory-mcp` first for repo discovery and fast checks.

- Start with `codebase-memory-mcp cli list_projects` and `codebase-memory-mcp cli index_status`.
- Prefer `search_graph`, `trace_path`, `get_code_snippet`, `query_graph`, and `get_architecture` before opening many files or running broad grep.
- Use `search_code`, `rg`, or direct file reads only for literals, config values, generated files, or when the graph has already narrowed the target.
- If the project is missing or stale, re-index `/home/ed/Documents/HASH/hashpass.tech` and then repeat the graph search.

## Workspace Layout

- `apps/mobile-app` - primary mobile and PWA app.
- `apps/web-app` - standalone web app for `hashpass.club`.
- `apps/docs` - Docusaurus docs site and published documentation source.
- `packages/ui` - shared design system and reusable components.
- `packages/infra` - infra code and deploy configs.
- `packages/tools` - scripts for release, pipelines, and environment propagation.
- `archive/` - legacy docs and completed migration notes.

## Documentation Layout

- `apps/docs/docs/auth/` - production auth and OAuth flows.
- `apps/docs/docs/infra/` - environment, API Gateway, Lambda, storage, and security docs.
- `apps/docs/docs/deployment/` - current deployment notes and runtime decisions.
- `apps/docs/docs/reference/` - QR, performance, and release references.
- `apps/docs/docs/storybook/` - Storybook setup, deployment, and guides.
- `apps/docs/docs/guides/` - onboarding guides published in Docusaurus and mirrored in Storybook.
- `archive/docs/` - historical docs, migration notes, and one-off incident writeups.

## 🛠️ Getting Started

### Monorepo layout

- **`apps/mobile-app`** — Main Expo Router mobile/PWA app for the existing HASHPASS product line.
- **`apps/web-app`** — Standalone Next.js app for `hashpass.club` membership management.
- **`apps/directus`** — Directus SSO Docker setup for local auth testing.
- **`packages/ui`** — Shared design system for mobile and web, including the club theme and shared components.
- **`packages/`** — Shared packages: `@hashpass/auth`, `@hashpass/config`, `@hashpass/types`, `@hashpass/backend`, `@hashpass/utils`, `@hashpass/ui`, `@hashpass/infra`.
- **`packages/infra/`** — Infrastructure and deploy assets for Terraform, Lambda, Cloudflare, and AWS/GCP delivery helpers.
- **`archive/whitelabel-auth/`** — Archived legacy auth monorepo kept for reference only. The active auth package lives in `packages/auth` as `@hashpass/auth`.
- **`packages/infra/terraform`** — Terraform IaC (GCP, etc.).

### Documentation layout

- **`apps/docs/`** — Docusaurus docs app and published documentation source tree.
- **`apps/docs/docs/README.md`** — Entry point for the active docs site.
- **`apps/docs/docs/auth/`** — Production auth and OAuth flows.
- **`apps/docs/docs/infra/`** — Environment, API Gateway, Lambda, storage, and security docs.
- **`apps/docs/docs/deployment/`** — Current deployment notes; legacy playbooks are archived.
- **`apps/docs/docs/reference/`** — QR, performance, and release references.
- **`apps/docs/docs/storybook/`** — Storybook setup, deployment, and guides.
- **`archive/docs/`** — Historical docs, migration notes, and one-off incident writeups.

### Authentication

Main `hashpass.tech` Google sign-in uses Better Auth on web and never starts Supabase Google OAuth directly. The Android native app uses the Google Sign-In SDK account picker, exchanges the ID token with Better Auth first, and keeps Supabase ID-token sign-in as a native-only compatibility fallback. The API-owned Directus OAuth bridge is not used for Google sign-in; see [apps/docs/docs/auth/AUTH_FLOW.md](apps/docs/docs/auth/AUTH_FLOW.md) for the current flow. The BSL web tenant is retired; its historical auth parameters and account data remain preserved.

The **Android native app** uses the `@react-native-google-signin/google-signin` SDK (no browser popup) when Supabase public config exists and `EXPO_PUBLIC_NATIVE_GOOGLE_SIGNIN=true` is baked into the bundle. The GCP Android OAuth client must be registered with the **App signing key** SHA-1 from Play Console (not the upload key). See [Native Google Sign-In SDK Flow](apps/docs/docs/auth/AUTH_FLOW.md#native-google-sign-in-sdk-flow-android) for full details.

Use **pnpm** and **Turborepo** at the repo root:

```bash
pnpm install
pnpm run dev          # run the mobile app from root (delegates to apps/mobile-app)
pnpm run dev:mobile   # run the mobile app explicitly
pnpm run dev:club     # run the new hashpass.club Next.js app
pnpm run dev:directus # run Directus Docker stack from apps/directus
pnpm run dev:all      # run mobile app + club web app + Companion + docs + Directus + Remotion + Lukas landing (Lukas at http://127.0.0.1:4173/lukas)
pnpm run build:mobile # build the mobile app
pnpm run build:club   # build the hashpass.club Next.js app
pnpm run release:club:web # release the production club web app and publish the GitHub tag
pnpm run release:club:web:patch # convenience patch release for the club web app
pnpm run build:all    # build the mobile app and the new club web app
```

Pass `--kill-allowed` to any root development command (for example,
`pnpm run dev:club -- --kill-allowed`) to free its configured port before
startup. This explicitly allows the launcher to stop whichever process is
holding that port; `dev:all` applies the flag to all of its managed ports.

Historical Amplify configs and helper scripts now live under [`archive/amplify/`](archive/amplify/). They are deprecated reference material only and are not part of the active CLI surface.

Use the `hashpass` AWS CLI profile and verify its identity against the private `AWS_TARGET_ACCOUNT_ID` with a non-printing STS comparison before any AWS mutation, as documented in [CLAUDE.md](CLAUDE.md#target-aws-account-access). The repository-level `AWS_ACCOUNT_ID` variable belongs to legacy infrastructure and is not the production account; do not copy it into the current deploy workflows or change it without auditing its consumers.
See [apps/docs/docs/infra/INFRA_NAMING_GUIDE.md](apps/docs/docs/infra/INFRA_NAMING_GUIDE.md) for the resource naming convention used by the new infra track.

Deployment split (verified 2026-12-20):

- `dev.hashpass.tech` uses [github-hosted-static-site-deploy.yml](.github/workflows/github-hosted-static-site-deploy.yml) on matching `develop` pushes.
- `hashpass.tech` uses [github-hosted-tenant-site-deploy.yml](.github/workflows/github-hosted-tenant-site-deploy.yml) for production; `dev.hashpass.tech` uses [github-hosted-static-site-deploy.yml](.github/workflows/github-hosted-static-site-deploy.yml) for development.
- BSL and CBWeek website routes, pipelines, and deployment jobs are retired. Their site objects are retained privately; BSL Supabase data and user records were not changed.
- Core builds run without AWS credentials on GitHub-hosted runners and use scoped OIDC roles for deployment.
- `hashpass.club` is the new standalone Next.js app in `apps/web-app`. It publishes through GitHub Pages and the `club-v*` release tag flow.
- `club.hashpass.tech` and `docs.hashpass.tech` are Route53 aliases that canonicalize to the GitHub Pages origin.
- Configure the GitHub Pages custom domain in the repository settings before the first DNS cutover.
- `blockchainsummit.hashpass.lat` is historical only; the legacy Amplify helpers that referenced it are archived in `archive/amplify/`.

The [build-cost containment task](.agents/active/task-build-cost-containment-and-cicd-migration.md) records verified deployments, the USD 50/month budget, restored email alerts, and remaining release gates. Daily cost/trigger monitoring is prepared in [aws-cost-report.yml](.github/workflows/aws-cost-report.yml); its schedule becomes active only after the follow-up changes reach `main` through [PR #249](https://github.com/hashpass-tech/hashpass.tech/pull/249).

- `pnpm run android:bundle` builds the Play Store artifact as an Android App Bundle (`.aab`) via the production EAS project.
- `pnpm run android:publish` is the production-track EAS Submit path.
- A release tag automatically progresses through internal, alpha, beta, and production after each preceding track succeeds for the same ref. The production build is fresh and uses the production backend; earlier tracks use the development backend.
- `pnpm run android:release` is the production-track fastlane path for an explicit retry or a non-default release target.
- `pnpm run android:release:alpha` uses the same fastlane path, runs against the development profile, and submits to the Play Console alpha closed-testing track after the matching internal release succeeds for the same tag.
- The automatic tag flow uses `auto_promote_alpha=true`, `auto_promote_beta=true`, and `auto_promote_production=true`; only dispatch the Android workflow manually to retry an already-tagged version or use a non-default target.
- `pnpm run android:bundle:dev` builds an internal preview bundle on the development EAS project.
- `pnpm run android:publish:dev` submits the latest internal preview build through the development EAS project.
- `pnpm run android:release:dev` defaults to the fastlane backend and auto-submits an internal preview build in one step.
- `pnpm run android:release:eas` and `pnpm run android:release:eas:dev` are explicit fallback aliases for the managed Expo/EAS flow.
- `pnpm run android:release:fastlane` and `pnpm run android:release:fastlane:dev` run a local Expo prebuild, build with fastlane, and upload to Google Play.
- The generic release wrapper accepts `--env production|development`, `--backend eas|fastlane`, `--track production|alpha|beta|internal`, and `--release-status draft|completed|halted|inProgress` if you call `packages/tools/scripts/run-mobile-release.js` directly.
- `pnpm run android:release` and `pnpm run android:release:dev` honor `MOBILE_RELEASE_BACKEND`, defaulting to fastlane.
- `.github/workflows/mobile-android-release.yml` uses `runner=github-hosted` as the current working default. Do not restore the unavailable `aws-ec2` runner path or its missing repository variables without explicit owner approval. Follow [CLAUDE.md](CLAUDE.md#mobile-android-release-workflow) for native-change gating, automatic tag dispatch, and manual retry rules.
- The release promotion command `npm run release:promote` prepares the `develop -> main` PR, so do not direct-push release commits to `main`.
- The core GitHub-hosted deploy jobs publish both the static site and the Expo Router API Lambda. They verify `/api/config/versions` after each Lambda update so stale APIs fail the deploy instead of silently serving an old version.
- Expo prebuild enables Android release minification, so Gradle emits a `mapping.txt` file for release builds.
- The Fastlane release lane automatically uploads any Play deobfuscation files it finds in the Android build outputs (`mapping.txt` or `native-debug-symbols.zip`), so future crash traces stay readable in Play Console. This only applies to builds created after this change; the already-uploaded draft artifact will stay without deobfuscation until a new build is uploaded.
- The full Play Console ladder and production publish checklist live in [apps/docs/docs/reference/release/PLAY_CONSOLE_RELEASE_FLOW.md](apps/docs/docs/reference/release/PLAY_CONSOLE_RELEASE_FLOW.md).
- `packages/infra/terraform/stacks/mobile-release-target` is retained for owner-approved recovery only; applying it can create paid EC2/network resources. `stacks/mobile-release-legacy-source-account` is deprecated and must not be applied.
- Fastlane expects `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON`, `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, and `ANDROID_KEY_PASSWORD`; the workflow writes the JSON and keystore into `.runner-secrets/` before the release starts.
- The repo-wide `packageManager` field is the source of truth for pnpm; legacy Amplify and infra buildspecs read it through `packages/tools/scripts/resolve-pnpm-version.js` so CI stays on the same pnpm version as local releases and EAS.
- If you ever change pnpm again, update the `packageManager` field first and regenerate `pnpm-lock.yaml` with `corepack pnpm install` so the lockfile and release builders stay aligned.
- `pnpm run eas:mobile:sync:dev` pushes the sanitized repo env to the Expo preview environment and `pnpm run eas:mobile:sync:prod` does the same for production.
- The EAS commands read `EXPO_TOKEN` for production and `EXPO_TOKEN_DEV` for development from the root `.env`, so no manual shell export is needed for local runs.
- The wrapper selects `EAS_PROJECT_ID` for production and `EAS_PROJECT_ID_DEV` for development based on the EAS profile.
- Switching back to EAS only requires `MOBILE_RELEASE_BACKEND=eas`; the existing `EXPO_TOKEN` / `EXPO_TOKEN_DEV` and `EAS_PROJECT_ID` / `EAS_PROJECT_ID_DEV` values stay in place.
- EAS stays on remote app version management, while the fastlane path injects a local Android `versionCode` during prebuild.
- The production Expo project is already linked in `apps/mobile-app/app.json`; if you ever bootstrap a fresh Expo app, run `eas init` there instead of here.
- Both submit profiles point at `config/hashpass-eas.json` for the Google Play service account, so `eas submit` can authenticate on production and preview/internal tracks.
- If the app already has a Play Store listing, run `eas build:version:set --platform android` once to seed the remote Android version counter before the first production build.
- Fastlane requires Ruby, Bundler, the `fastlane` gem, a Java/Android SDK toolchain, and the Google Play service account JSON already used by EAS Submit.
- The fastlane path is built to clean up its generated `apps/mobile-app/android/` directory after each run so the repo can stay in managed Expo mode.

1. **Clone the repo:**
   ```bash
   git clone https://github.com/hashpass-tech/hashpass.tech.git
   cd hashpass.tech
   ```
2. **Install dependencies:**
   ```bash
   pnpm install
   ```
3. **Run the development server:**
   ```bash
   pnpm run dev
   ```
4. **Start building!**

### BSL event routes and shared scheduling APIs

Mobile event screens live under `/events/:eventSlug/`:

- `/events/:eventSlug/agenda`
- `/events/:eventSlug/speakers`
- `/events/:eventSlug/networking`
- `/events/:eventSlug/my-bookings`

Reusable scheduling APIs are event-scoped:

- `OPTIONS, GET /api/events/:eventId/agenda`
- `GET, POST /api/events/:eventId/agenda/status`
- `GET, POST, PATCH /api/events/:eventId/meetings/requests`
- `GET /api/events/:eventId/meetings/requests/slots`

BSL-only APIs remain under `/api/bsl`, for example `GET /api/bsl/speakers`
and `POST /api/bsl/bookings`.

The route migration is breaking: there is no compatibility alias, so all
clients and integrations must ship with the new paths together. See the
[Event API Architecture](apps/docs/docs/reference/mobile-app/event-api-architecture.md)
for ownership and lifecycle rules, and the
[event-scoped API routing guide](apps/docs/docs/reference/mobile-app/event-scoped-api-client.md)
for the client migration table.

Seed BSL data and run its end-to-end check:

```bash
pnpm run seed:bsl
pnpm run test:e2e:bsl
```

Env vars (email via SES / Nodemailer):
- `NODEMAILER_HOST` - SMTP server hostname
- `NODEMAILER_PORT` - SMTP server port (usually 587)
- `NODEMAILER_USER` - SMTP authentication username
- `NODEMAILER_PASS` - SMTP authentication password
- `NODEMAILER_FROM` - Email address to send from (e.g., no-reply@hashpass.tech)
- `NODEMAILER_{HOST,PORT,USER,PASS,FROM}_UPDATES` - Hostinger updates mailbox (`smtp.hostinger.com`, port 465) for newsletter/update mail. Hostinger is the main `@hashpass.tech` provider; only `no-reply@hashpass.tech` uses Brevo (see [EMAIL_DELIVERABILITY.md](apps/docs/docs/infra/EMAIL_DELIVERABILITY.md))
- `NODEMAILER_FROM_SUPPORT` - Support email address shown in email footers (defaults to support@hashpass.tech if not set)

For a complete guide on our environment management strategy, see [apps/docs/docs/infra/env/ENVIRONMENT_STRATEGY.md](apps/docs/docs/infra/env/ENVIRONMENT_STRATEGY.md).

For routine site releases, use the GitHub-hosted deployment workflows above and
the protected promotion flow in [CLAUDE.md](CLAUDE.md). Infrastructure changes
require a reviewed, scoped plan; legacy SST, CodeBuild provisioning, and archived
Amplify helpers are not the normal release path.

---

## 🤝 Contributing

We welcome contributions of all kinds! Whether you’re fixing bugs, adding features, or improving documentation, your input makes HASHPASS better for everyone.

- Check out our [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines
- Open an issue or pull request on GitHub
- Join the discussion and share your ideas

---

## 📣 Connect With Us

- [GitHub Issues](https://github.com/hashpass-tech/hashpass.tech/issues)
- [Discussions](https://github.com/hashpass-tech/hashpass.tech/discussions)
- [Twitter](https://twitter.com/hashpass.tech)

---

## 📄 License

The source code in this repository is licensed under the **Apache License 2.0**.
See [LICENSE](./LICENSE) for the full license text and [NOTICE](./NOTICE) for attribution notices.

The **HASHPASS** name, **HASHPASS Tech** name, **HASHPASS Club** name, logos, icons, domain names (`hashpass.tech`, `hashpass.club`), and all other brand assets are trademarks or brand assets of HASHPASS Tech and are **not** licensed under the Apache License 2.0.
See [TRADEMARKS.md](./TRADEMARKS.md) for the full trademark policy.

You may fork, modify, and distribute this code under the Apache License 2.0, but you must use a different name and branding for any public or commercial derivative product unless you have prior written permission from HASHPASS Tech.

---

Together, let’s keep HASHPASS shipping across mobile, web, docs, and infrastructure.
