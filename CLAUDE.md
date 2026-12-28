# Claude Code Instructions for HashPass.tech

## Critical Rules

### Node runtime

Use Node **24.21.0** from `.nvmrc` and the root `packageManager` pin. Run
`nvm use` and `pnpm check:node` before installing or building. See
`packages/tools/NODE_RUNTIME.md` for local, CI and managed-runtime details.

### Codebase Memory MCP
`codebase-memory-mcp` is the first-pass discovery layer for this repo.
Treat it as the fastest source of truth for symbol lookup, dependency tracing, and repo orientation before opening files or using grep.

Use it in this order:

1. `codebase-memory-mcp cli list_projects` to confirm the repo is indexed.
2. `codebase-memory-mcp cli index_status` to check freshness.
3. `search_graph` to find functions, classes, routes, variables, and files.
4. `trace_path` to inspect callers, callees, and dependency flow.
5. `get_code_snippet` when you need the exact implementation for a symbol.
6. `query_graph` for broader structural or repeated-pattern questions.
7. `get_architecture` for a high-level map of the repo.

Fallback rule:

- Use `search_code`, `rg`, or file reads only after the graph narrows the search, or for string literals, config values, generated files, and non-code content.
- If the project is missing or the graph looks stale, re-index the current repo and then repeat the graph search instead of doing a broad filesystem scan first.

Project index command:

```bash
codebase-memory-mcp cli index_repository '{"repo_path":"/home/ed/Documents/HASH/hashpass.tech","mode":"full"}'
```

### Browser Fetch And Test Tooling
Use the installed browser tools in this order for web fetch, QA, and responsive checks:

1. **PinchTab first** for token-light page reads and fast inspection. It is installed globally and its user daemon should be running.
   ```bash
   pinchtab daemon
   pinchtab health
   export PINCHTAB_SESSION="$(pinchtab session create --agent-id hashpass-agent)"
   pinchtab nav https://hashpass.tech
   pinchtab text
   pinchtab snap
   ```
2. **browser-use** for autonomous multi-page form workflows. This machine uses `uv tool install browser-use` because direct `pip --user` installs are blocked by the OS-managed Python environment. Local Chrome control requires enabling `chrome://inspect/#remote-debugging`; if that is not enabled, use Browser Use Cloud auth or a trusted `BU_CDP_WS` endpoint instead.
   ```bash
   browser-use --doctor
   browser-use <<'PY'
   ensure_real_tab()
   print(page_info())
   PY
   ```
3. **agent-browser** for auth-heavy flows, recording, stable ref-based browser actions, and deep browser diagnostics. It is installed globally with its browser runtime.
   ```bash
   agent-browser doctor
   agent-browser skills get core
   ```

Keep screenshots, recordings, logs, and copied page text free of credentials, cookies, auth tokens, account IDs, and private environment values. Prefer Playwright or the repo test scripts for deterministic regression checks, and use these browser tools to inspect or reproduce live UI issues.

### Where work and knowledge live (set 2026-10-27)

Three systems, three jobs. Full detail: `docs/architecture/workspace-operating-model.md`.

