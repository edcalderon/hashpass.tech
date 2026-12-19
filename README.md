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

## 📋 Latest Changes (v1.9.241)

### Bug Fixes

* **agent-core:** normalize inference endpoint path ([0f885ba](https://github.com/hashpass-tech/hashpass.tech/commit/0f885ba910ab2f2bc4b8e61717f79188c36e9a93))
* **infra:** correct Infisical edge configuration and status ([734813c](https://github.com/hashpass-tech/hashpass.tech/commit/734813cc085642e3a6459d9f12af48d2badd0647))
* **infra:** require unique Infisical recovery credentials ([3c157c9](https://github.com/hashpass-tech/hashpass.tech/commit/3c157c9a407808d82b928bfc9c584ba3a4a0e356))
* **infra:** use supported OVH provider settings ([de3e824](https://github.com/hashpass-tech/hashpass.tech/commit/de3e8248a49807a747a8dbd0e309baf33fbcb204))


### Features

* **agent-core:** add .dockerignore ([8c4059e](https://github.com/hashpass-tech/hashpass.tech/commit/8c4059ef16259160d6eb4990ae41e19ba635f2d5))
* **agent-core:** add .gitignore ([94c9f13](https://github.com/hashpass-tech/hashpass.tech/commit/94c9f13f33ff029a6efb2c8b78cf8b2496827927))
* **agent-core:** add compose.yaml ([fe4ef41](https://github.com/hashpass-tech/hashpass.tech/commit/fe4ef41f12d18188a619d7ef9d05d69340ed0774))
* **agent-core:** add Dockerfile ([d2b4bdb](https://github.com/hashpass-tech/hashpass.tech/commit/d2b4bdb6862eaeca7d96c3fdf957bb5cda79a1ba))
* **agent-core:** add docs/architecture.md ([e73d0d0](https://github.com/hashpass-tech/hashpass.tech/commit/e73d0d00c9d3ac47d03d755e087ceef41c1847aa))
* **agent-core:** add infra/ovh/main.tf ([2666e4d](https://github.com/hashpass-tech/hashpass.tech/commit/2666e4d647f6bab328ee50656a6f9e9cc9c5d6a4))
* **agent-core:** add k8s/base/kustomization.yaml ([6f0360f](https://github.com/hashpass-tech/hashpass.tech/commit/6f0360f7332581a1af4c8824d63682e3230d5fa4))
* **agent-core:** add k8s/base/resources.yaml ([4b74901](https://github.com/hashpass-tech/hashpass.tech/commit/4b74901d0daf06835116ff782e6c7089bc74dfdd))
* **agent-core:** add opt-in OpenAI-compatible inference ([a33b5bf](https://github.com/hashpass-tech/hashpass.tech/commit/a33b5bf3b124d799df1811f6d046cab0613d8093))
* **agent-core:** add package.json ([905bc3b](https://github.com/hashpass-tech/hashpass.tech/commit/905bc3b5cd877dac2a12cc16b9cc5fc703d128eb))
* **agent-core:** add README.md ([99772ec](https://github.com/hashpass-tech/hashpass.tech/commit/99772ecc68e47328a484bc1d0696f819df603538))
* **agent-core:** add src/server.ts ([04c6b97](https://github.com/hashpass-tech/hashpass.tech/commit/04c6b97e12ad5da838b7b0413cd082b9f4b55b7b))
* **agent-core:** add src/types.ts ([3c9faf9](https://github.com/hashpass-tech/hashpass.tech/commit/3c9faf90653e0641b9dd4036e1d070ec5381d6bc))
* **agent-core:** add tests/server.test.ts ([8891127](https://github.com/hashpass-tech/hashpass.tech/commit/88911277927e6afa6a66dfffe60f2fd8c927be2a))
* **agent-core:** add tsconfig.json ([99620ec](https://github.com/hashpass-tech/hashpass.tech/commit/99620ec4e4648863e28d889cc2d43fe0ffa8b979))
* **infra:** add OVH host provisioning for Infisical ([0d0ab56](https://github.com/hashpass-tech/hashpass.tech/commit/0d0ab5671bc1027e256032d2a6c8bc3e66e0d96e))
* **infra:** add portable self-hosted Infisical package ([ff1a069](https://github.com/hashpass-tech/hashpass.tech/commit/ff1a069fd9ae221d8626504faae77d460e2097cf))
* **infra:** add portable self-hosted Infisical package ([fbe5607](https://github.com/hashpass-tech/hashpass.tech/commit/fbe56078bccbef672f7411d5553224d9ef0844df))
* **infra:** add portable self-hosted Infisical package ([9cb15b3](https://github.com/hashpass-tech/hashpass.tech/commit/9cb15b345858ac14720f96bdc683f26dd33643c2))
* **infra:** add portable self-hosted Infisical package ([f005c58](https://github.com/hashpass-tech/hashpass.tech/commit/f005c58575ee3670cd450d33b6d290562c9ee0db))
* **infra:** add portable self-hosted Infisical package ([bd78cd1](https://github.com/hashpass-tech/hashpass.tech/commit/bd78cd1b908e1aeb84bb784c9ef671ad2a41c24f))
* **infra:** add portable self-hosted Infisical package ([e1adb0e](https://github.com/hashpass-tech/hashpass.tech/commit/e1adb0e8425e291fff7df2b184aa83020a1747fc))
* **infra:** add portable self-hosted Infisical package ([a28d328](https://github.com/hashpass-tech/hashpass.tech/commit/a28d328d097f0a9b2ba72a905871e351e82c32dd))
* **infra:** add portable self-hosted Infisical package ([4930c8e](https://github.com/hashpass-tech/hashpass.tech/commit/4930c8e1174974676a2a5ddedab9310e22b1fcab))
* **infra:** add restricted Infisical Route 53 edge ([923c4e9](https://github.com/hashpass-tech/hashpass.tech/commit/923c4e9c9edb87ec901bbb6971c15d50c9624d1d))
* **infra:** add secure backup and deployment controls ([50892b8](https://github.com/hashpass-tech/hashpass.tech/commit/50892b8acc1ba0cbe87dff3ba17ea4b9fad80326))
* **infra:** add secure backup and deployment controls ([0ea0fbb](https://github.com/hashpass-tech/hashpass.tech/commit/0ea0fbb7fafd57dc8ed0c188abcc4d41ecabbb8f))
* **infra:** add secure backup and deployment controls ([db07886](https://github.com/hashpass-tech/hashpass.tech/commit/db07886b4077c69fc5d6a3001d6048132446f9ef))
* **infra:** add secure backup and deployment controls ([7f1bcda](https://github.com/hashpass-tech/hashpass.tech/commit/7f1bcdaa0621f1084ec321b7423dac6d37853f08))
* **infra:** add secure backup and deployment controls ([e8e0445](https://github.com/hashpass-tech/hashpass.tech/commit/e8e0445ef5b628ec87f6f12d0dc3c1fda2aed640))
* **infra:** secure Infisical SMTP bootstrap and document live baseline ([f5d229b](https://github.com/hashpass-tech/hashpass.tech/commit/f5d229bf7a8c7aa1d87977af02882176f0db966c))
* **infra:** use OVH native public cloud provider ([30b13db](https://github.com/hashpass-tech/hashpass.tech/commit/30b13db008075aa855b2d6e0b31e779d1870c3d4))
### Release Highlights
- secure Infisical SMTP bootstrap and document live baseline; add restricted Infisical Route 53 edge; add OVH host provisioning for Infisical; add secure backup and deployment controls; add portable self-hosted Infisical package; use OVH native public cloud provider; add opt-in OpenAI-compatible inference; add docs/architecture.md; add infra/ovh/main.tf; add k8s/base/resources.yaml; add k8s/base/kustomization.yaml; add compose.yaml; add Dockerfile; add tests/server.test.ts; add src/server.ts; add src/types.ts; add .dockerignore; add .gitignore; add tsconfig.json; add package.json; add README.md; correct Infisical edge configuration and status; use supported OVH provider settings; require unique Infisical recovery credentials; normalize inference endpoint path

### Release scope
- Compared with: `v1.9.240` (the previous global release tag)

### Affected products & packages
- Mobile app
- Infrastructure
- Documentation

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
- Core, CBWeek, and BSL sites build on GitHub-hosted runners and deploy to the existing AWS serving resources. All five AWS site pipelines are manual recovery paths only; see the [build-cost containment task](.agents/active/task-build-cost-containment-and-cicd-migration.md).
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

Main `hashpass.tech` Google sign-in uses Better Auth on web and never starts Supabase Google OAuth directly. The Android native app uses the Google Sign-In SDK account picker, exchanges the ID token with Better Auth first, and keeps Supabase ID-token sign-in as a native-only compatibility fallback. The API-owned Directus OAuth bridge is not used for Google sign-in; see [apps/docs/docs/auth/AUTH_FLOW.md](apps/docs/docs/auth/AUTH_FLOW.md) for the current flow. BSL (`bsl.hashpass.tech`) uses Better Auth at `https://api.hashpass.tech/api/auth`, with its AWS SSM parameters normalized under `/hashpass/[env]/bsl/better-auth/` by `packages/tools/scripts/util/setup-parameters.sh sync`.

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

Deployment split (verified 2026-09-21):

- `dev.hashpass.tech` uses [github-hosted-static-site-deploy.yml](.github/workflows/github-hosted-static-site-deploy.yml) on matching `develop` pushes.
- CBWeek development and `bsl-dev.hashpass.tech` use [github-hosted-tenant-site-deploy.yml](.github/workflows/github-hosted-tenant-site-deploy.yml) on matching `develop` pushes; `hashpass.tech` and `bsl.hashpass.tech` use the same workflow on matching `main` pushes. Manual dispatch defaults to build-only; deployment requires `deploy=true` and the correct source branch for the selected target.
- Builds run without AWS credentials on standard GitHub-hosted `ubuntu-latest` runners. Separate deploy jobs use scoped OIDC roles; the tenant workflow restricts each target through its GitHub deployment environment. Existing S3/CloudFront serving resources remain unchanged.
- BSL uses `packages/tools/scripts/build-bsl-static-site.sh`, not an SST deployment. The old SST helpers are not the routine BSL release path.
- All five AWS CodePipeline/CodeBuild paths are retained for explicit manual recovery only: source `DetectChanges=false`, with no V2 push triggers. Do not re-enable automatic AWS builds or run legacy provisioning commands as part of a normal release.
- No EC2 instances were present in the production account in `us-east-1` or `us-east-2` at verification. Creating or restoring EC2 build capacity requires explicit owner approval; the retained Terraform/worker helpers are not routine setup steps.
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