| System | Role | Rule |
|--------|------|------|
| GitHub | Shared **code execution planner** | Every code task is an issue in the single org project `#4 HASHPASS` (sub-issues of epic #455 or its children). Never create another GitHub project, board or master issue; never track code work anywhere else. |
| Plane (`work.hashpass.tech`, workspace slug `plane`, project HASHPASS) | Shared **collaboration knowledge center** for non-code work | Non-code work items (legal, finance, partnerships, validation, operations) in modules, plus curated knowledge pages. Never a code issue and never a mirror of a GitHub issue. |
| Notion | **CEO-only draft notes** | Private and non-authoritative. Do not read it as a source of truth, do not write to it unless asked, and never park tasks or technical docs there. |

Before creating any item, classify it: does it change code, config or infrastructure in this repo? GitHub. Otherwise Plane. A CEO scratch thought? Notion, and nothing depends on it.

Agent rules: Plane item numbers are not stable and the REST API cannot create pages (pages need the Plane UI or the MCP `page` tools), so never claim a Plane page was published without reading it back. Never print or commit `PLANE_API_TOKEN` or any other key. Keep your own memory and `.agents/` to-dos pointing at these rules rather than restating them.

### Branching: work from `develop`

**Default flow (set 2026-10-19):** do not create feature branches. Check out
and fast-forward `develop`, commit there, push `develop`, and ship through
`npm run release:promote` (the protected `develop -> main` release patch).
This keeps the number of stale branches to delete and maintain near zero. Only
branch when explicitly asked, or when `develop` cannot take the change.

**Branch cleanup (added 2026-10-26):** when a feature branch is merged or its
PR is closed, delete it on `origin` and locally in the same step. Delete only
if there is no open PR and `git cherry origin/develop <branch>` shows no `+`
commits (squash merges rewrite hashes, so compare patches). Never delete a
branch with unmerged commits, including ones pushed after its PR merged. Record
the tip SHA first so it can be restored. Never delete `main` or `develop`. See
AGENTS.md "Branch hygiene".

### Version Management
**NEVER manually edit version numbers in package.json or app.json.**
**Do not hand-release.** The release scripts own the version bump, CHANGELOG.md, README.md sync, tag, and push flow.
The Husky pre-commit hook runs `pnpm run readme:check`, so stale changelog/README pairs must be fixed with `pnpm run update-readme` before commit. The guard has one explicit emergency escape hatch: use `HASHPASS_SKIP_README_GUARD=1 git commit ...` (or `pnpm run readme:check -- --allow-stale`) only to unblock an urgent commit, then restore the generated README immediately. The release command never sets this flag.

Always use the release script:
```bash
npm run release:patch   # Bumps x.y.Z (patch)
npm run release:minor   # Bumps x.Y.0 (minor)
npm run release:major   # Bumps X.0.0 (major)
```

The script:
- Automatically updates ALL version fields (package.json, app.json, READMEs, etc.)
- Runs the repo README sync wrapper so the latest-changes block and GitHub releases link stay aligned with this repo
- Creates git commit with proper message
- Creates version tag
- Pushes the release branch and tag to origin and upstream
- Ensures versions stay in sync across the monorepo

Protected promotion flow:

- `npm run release:promote` opens the `develop -> main` pull request instead of pushing or merging to `main` directly. **Since 2026-07-13, it also runs the real version bump and writes the changelog**, committing that as its own labeled commit (`chore: release vX.Y.Z`) before the PR opens — the PR diff a reviewer sees *is* the release artifact, version bump included, not a prediction of one. Pass `--skip-version-bump` to fall back to the old predict-only behavior if needed.
- `main` is genuinely branch-protected by an active GitHub ruleset (id `18627241`) — direct pushes to `main` are rejected; release promotion must go through a PR, review, coverage checks, and the GitHub security scans. (This ruleset existed but had `enforcement: disabled` until 2026-07-13 — `main` was not actually protected before that despite this doc saying so. Verify with `gh api repos/hashpass-tech/hashpass.tech/rulesets/18627241 --jq .enforcement` if anything here seems inconsistent with observed behavior.)
- `@edcalderon` is the intended code owner for release PR approval, though the ruleset's `require_code_owner_review` is currently `false` — any single approving review satisfies it today, not specifically the codeowner.
- The promotion PR body and generated release artifacts are range-driven: they compare `HEAD` with the previous reachable global `vX.Y.Z` tag (never the independent `club-vX.Y.Z` stream), then show the affected products/packages before the human-readable notes. The fixed categories are Club web, Mobile app, QR links API, SDK, shared UI/auth, database migrations, infrastructure, documentation, and release tooling. This prevents a Club-only or API-only patch from being presented as an undifferentiated mobile release.
- **Once the PR merges, `.github/workflows/release-tag-on-merge.yml` runs automatically**: it tags the exact merge commit as `vX.Y.Z` (reading the version already bumped inside the PR — no second bump happens on `main`) and fast-forwards `develop` to match, in one step. `npm run release:patch` run manually on `main` is no longer part of the normal flow — see Mobile Android Release Workflow below.

**Why:** Manual version bumps cause version skipping, inconsistency, and incorrect release ordering. The version bump living inside the reviewed PR (rather than as a separate post-merge step) closes the gap between "what was reviewed" and "what got tagged," and removes the manual post-merge steps that a human previously had to remember and run correctly by hand — see `.agents/active/task-release-flow-automation.md` for the full design and incident history behind this change.

### Club web release (separate version stream)

`apps/web-app` (`hashpass.club`) has its own version and release tag stream. Do
not use the root `release:patch` or `release:promote` commands for a club-only
change: those are global/mobile releases (`vX.Y.Z`) and follow the protected
`develop -> main` promotion flow above.

For the club web app, start from a clean worktree and run:

```bash
pnpm run release:club:web:patch
```

This updates only the club app's version metadata, creates a
`chore(club-web): release vX.Y.Z` commit, and pushes a `club-vX.Y.Z` tag. The
tag triggers `.github/workflows/deploy-club-docs.yml` to publish the club Pages
site. It does not create a global release PR, merge `develop` into `main`, or
start an Android release. Never manually edit either release stream's version
or changelog files.

**The inverse trap (confirmed in production, 2026-08-17): merging an
`apps/web-app` fix via the global `release:promote` → PR → merge flow does
NOT deploy it to hashpass.club.** `deploy-club-docs.yml` triggers only on
`club-v*` tag pushes (`on.push.tags: [club-v*]`), not on every push to
`main`/`develop` — so a web-app fix that lands on `main` purely through a
global release PR sits merged-but-undeployed indefinitely until someone
separately runs `release:club:web:patch`. This exact gap shipped a real
production bug (SignInModal's challenge-race fix landed in the v1.9.11
global PR, not a club tag, and stayed live-broken on hashpass.club for
hours until caught from a real screenshot and released again as
`club-v1.0.26`). **Any `apps/web-app` change — even one that rode along in
a global release PR for unrelated reasons — still needs its own
`release:club:web:patch` to actually reach hashpass.club.**

### Companion release (separate version stream)

`apps/companion` (`companion-dev.hashpass.tech`, a staging preview) has its own
version and `companion-vX.Y.Z` tag stream, mirroring Club web and LocalPass. Do
not use the root `release:patch` or `release:promote` for a Companion-only
change. From a clean `develop`:

```bash
pnpm run release:companion:patch   # or :minor / :major; --dry-run previews
```

This updates only `apps/companion` version metadata (`package.json`,
`src/config/versions.json`, `git-info.json`, `CHANGELOG.md`, README block),
commits `chore(companion): release vX.Y.Z`, and pushes the branch and
`companion-vX.Y.Z` tag to `origin`. It deploys nothing: there is no Companion
deploy workflow yet, so publishing to companion-dev is a manual S3 sync plus
CloudFront invalidation (see the stack README). Global release PRs list
Companion as its own affected scope. Never edit its version files by hand.

Before the bump, `release-companion.js` runs
`packages/tools/scripts/check-companion-deployment.mjs`. The same guard runs
in `.github/workflows/companion.yml` on every Companion PR and push. It fails
if production is newer than development, or either live host is newer than the
checked-out `develop` version; this prevents a manually published production
artifact from getting ahead of staging or the source release stream. The
release command additionally requires development parity before creating a new
Companion tag. Existing stale development artifacts are reported and must be
republished from `develop` with the generated
`/companion-version.json` manifest. `COMPANION_SKIP_LIVE_GUARD=1` is an
emergency recovery escape hatch only.

### Inference Console release (separate version stream)

`apps/inference-console` uses the independent `inference-console-vX.Y.Z` tag
stream and `pnpm run release:inference-console:patch` (or `:minor` / `:major`).
The release command updates only the app package version and app changelog,
creates a scoped release commit/tag on `develop`, and pushes to `origin` and
`upstream`. The tag workflow builds a versioned GHCR image and deploys it with
the dedicated `inference-production` self-hosted runner on the OVH VM. Do not
run the root release command to publish an inference-console-only change.

The app container binds only to `127.0.0.1:13001`. The public dashboard origin
is `https://hash.technology/`, served by the OVH host's Nginx edge with
Let's Encrypt TLS, encrypted-volume certificate storage, and trusted per-IP
limits on API and QR sign-in requests. Route 53 and the OVH security group are
managed separately from the app image. The tag workflow must pass a public
landing check and an exact `/api/health` version check before deployment is
reported successful. It also verifies `/bifrost/` rejects requests without
the console global-admin session. The Bifrost container remains a separately
pinned service with no host-published port; the Nginx edge serves its UI at
`https://hash.technology/bifrost/` only after an internal auth subrequest
validates the same database-backed global-admin session as the console.
Bifrost's native dashboard sign-in remains enabled. The runner must be
isolated to this repository and must not run pull-request jobs from untrusted
branches.

### Mobile Android Release Workflow

**Default-to-OTA posture (added 2026-07-28):** every release ships its JS via
EAS Update (OTA) — see `apps/docs/docs/reference/mobile-app/eas-update-ota.md`
— and a full native Android build only runs when
`packages/tools/scripts/detect-mobile-native-change.js` detects a
native-sensitive change (native code, `app.json`/`app.config.js`/`eas.json`,
plugins, a dependency change in `package.json`, etc.) since the previous
release tag. This guard runs as its own job in
`.github/workflows/mobile-release-on-tag.yml` before it decides whether to
dispatch `mobile-android-release.yml` at all — see step 4 below. The same
guard, at single-push granularity, also gates `mobile-eas-update.yml` itself,
so a push that mixes an OTA-safe change with a native one does not get
OTA-published (see the OTA doc's "Automatic native-change guard" section).
Force a native release anyway with `force_native_release=true` on a manual
`mobile-release-on-tag.yml` dispatch — see that doc for the full mechanism.

**`runtimeVersion` is `{ policy: "fingerprint" }`, not `appVersion`** (fixed
2026-07-28, before it ever shipped): `appVersion` policy ties OTA matching to
`expo.version`, but that field gets bumped on every single release
regardless of native changes — so it would've broken OTA matching starting
from the second release after adoption. `fingerprint` policy plus
`apps/mobile-app/fingerprint.config.js`'s `sourceSkips: ['ExpoConfigVersions']`
hashes the actual native-relevant project state instead, ignoring exactly
the two fields (`expo.version`, `expo.android.versionCode`) that auto-bump
every release. See the OTA doc's "runtimeVersion: fingerprint policy" section
for the verification steps.

**`v1.8.273` (live on Play as of 2026-07-28) has no OTA capability at all** —
it was built before `expo-updates` existed in this repo, so the update-check
native module simply isn't compiled into it. The next release is necessarily
a full native build (to bake `expo-updates` in for the first time); the
guard already forces this automatically since that release's diff touches
`apps/mobile-app/package.json` (new dependency) and `apps/mobile-app/app.json`
(new `runtimeVersion` key). Only releases *after* that bootstrap build reaches
production, once users update to it, get the fully-automatic OTA-by-default
behavior described above. See the OTA doc's "First release after adopting
OTA needs one real native build" section.

**`eas update --branch` + `--channel` cannot be combined** (fixed 2026-07-28,
caught by a real CI failure): `ota:publish`/`ota:publish:dev` and
`mobile-eas-update.yml` now pass only `--channel <name>` (`eas` auto-creates
the backing branch) plus an explicit `--message` and `--platform android` —
no `--branch`, no `--auto`. Confirmed working end-to-end in real CI on
`develop` and PR #110 (development channel publish succeeded, update group
`f6e03fea-0802-4b0b-a92f-cfe65799b5c9`) right after this fix. **Local-only
gotcha**: the `EXPO_TOKEN_DEV` value in the repo-root `.env` file may lack
`eas update`/`eas channel:*` permission even though the GitHub secret of the
same name works fine — confirmed via `eas whoami`/`eas project:info`
succeeding locally but `eas channel:list` failing with `Entity not
authorized`, action=READ. Only matters if you run `ota:publish:dev` locally;
regenerate the local token in the Expo dashboard under `hashpasstechs-team`
with EAS Update permissions if so. See the OTA doc's "Publishing" section
for full detail.

**Release posture (updated 2026-09-29):** the full progression is internal → alpha (closed testing) → beta (open testing) → production, each gated on the previous track having succeeded for the same ref. Internal publishes automatically on tag creation; alpha auto-promotes after internal succeeds on the same tag (`auto_promote_alpha=true`), beta auto-promotes after that auto-promoted alpha succeeds (`auto_promote_beta=true`), and production now auto-promotes after that auto-promoted beta succeeds too (`auto_promote_production=true`) — so a single tag push carries a release all the way through internal → alpha → beta → production with **no manual `gh workflow run` checkpoint at all**. This is a deliberate reversal of the 2026-07-27 decision to keep production manual: the user explicitly requested full automation on 2026-09-29. Production still always builds fresh (never `promote_only`, since it's the only track built against `environment=production`), and it is still gated by `require-beta-before-production` — that check searches the ref's full `mobile-android-release.yml` run history for a successful beta release regardless of whether a human or `auto-promote-beta` triggered it, so the safety gate is unchanged even though the human checkpoint before it is gone. Watch the chain (`gh run list --repo hashpass-tech/hashpass.tech --workflow mobile-android-release.yml`) after a native-triggering merge, since a failure partway through (e.g. alpha fails) silently stops the chain rather than pausing for approval.

`environment` and `track` are two separate concepts, validated as a pair:
- `environment` controls which backend the app bundle points at (`development` → `api-dev.hashpass.tech`, `production` → `api.hashpass.tech` — see the "Native Android App Environment" section below).
- `track` controls Google Play distribution (`internal`/`alpha`/`beta`/`production`).

By design, `track=beta` (open testing — publicly joinable via a Play link, anyone can opt in) still runs on `environment=development`. It's a testing phase even though it's public: real external testers exercise the full Play distribution pipeline (review, staged rollout, public opt-in) without touching production data. Only `track=production` requires `environment=production` — that's the one artifact that should ever point real users at the real backend, and it's the only track that always needs a **fresh build** rather than a promoted one, since the backend URL is baked into the JS bundle at build time. `environment=production` may only be paired with `track=production`; every other track intentionally stays on `environment=development`. Dispatching any mismatched pair (e.g. `environment=production track=alpha`) fails validation immediately.

**`runner=github-hosted` is the current working default for every manual dispatch below — `runner=aws-ec2` is not currently usable.** Confirmed 2026-08-15: `vars.AWS_RUNNER_ROLE_ARN` and `vars.EC2_RUNNER_INSTANCE_ID` don't exist as repo variables at all (a direct `gh api repos/hashpass-tech/hashpass.tech/actions/variables/<name>` lookup 404s on both, not just a listing gap), so `mobile-android-release.yml`'s `validate-release-target` job fails any `runner=aws-ec2` dispatch immediately, before it ever reaches the build. The tag-triggered auto-dispatch already knows this and passes `runner=github-hosted` itself, which is why the automatic internal → alpha → beta chain keeps working even though the EC2 path is currently broken for a manual dispatch. This is very likely intentional, not an oversight: see `.agents/active/task-aws-cost-audit-and-controls.md` (P0, active) — the mobile EC2 runner (`i-05628f925bb57e2f1`, `t3a.xlarge`) is a flagged cost driver in an ongoing AWS billing spike investigation, and that task's own safe-work queue recommends "route non-production builds, tests, previews, and retry runs to GitHub-hosted runners... keep production/internal native releases on the EC2 runner until benchmarked" as an explicitly *safe*, no-approval-needed mitigation. **Do not provision EC2 resources without explicit owner consent — this includes restoring `AWS_RUNNER_ROLE_ARN`/`EC2_RUNNER_INSTANCE_ID` as repo variables, switching any workflow back to `runner=aws-ec2`, launching a new EC2 instance for any purpose, or resizing/restarting the existing stopped runner.** If a manual dispatch fails validation for exactly this reason, the fix is `runner=github-hosted` (already the working default), not re-adding the missing variables or provisioning new EC2 capacity ad hoc to unblock it. See the standing rule at the top of `.agents/active/task-aws-cost-audit-and-controls.md` for the full scope — that task exists specifically because of prior EC2-driven spend risk, so provisioning more EC2 capacity without going through its owner-approval process works directly against its purpose.

1. **Create and validate the commit on `develop`**
2. **Run `npm run release:promote`** on `develop` — this:
   - Commits the release-prep changes
   - Runs the version bump + changelog and commits it as its own `chore: release vX.Y.Z` commit
   - Pushes the release branch to `origin` and `upstream`
   - Opens the protected `develop -> main` PR instead of pushing to `main`
3. **Wait for `@edcalderon` approval**, then require at least **69% patch coverage** (the PR's new/changed lines) and passing GitHub security scans before merging. This matches AGENTS.md, README.md and codecov.yml. Project-wide coverage keeps Codecov's `auto` target.
4. **Merge the PR.** That's the last manual step. `release-tag-on-merge.yml` fires automatically on the merge and handles everything below — do not run `npm run release:patch` on `main` or manually sync `develop`; both now happen for you:
   - Tags `github.event.pull_request.merge_commit_sha` as `vX.Y.Z` and pushes the tag to `origin` (not `upstream` — see below)
   - Fast-forwards `develop` to the same commit and pushes it to `origin`
   - The tag push fires `.github/workflows/mobile-release-on-tag.yml`, which first runs the native-change guard (`detect-mobile-native-change.js --tag vX.Y.Z` against the previous release tag) and only dispatches `mobile-android-release.yml` with `environment=development track=internal auto_promote_alpha=true auto_promote_beta=true auto_promote_production=true` if that guard finds a native-sensitive change — carrying the release automatically all the way through beta *and now production* when it does (see the auto-promote-beta and auto-promote-production jobs in that workflow). If the guard finds nothing native, this job stops there: the release already shipped via `mobile-eas-update.yml`'s own `main`-push trigger (production channel), and no native build, no EC2 time, and no Play review happen for that release. Check the job summary on the `detect-native-change` job to see which path it took and why.
   - If this job fails, it comments directly on the merged PR rather than only showing a red X in the Actions tab — check there first
   - Requires the `RELEASE_AUTOMATION_TOKEN` repo secret (fine-grained PAT, this repo only, Contents read/write) to be set. Without it, the job fails loudly at a preflight step rather than silently using a token whose pushes can't trigger other workflows — GitHub's default `GITHUB_TOKEN` cannot trigger other workflows' `on: push` listeners, which is why a PAT is required here at all.
5. **Verify the Android workflow picked up**: `gh run list --repo hashpass-tech/hashpass.tech --workflow mobile-android-release.yml --limit 3`. Only dispatch it manually for a case the auto-trigger doesn't cover — a retry on an already-tagged version, or a non-default track (`alpha`, `beta`, or `production`):
   ```bash
   gh workflow run mobile-android-release.yml \
     --repo hashpass-tech/hashpass.tech \
     --ref v<NEW_VERSION> \
     --field environment=development \
     --field track=internal \
     --field auto_promote_alpha=true \
     --field alpha_release_status=completed \
     --field auto_promote_beta=true \
     --field beta_release_status=completed \
     --field auto_promote_production=true \
     --field production_release_status=completed \
     --field backend=fastlane \
     --field runner=github-hosted
   ```
   Manually dispatching this after a normal merge creates a duplicate run racing the auto-triggered one for the same Play Console version code — confirmed 2026-07-13. Don't. Since the chain now runs all the way to production unattended, a manual re-dispatch of the full chain also means production ships again with no further checkpoint — prefer the scoped promote-only retries below for a partial failure instead of restarting from internal.
   The alpha handoff uses the promote-only path (`promote_only=true`) so it reuses the internal Play release instead of uploading a second bundle — no rebuild, just a Play Developer API track-promotion call via Fastlane `supply`'s `track_promote_to`.

   **If `auto_promote_alpha=true` didn't promote (failed, was skipped, or you just need to retry it), you do NOT need to re-run the internal release to try again.** The `require-internal-before-alpha` gate (`.github/workflows/mobile-android-release.yml`, job of the same name) is not time-bound or tied to the same dispatch chain — it searches the *full history* of `mobile-android-release.yml` runs for the target ref and passes as long as *any* `development/internal` run for that ref ever had a successful `release` job, regardless of when. Confirmed 2026-07-26: you can dispatch the promote-only path standalone, at any later time, and it will find and reuse whatever internal release already exists for that ref:
   ```bash
   gh workflow run mobile-android-release.yml \
     --repo hashpass-tech/hashpass.tech \
     --ref v<VERSION> \
     --field environment=development \
     --field track=alpha \
     --field promote_only=true \
     --field alpha_release_status=completed \
     --field backend=fastlane
   ```
   Only fall back to a full internal re-release if no internal release has *ever* succeeded for that exact ref (nothing to promote), or if you actually want new code shipped rather than re-promoting what's already on Play. Prefer the promote-only retry — it's a GitHub-hosted job (not the EC2 runner) and skips the entire build/bundle step, so it's dramatically cheaper in both time and EC2 cost than a full internal re-release.
   The release workflow uses the `ANDROID_UPLOAD_KEY_SHA1` repository variable to select the Expo build credential that matches the Play upload certificate.

   **Beta (open testing), added 2026-07-26, auto-promoted as of 2026-07-27.** A normal tag-triggered release now reaches beta on its own — no manual dispatch needed. Only dispatch this manually for a retry (`auto_promote_beta=true` failed or was skipped for a given ref) or to promote an older tag that predates this automation. Same promote-only shape as alpha, one track up — reuses the alpha Play release, never rebuilds, still `environment=development`:
   ```bash
   gh workflow run mobile-android-release.yml \
     --repo hashpass-tech/hashpass.tech \
     --ref v<VERSION> \
     --field environment=development \
     --field track=beta \
     --field promote_only=true \
     --field release_status=completed \
     --field backend=fastlane
   ```
   Gated by `require-alpha-before-beta`, the same non-time-bound full-history-search pattern as the alpha gate: it passes as long as an alpha release (or an alpha promotion) ever succeeded for that ref, regardless of when — so this retry command works standalone at any later time, same as the alpha retry above. As of 2026-09-29, a successful auto-promoted beta here auto-chains straight into production via `auto-promote-production` (carried through from the original internal dispatch's `auto_promote_production=true`) — see Production below.

   **Production, added 2026-07-26, auto-promoted as of 2026-09-29.** A normal tag-triggered release now reaches production on its own once beta has succeeded — no manual dispatch needed, and no further human checkpoint after the PR merge. Only dispatch this manually for a retry (`auto_promote_production=true` failed or was skipped for a given ref) or to promote an older tag that predates this automation. The only track that requires `environment=production` and the only one that's never promote-only — it always builds fresh, because the production backend URL is baked into the JS bundle at build time and the beta artifact was built against `environment=development`:
   ```bash
   gh workflow run mobile-android-release.yml \
     --repo hashpass-tech/hashpass.tech \
     --ref v<VERSION> \
     --field environment=production \
     --field track=production \
     --field release_status=completed \
     --field backend=fastlane \
     --field runner=github-hosted
   ```
   Gated by `require-beta-before-production`: a beta (open testing) release must have succeeded for that same ref first — same full-history search, not time-bound. This gate only certifies the code was validated by real external testers before anyone ships it to the real backend; it does not mean production reuses the beta build. Never dispatch `promote_only=true` with `track=production` — `validate-release-target` rejects it outright, since promoting an `environment=development` artifact onto the production track would ship a build that talks to `api-dev` under the guise of a production release.
   Expo prebuild enables Android release minification, so Gradle emits a `mapping.txt` file for release builds.
   The Fastlane lane also uploads any deobfuscation files it finds in the Android build outputs, so Play Console crash traces stay readable when `mapping.txt` or `native-debug-symbols.zip` is present. This only applies to builds created after this change; any older draft artifacts stay without deobfuscation until a new build is uploaded.
   For the current internal/alpha path and the future production checklist, see `apps/docs/docs/reference/release/PLAY_CONSOLE_RELEASE_FLOW.md`.
6. **`upstream` (the personal-fork backup) is not auto-synced by `release-tag-on-merge.yml`** — no token available to that workflow can authenticate to a different account's fork. Re-sync manually if needed:
   ```bash
   git push upstream develop <TAG_NAME>
   ```

**Android CI memory tuning:** See `apps/docs/docs/infra/ANDROID_CI_MEMORY.md` before touching `NODE_OPTIONS` or `GRADLE_MB` in the workflow — wrong values cause silent SIGTERM or Metro OOM.

**Metro cache on the EC2 runner is persistent — and can go stale silently.** The self-hosted mobile-release runner keeps `node_modules`, `~/.gradle`, and `METRO_CACHE_DIR=/home/runner/.metro-cache` on disk across every release for speed. The release job now auto-clears the Metro cache whenever `pnpm install` actually reinstalled (dependency/patch content changed) — but if you ever suspect a shipped build is running stale JS despite correct source (silent behavior mismatch, no crash, no error, works on every local/emulator rebuild but not on the real device), don't assume it's a code bug: dispatch `mobile-android-release.yml` with `clear_metro_cache=true` first. Full incident writeup (a production drawer/sidebar regression that survived for weeks because of exactly this): `apps/docs/docs/reference/mobile-app/metro-cache-incident.md`.

### Native Android App Environment — dev builds hit api-dev (intentional)

**This is by design, not a bug.**

Android builds triggered with `--field environment=development` bake `EXPO_PUBLIC_SUPABASE_PROFILE=core-development` into the JS bundle. At runtime, `readBuildEnvironment()` in `lib/api-client.ts` detects the substring `"development"` in that value and routes ALL API calls to `https://api-dev.hashpass.tech/api` (the `hashpass-dev-expo-router-api` Lambda in us-east-1).

| Build field | Supabase profile | API Lambda |
|-------------|-----------------|------------|
| `environment=development` | `core-development` | `hashpass-dev-expo-router-api` (us-east-1) |
| `environment=production` | `core-production` | `hashpass-prod-expo-router-api` (us-east-1) |

**Consequence:** If `hashpass-dev-expo-router-api` is out of date, dev builds will behave differently from prod — even if prod was just fixed. Always keep `develop` branch in sync with `main` so that target deploys of `develop` update `hashpass-dev-expo-router-api` to the same code.

**This sync is automatic as of 2026-07-13** — `release-tag-on-merge.yml` fast-forwards `develop` to `main`'s merge commit as part of every promotion PR merge (see Mobile Android Release Workflow above). Only run this by hand if that workflow failed or `develop` has drifted for some other reason:
```bash
# Manual fallback sync only — normally unnecessary now
git checkout develop && git merge main && git push origin develop && git push upstream develop
git checkout main
```

**If api-dev urgently needs the same code as api-prod** (e.g. a hotfix was released to main but develop wasn't synced), you can manually copy the prod Lambda bundle to dev:
```bash
# Download prod bundle and deploy to dev
aws lambda get-function --function-name hashpass-prod-expo-router-api --region us-east-1 \
  --query 'Code.Location' --output text | xargs curl -s -o /tmp/lambda-prod.zip
aws lambda update-function-code --function-name hashpass-dev-expo-router-api \
  --region us-east-1 --zip-file fileb:///tmp/lambda-prod.zip
```

### Android Launch Crash Debugging
If the app won't open on Android:

1. **Check Play Console Android Vitals** for crash stack trace (most reliable source), or reproduce locally first — see [local-android-debugging.md](apps/docs/docs/reference/mobile-app/local-android-debugging.md) for a full local emulator + logcat loop that's much faster than a CI/Play Store round trip for diagnosing and verifying a fix before dispatching a real release.
2. **Verify Expo package versions** match bundledNativeModules — use real semver range matching, not string equality (a naive `!==` check flags every `~`/`^`-prefixed package as a false-positive mismatch):
   ```bash
   node -e "
   const semver = require('semver');
   const bundled = require('./node_modules/expo/bundledNativeModules.json');
   for (const [pkg, range] of Object.entries(bundled)) {
     try {
       const actual = require(\`./node_modules/\${pkg}/package.json\`).version;
       if (!semver.satisfies(actual, range)) console.log(pkg + ': installed=' + actual + ' expected=' + range);
     } catch {}
   }
   "
   ```
   See [native-module-version-pinning.md](apps/docs/docs/reference/mobile-app/native-module-version-pinning.md) for the full policy, three real incidents this exact class of drift has caused, and why diffing a vendor's native source files between two versions is **not** sufficient to verify a version bump won't regress a native crash — only a real on-device reproduction does. If a certified pin required for Android breaks a *different* platform, patch the specific broken file with `pnpm patch` rather than moving off the pin — see that doc's "regression" incident for a worked example.
3. **Never assume a fix worked** without testing on Play Store internal or the relevant closed-testing track first — a local emulator reproduction is for fast iteration, not a substitute for the real release verification.
4. **A silent failure (no crash, no error, just "nothing happened") is not automatically a session/auth/data problem** — see [drawer-navigation-gotchas.md](apps/docs/docs/reference/mobile-app/drawer-navigation-gotchas.md) for two real bugs (wrong navigator object, a sibling view's zIndex silently winning) that produced zero console output and were only found via direct state instrumentation, not code reading.

### JavaScript Errors on Startup
If app opens but crashes with a JS error:

- Check `framer-motion` version — v12+ has React 19 compatibility issues on mobile
- Downgrade to v11.11.17 if seeing `addDomEvent` or animation-related errors
- Never assume "works on web" = "works on mobile" — platform differences matter

## Security Requirements
**These are non-negotiable per v1.8.6+:**

- `::add-mask::` workflow commands for all secrets in CI
- No secrets visible in GitHub Actions logs
- Never let `aws lambda update-function-configuration` stderr print raw Lambda environment payloads. Use `packages/tools/scripts/deploy-api-lambda.sh`, which masks outgoing environment values and redacts AWS CLI errors before writing them to logs.
- `print_command: false` in Fastlane gradle() calls
- Keystore files gitignored (`config/android-signing.env`, `config/hashpass-release.keystore`)
- Environment variables properly masked in CI

### Secrets management direction

- HASHPASS is building a dedicated self-hosted Infisical instance as the
  long-term source of truth for application, agent, and infrastructure
  secrets. The provider-neutral deployment package is
  `packages/infra/infisical`; see `docs/architecture/secrets-management.md`.
- Existing CIG Infisical and AWS Secrets Manager consumers remain active
  during migration. Do not copy, rotate, or delete production values until the
  owned instance has restricted access, least-privilege identities, encrypted
  off-host backups, and a successful isolated restore rehearsal.
- The AWS-only critical-secret rule from the earlier hybrid note is superseded
  as a long-term policy. Current production values stay in their present
  approved source during coexistence; migration is staged and requires a
  separate review for each consumer and secret family.
- Never store Infisical's own root encryption/authentication keys or backup
  recovery material only in Infisical. Keep independent operator-controlled
  recovery escrow. Never write secret values to Git, IaC state, issues, CI
  artifacts, or logs.
- Agent infrastructure in #642 may use synthetic fixtures and secret-free
  local configuration while this prerequisite is in progress. Do not wire
  production identities or secrets before issue #644's access and recovery
  gates pass.

## Push Destinations
- **origin** = `hashpass-tech/hashpass.tech` (public org repo — PRIMARY)
- **upstream** = `edcalderon/hashpass.tech` (personal fork — backup)

Always push to origin for CI/CD. Push to upstream for backup after release scripts.

## Target AWS Account Access

The production AWS CLI profile is `hashpass`. It owns every live HASHPASS
resource, including Route 53, CloudFront, BSL, web/API infrastructure, and
cost budgets. The `default` profile is a legacy LSTS account being retired;
never use it for a HASHPASS deployment or Terraform apply.

The profile is configured from private `.env` values:

```bash
set -a
source .env
set +a
aws configure set aws_access_key_id "$AWS_TARGET_ACCESS_KEY" --profile hashpass
aws configure set aws_secret_access_key "$AWS_TARGET_SECRET_KEY" --profile hashpass
aws configure set region us-east-2 --profile hashpass
aws configure set output json --profile hashpass
test "$(aws sts get-caller-identity --profile hashpass --query Account --output text)" = "$AWS_TARGET_ACCOUNT_ID"
```

The last command must succeed without printing the account ID. Use `AWS_PROFILE=hashpass` for
`packages/infra/terraform/stacks/hashpass-web`, `hashpass-api-target`, and
`hashpass-dns`, and pass `--region us-east-1` for direct Lambda commands against
`hashpass-prod-expo-router-api` or `hashpass-dev-expo-router-api`.

**Mandatory check:** keep account IDs private and verify the selected profile
with a non-printing STS comparison before any mutation. The USD 50 monthly
cost budget is configured only in the `hashpass` account.

**Standard patch-release AWS identity guard:** AWS-mutating jobs in the
protected `develop -> main` promotion and matching `develop` deployment must
run `packages/tools/scripts/verify-aws-account.sh` after each role assumption
and before mutations. Target-scoped jobs use `EXPECTED_AWS_ACCOUNT_ID` from
`vars.AWS_TARGET_ACCOUNT_ID` or an explicit action input. The optional EC2
runner start/stop jobs in the Android release workflow use the same guard when
selected; the tag-triggered flow normally uses GitHub-hosted runners and skips
those AWS jobs. Fail closed on a missing or malformed expected ID, failed STS
lookup, or account mismatch; never log either account ID. `infra-deploy.yml`
now runs core database and API work only; its BSL SST site deployment was
removed. Check `AWS_WEB_PIPELINE_ROLE_ARN` against the active environment's
`vars.AWS_TARGET_ACCOUNT_ID`. The development static-site job still lacks an
explicit target ID in its `development` environment; keep it fail-closed until
an approved mapping is available. Do not rely on the unsupported
`allowed-account-ids` input to `aws-actions/configure-aws-credentials`.
Separate manually dispatched infrastructure/campaign workflows are outside
this patch-release guard.

**For the Android runner specifically**: use `packages/infra/terraform/stacks/mobile-release-target`, never `mobile-release-legacy-source-account` (renamed 2026-07-28 from `mobile-release` — it tracked the old source-account instance and is deprecated, do not apply). `pnpm run infra:mobile-release:*` already points at the correct one. See `.agents/done/task-aws-account-migration.md` for the full, verified account-by-account inventory and open items.

## Deployment Architecture

### How Each Domain Is Deployed

Verified 2026-12-20: BSL and CBWeek web hosting is retired. Their DNS routes,
CloudFront delivery, deployment pipelines, and deploy roles are removed; the
site objects remain in private S3 buckets. Historical Amplify instructions
remain in [`archive/amplify/README.md`](archive/amplify/README.md).

| Domain | System | What triggers it |
|--------|--------|-----------------|
| `hashpass.tech` | `github-hosted-tenant-site-deploy.yml` → existing static origin | Matching push to `main` |
| `dev.hashpass.tech` | `github-hosted-static-site-deploy.yml` → existing static origin | Matching push to `develop` |
| `api.hashpass.tech`, `api-dev.hashpass.tech` | Expo Router API Lambdas in `us-east-1` | Corresponding core web deployment, with version-endpoint guard |
| `lukas.hashpass.tech` | `release-tag-on-merge.yml` calls `lukas-landing-deploy.yml` → dedicated S3/CloudFront origin | Merged `develop` → `main` promotion, before the release tag (or manual recovery dispatch) |
| iOS | `mobile-ios-release.yml` → App Store Connect/TestFlight | Manual uploads run from `main` or the matching release tag and check out an exact `vX.Y.Z` tag; automatic native-change dispatch passes the release tag |
| Android | GitHub-hosted Fastlane → Play Store; OTA for eligible JS-only changes | Existing native-change-gated tag flow; manual dispatch only as documented in Mobile Android Release Workflow above |

**Critical facts:**

- Builds have no AWS credentials; separate deploy jobs assume scoped OIDC roles. Manual workflow dispatch defaults to build-only and requires `deploy=true` to publish.
- iOS TestFlight workflow dispatch requires an exact release tag in `ref` and an explicit `submit` choice; a branch or SHA is rejected before any build or App Store Connect upload. Use `submit=false` for screenshot-only uploads.
- The Lukas landing is a separate S3/CloudFront origin, but it has no separate release number: `packages/infra/terraform/stacks/hashpass-lukas-site/build.py` reads the root `package.json` version and `release-tag-on-merge.yml` blocks tag creation until `lukas-landing-deploy.yml` verifies that version before publishing and again through `recovery.json` at the live site.
- The core deploy helper packages the Expo Router API, updates the configured Lambda, and verifies `https://api.hashpass.tech/api/config/versions` or `https://api-dev.hashpass.tech/api/config/versions`. A stale endpoint fails the deploy.
- The core production-site workflow runs core database migrations on pushes to `develop` and `main`. Its production-only build and deploy jobs run only when the target resolver returns `production`; a `develop` run still migrates the development database and explicitly skips those site jobs.
- The remaining core site pipelines are `hashpass-dev-site` and `hashpass-production-site`. BSL and CBWeek pipelines have been removed.
- Keep the GitHub Actions variable `AWS_MANUAL_BUILD_PIPELINES` set to
  `hashpass-dev-site,hashpass-production-site`; the AWS cost/build-trigger guard
  must not query the retired BSL or CBWeek pipelines.
- `infra-deploy.yml` retains its `main`/`develop` triggers for core database and API deployment. The former BSL SST deployment was removed.
- Use the `hashpass` profile and a non-printing comparison with private `AWS_TARGET_ACCOUNT_ID` before local production mutations; `default` is not a production fallback.
- The [canonical build-cost task](.agents/active/task-build-cost-containment-and-cicd-migration.md) records deployment evidence and recovery safeguards. Budget email alerts are live; the daily cost/trigger guard schedule awaits [PR #249](https://github.com/hashpass-tech/hashpass.tech/pull/249) reaching `main`.

### Historical EC2 worker incidents — not the current build path

No EC2 instances were present in the production account in `us-east-1` or
`us-east-2` at the September 21 verification. Do not provision or restore workers
without explicit owner approval. The July 29 incident, where cancelling a
CodePipeline execution left an orphaned worker process blocking subsequent jobs,
is historical evidence, not a reason to revive the EC2 path. Its diagnostic and
recovery details remain in the "EC2 pipeline worker: operational gotchas" section
of `.agents/done/task-aws-account-migration.md`. Never apply infrastructure changes
over an active deployment without a separately reviewed plan.

### Checking Deployment Status

Check the GitHub-hosted workflow runs, then the public site and relevant API
version endpoint. A retained AWS pipeline's old execution is not the current
deployment status.

```bash
gh run list --repo hashpass-tech/hashpass.tech --workflow github-hosted-static-site-deploy.yml --limit 5
gh run list --repo hashpass-tech/hashpass.tech --workflow github-hosted-tenant-site-deploy.yml --limit 5
gh run list --repo hashpass-tech/hashpass.tech --workflow infra-deploy.yml --limit 5
gh run view <RUN_ID> --repo hashpass-tech/hashpass.tech
```

See [DEPLOYMENT_MAP.md](apps/docs/docs/infra/DEPLOYMENT_MAP.md) for domain routing
and the canonical task for budget/trigger-guard results. The cost guard can be red
because the month is already over budget even when all trigger checks pass.

### Key Files

- `.github/workflows/github-hosted-static-site-deploy.yml` — primary core development build/deploy
- `.github/workflows/github-hosted-tenant-site-deploy.yml` — core production build/deploy
- `.github/workflows/lukas-landing-deploy.yml` — reusable Lukas S3/CloudFront build/deploy and live version guard
- `.github/workflows/aws-cost-report.yml` — read-only budget/manual-trigger collector with encrypted, private cost-alert deduplication state; apply `github-cost-report.yml` before promoting a workflow change that uses that state
- `.github/workflows/mobile-android-release.yml` — Android release CI
- `.github/workflows/infra-deploy.yml` — core database/API deployment
- `archive/amplify/config/amplify.yml` — archived Amplify build config (historical only)
- `packages/infra/sst.config.ts` — club docs SST configuration; BSL target fails closed
- `packages/infra/lambda/index.js` — Lambda handler for API routes
- `apps/mobile-app/package.json` — mobile version source of truth
- `apps/mobile-app/app.json` — Expo config
- `packages/tools/scripts/release.js` — version script
- `packages/tools/scripts/package-lambda.sh` — Lambda packaging script

## Context and Token Budget

- MCP tool discovery should be deferred when the gateway supports `tool_reference` (`ENABLE_TOOL_SEARCH=true` in local Claude settings). Use `/context` to check the actual baseline after restarting.
- Prefer bounded graph queries (`limit: 10` initially) and symbol snippets. Read large files in focused ranges. Save verbose test/build output to a local temporary file and return a short result plus relevant failures.
- Headroom's standalone MCP compresses explicitly supplied content. It does **not** remove messages already in Claude Code's conversation or replace native `/compact`. Do not invoke compression or statistics on every subtask or after native compaction.
- Use Headroom only when a specific large payload benefits from compression, retaining a way to retrieve the original. Avoid copying an already-read payload into another tool just to claim token savings.
- Use native `/compact` for a long active task; save a short handoff and use `/clear` when switching tasks. Repeated immediate recompaction calls for inspecting persistent instructions/tools and gateway usage accounting, not more compression calls.
- Historical fixes are in `docs/agent-history.md`. Read only the relevant heading when needed; do not preload that document.

## OTP Authentication (Native Mobile)

The native app uses a six-digit, single-use verification-code flow. The UI may
call this a magic link for compatibility, but the API never sends a login link
to the device. Email OTP, SMS phone enrollment, SMS registration, and account
deletion each have an explicit purpose and verifier.

- **Email login** (`/api/auth/otp` → `/api/auth/otp/verify`): the server asks
  Supabase Admin for one GoTrue token, creates a CSPRNG six-digit code, and
  stores only a keyed HMAC (`code_hmac`) in `public.otp_codes`. The raw code
  is delivered by email (or alongside SMS phone enrollment), expires after ten
  minutes, and invalidates any previous active email challenge. Verification
  calls `consume_email_otp` under a row lock, counts failed attempts (maximum
  five), marks the row used atomically, then calls GoTrue's `/auth/v1/verify`
  endpoint with an anon key from the same Supabase project.
- **SMS registration / phone enrollment** (`/api/auth/otp` and
  `/api/auth/phone`): the server stores only HMACs and the phone's last four
  digits in `public.sms_auth_challenges`. A registration requires both the SMS
  code and the email OTP before a session or phone binding is created. An
  authenticated user can enroll at most two active phones in
  `public.user_phone_authenticators`; the phone itself is stored as a keyed
  lookup HMAC, never plaintext. Delivery is limited atomically by
  `claim_sms_delivery_slot`.
- **Account deletion** (`/api/auth/delete-account-otp`): uses the same
  `otp_codes` table and atomic consumer with purpose `account-delete`, so a
  login code cannot authorize deletion.

The service-role client is the only database role allowed to read or consume
these records. `public.otp_codes` is the canonical email challenge table;
`public.sms_auth_challenges`, `public.sms_delivery_rate_limits`, and
`public.user_phone_authenticators` are the canonical SMS tables. There are no
separate legacy OTP tables. Migration V131 purges legacy plaintext rows and
removes the old plaintext `code` column and indexes; raw OTP values must never
be added back.

**Why direct fetch:** `supabase.auth.verifyOtp()` injects PKCE fields that cause
GoTrue to reject the request with "Only the token_hash and type should be
provided". The verify route therefore calls GoTrue directly and returns the
session to the client, which then calls `supabase.auth.setSession()`.

See `apps/docs/docs/auth/AUTH_FLOW.md#otp-and-sms-authentication` for the
complete flow, schema, migration order, retention rules, and verification
commands.

## Sign in with Apple (web and native iOS)

The current Apple integration is documented in
`apps/docs/docs/auth/SIGN_IN_WITH_APPLE.md`. Web/PWA uses Better Auth's browser
OAuth flow; iOS uses the native Apple sheet and exchanges its identity token
directly with Better Auth. The iOS path must receive the direct session token
and user response, persist the session through the Expo SecureStore client, and
let the auth-state machine route the user — it must not wait for a browser
redirect after the Apple PIN/passcode sheet closes. The exchange is bounded by
a 15-second timeout so a failed native handoff cannot leave the login screen in
an indefinite loading state.

## X (Twitter) social sign-in and callbacks

X has no native ID-token SDK. On iOS it must use the system authentication
session and on Android a Custom Tab, both initiated by Better Auth; do not
probe for, force-open, or depend on the installed X app. On web, Better Auth
consumes the OAuth response and establishes its cookie session before returning
to `/auth/callback`.

The callback route recognizes active Better Auth social markers for Google,
Apple, and X only when `oauth_in_progress` is set. A stale social marker must
fail as an unusable magic-link callback rather than falling through to the
tenant's primary provider. Keep the regression coverage in
`tests/auth/auth-callback-social.test.tsx` and
`tests/auth/useAuth-twitter.test.tsx` when changing this routing.

## Better Auth ↔ Supabase Identity Bridge (as of v1.8.273)

**Root cause this fixes:** Better Auth sign-ins (Google, for every tenant — see
above) only ever wrote to `ba_users` + `public.user`. They never created a
real Supabase `auth.users` row. Two consequences: (1) the BSL general-pass
provisioning trigger (`trg_auth_users_upcoming_bsl_general_passes`, `db/migrations/V010`/`V011`)
only fires on `auth.users` INSERT/UPDATE, so Better-Auth-only accounts never
got their automatic Chile 2026 / Colombia 2026 passes; (2) `user_roles` /
`event_roles` FK to `auth.users(id)`, so those accounts couldn't hold admin
roles either — same root cause as the FK-violation note in `V014`.

**Fix:** `syncBetterAuthUser` in `apps/mobile-app/lib/server/better-auth.ts`
now also calls `ensureSupabaseAccountForEmail` (shared helper in
`apps/mobile-app/lib/auth/supabase-admin-bridge.ts`, extracted from the
existing Directus OAuth bridge in `oauth/callback+api.ts` — same
`admin.createUser`/dedupe-by-email pattern, not a new mechanism) to create or
find a real Supabase `auth.users` row for the same email, **before** writing
`provider_ids.supabase` into the `public.user` registry sync. Runs on both
`create.after` and `update.after`, so a user whose bridge failed once
self-heals on their next profile update. This alone is enough to make the
pass trigger fire (it's `SECURITY DEFINER`, no session needed) and to unblock
admin-role grants (which resolve identity via `provider_ids.supabase`).

A second endpoint, `POST /api/auth/supabase-bridge`, additionally issues the
client a **real Supabase JWT session** (magic-link → `token_hash` →
`supabase.auth.verifyOtp()`, same "session bridge" pattern the Directus flow
already used) so the client can actually *read* RLS-gated tables (passes,
etc.), not just have the row exist server-side. Wired into `useAuth.ts` right
after every successful Better Auth Google sign-in (native ID-token path and
web `handleOAuthCallback`), fire-and-forget — a bridge failure never blocks
the Better Auth sign-in that already succeeded.

**`dbUserId` (in `useAuth.ts`) — why it's a separate field from `user`:**
`auth-session-machine.ts`'s `PROVIDER_PRIORITY` always prefers Better Auth's
own user object over the bridged Supabase session, so `user.id` from
`useAuth()` is Better Auth's own id format, NOT a real Supabase uuid — passing
it into any `uuid`-typed Supabase column throws Postgres `22P02` (`invalid
input syntax for type uuid`). `dbUserId` is sourced independently, straight
from `supabase.auth.onAuthStateChange`/`getSession()`, so it is always a real
uuid (or `null` before the bridge session lands) regardless of which
provider `user` currently resolves to. **Any code querying a Supabase table
by the signed-in user's id must use `dbUserId`, never `user.id`.** ~13 files
were audited and fixed for this in v1.8.273 (tutorial progress, blocking,
passes, meeting requests, networking stats, chat) — see
`apps/docs/docs/reference/mobile-app/db-user-id-pattern.md` for the full file
list and the reasoning for keeping this as its own field instead of folding
it into `user`.

Full architecture writeup: `apps/docs/docs/auth/USER_REGISTRY.md` and
`apps/docs/docs/reference/mobile-app/db-user-id-pattern.md`.

## DB Schema Conventions

### Table Naming
- **Singular nouns** — `user`, `pass`, `meeting` (not `users`, `passes`, `meetings`)
- **Exception:** `ba_users` keeps the `ba_` prefix to distinguish Better Auth's internal store from the canonical registry
- **`user_*` prefix tables** (`user_profile`, `user_balance`, etc.) use the prefix as a namespace — the entity after the underscore is the singular noun

### Canonical User Registry (`public.user`)
Provider-agnostic source of truth. All auth providers replicate here.

| Table | Purpose |
|-------|---------|
| `public.user` | Canonical registry — one row per unique email across ALL auth providers |
| `ba_users` | Better Auth's internal user store (BSL event platform only); configured via `user: { modelName: 'ba_users' }` in `lib/server/better-auth.ts` |
| `user_profiles` | Extended profile data; `user_id uuid → auth.users(id)` FK |
| `user_balances` | Token balances; `user_id uuid → auth.users(id)` FK |
| `user_roles` | Role assignments; `user_id uuid → auth.users(id)` FK |
| `user_transactions` | Token transaction log; `user_id uuid → auth.users(id)` FK |
| `user_blocks` | Blocked user pairs; `blocker_id/blocked_id uuid → auth.users(id)` FK |

Migration history: V004 (create), V005 (rename ba_users), V006 (singular rename + FKs).
See `apps/docs/docs/auth/USER_REGISTRY.md` for full schema and sync paths.

## Shared UI and Storybook contract

Read `PRODUCT.md` and `DESIGN.md` before frontend changes. The shared system lives
in `packages/ui/src/system`: import `@hashpass/ui/tokens` and
`@hashpass/ui/primitives` for cards, badges, chips, buttons and fields. Existing
application theme aliases use the same palette. Do not create screen-specific
radius, border or pill families.

Run `pnpm check:design-system`, relevant tests and typechecking. Changes to shared
primitives also require the production-component Storybook catalog and a real
Storybook build; never use a successful fallback after a failed build as proof.
Cover light/dark, phone/tablet/desktop, keyboard/disabled/loading/error states,
long translations and reduced motion. See `docs/design-system-storybook.md`.
Keep the design-debt baseline as an explicit legacy migration inventory, not an
allowance for new drift. Impeccable guidance supplements these local rules.
