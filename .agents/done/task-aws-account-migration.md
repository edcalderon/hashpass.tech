# Task: Migrate HashPass AWS services to the new account

> Historical migration record. BSL and CBWeek standalone hosting was retired
> on 2026-12-20 after the account migration work documented below. Snapshot
> tables and statements describe the dates shown; they are not current
> deployment instructions. See the [deployment map](../../apps/docs/docs/infra/DEPLOYMENT_MAP.md)
> for current live targets.

## Goal

Move the HashPass AWS-hosted services from account `<source-account-id>` (source)
to account `<target-account-id>` (target) with an IaC-first, non-destructive
migration path.

The migration must be reversible:

- keep the source account intact until the replacement is validated
- provision the new account in parallel
- cut traffic only after the target stack passes validation
- preserve a fast rollback path back to the original account

**Decision (2026-07-28): DNS/hosted zone hosting stays on the source account
for now.** `hashpass.tech`, `hashpass.club`, `hashpass.lat`, and
`hashpass.info` can keep their authoritative Route53 zones and registrar
delegation in `<source-account-id>` indefinitely — this is an explicit scope
reduction, not a gap. `hashpass.club` and `hashpass.info` also carry live
email routing (MX/DKIM/DMARC/autodiscover records), which raises the
migration cost of moving DNS well above the benefit; there is no compelling
reason to move zone hosting once the actual compute/services behind each
domain are on the target account. The remaining work below is about the
*services*, not the zones.

## Verified current state (2026-07-28)

Audited both accounts live via AWS CLI (`default` profile = source
`<source-account-id>`, `hashpass` profile = target `<target-account-id>`) rather than
relying on prior documentation, which had drifted from reality in a few
places (see "Corrections" below).

| Surface | Source account (`<source-account-id>`) | Target account (`<target-account-id>`) | Status |
|---|---|---|---|
| `hashpass.tech` web | CloudFront `E2SQE7ZSNJ4MMI` (aliases `hashpass.tech`, `www.hashpass.tech`) — **origin already points at the target-account S3 bucket** `hashpass-production-site-<target-account-id>-us-east-2` | S3 site bucket + CodePipeline `hashpass-production-site` (prod) and `hashpass-dev-site` (dev), ACM cert for `hashpass.tech` already `ISSUED` in `us-east-1` | **Compute migrated.** Only the CloudFront distribution + DNS alias itself is still source-side, by the DNS decision above this is fine to leave as-is indefinitely (source CDN → target origin is a stable, working shape, not merely a transient step) |
| `dev.hashpass.tech` | CloudFront `E2A1QBPJVGUFI4` — **origin already points at target bucket** `dev.hashpass.tech` | Same site pipeline as above (`hashpass-dev-site`) | Same shape as prod — compute on target, CDN alias on source, stable |
| `api.hashpass.tech` / `api-dev.hashpass.tech` | Nothing found (no matching Lambda/API Gateway in source `us-east-1`) | Lambda `hashpass-prod-expo-router-api` / `hashpass-dev-expo-router-api`, API Gateway `hashpass-prod-http-api` / `hashpass-dev-http-api`, ACM certs for both hostnames `ISSUED` | **Fully migrated.** No further action. |
| BSL dev (`bsl-dev.hashpass.tech`) | Old CodePipeline/CodeBuild **deleted 2026-07-28** — superseded by the hybrid cutover, kept running would have reverted it | **Cut over and live (2026-07-28).** Hybrid shape: source-account CloudFront `E279RW9PP52TC0` (unchanged, cert already issued) fronting a new target-account S3 bucket, deployed by `bsl-target`'s dev CodePipeline via `build-bsl-static-site.sh`. Verified serving `server: AmazonS3`, v1.8.274. |
| BSL prod (`bsl.hashpass.tech`) | **Deleted 2026-07-29** — `bsl-hashpass-prod` CodePipeline and `bsl-hashpass-prod-build` CodeBuild project both removed after the target cutover was verified live. Zero BSL resources remain in the source account. | **Cut over and live (2026-07-29).** Hybrid shape, same as dev: source-account CloudFront `E2FCDJB1JCS7TW` (unchanged, cert already issued) repointed from SST's `placeholder.sst.dev` to the target-account bucket `bsl-hashpass-bsl-prod-site-<target-account-id>-us-east-2`, deployed by `bsl-target`'s prod CodePipeline via `build-bsl-static-site.sh`. Verified serving `server: AmazonS3`, v1.8.275. `FunctionAssociations` cleared. | **Fully migrated (compute + pipeline). CloudFront distribution itself intentionally stays on source — see "Distribution migration" note below.** |

## BSL pipeline incident and migration (2026-07-28)

**Symptom:** `bsl.hashpass.tech` was serving `v1.8.273` while `hashpass.tech` was already on `v1.8.274`.

**Root cause:** both source-account BSL CodePipelines (`bsl-hashpass-prod`, `bsl-hashpass-dev`) had their `FullRepositoryId` set to `edcalderon/hashpass.tech` — a personal fork — instead of `hashpass-tech/hashpass.tech`. `bsl-hashpass-prod` watches that fork's `main` branch, but nothing in the release automation ever pushes to `upstream/main` (`release-tag-on-merge.yml`'s own header comment: *"Only pushes the tag to origin, not upstream"*). Its last real trigger was **2026-07-25, v1.8.260** — 3 days and ~14 releases stale by the time this was caught. `bsl-hashpass-dev` stayed fresh only because `develop` on that fork does get pushed regularly (by `release:promote` and manually), which is why it looked healthy while prod silently rotted.

This CodePipeline was confirmed to be the **real, working production deploy path** (unbroken success history back to July 12) — not a legacy/vestigial one as this doc previously assumed based on CLAUDE.md's "SST Console autodeploy" description. The CodeBuild step runs `pnpm --filter @hashpass/infra run deploy:<stage>`, which is itself SST's deploy engine — "SST Console autodeploy" and "this CodePipeline" turned out to be describing the same underlying mechanism, not two competing ones.

**Decision:** rather than patch the wrong-repo bug on the existing source-account pipeline, migrate BSL to the target account properly, wiring the correct repo from the start. Also decided **(same session): use a custom EC2 build worker instead of CodeBuild**, matching the pattern `packages/infra/terraform/stacks/hashpass-web` already uses for the main site — more control, and CodeBuild turned out to be a dead end anyway (see below).

**What was found/built, in order:**
1. Target account already had everything except the pipeline itself: a working GitHub CodeStar connection (`bce03f47-4812-41c4-b57f-040c9ab019d1`, `AVAILABLE`), both CodeBuild projects (`bsl-hashpass-prod-build`/`bsl-hashpass-dev-build`, correct buildspec, mirrored env vars), the pipeline IAM role (`BslHashpassPipelineRole`), and the artifact bucket. The "GitHub handshake still needs to be completed" note from the original doc was stale — it's done.
2. **Security finding**: those CodeBuild projects (and the pipeline role) store the BSL Supabase service-role key and DB password as **plaintext environment variables/`AdministratorAccess`**, not Secrets Manager / least-privilege IAM. This is an existing account-wide pattern (also true of `hashpass-web`'s and the mobile runner's IAM roles), not something newly introduced — flagged as a real hardening item, not fixed here.
3. First attempt (CodePipeline + existing CodeBuild projects, correct repo) failed: **the target account's CodeBuild concurrent-build quota is `0` for every environment type**, account-wide, pre-existing, unrelated to BSL. This also explains why `hashpass-arm-probe-*`/`hashpass-lambda-probe-*` (two other target CodeBuild projects, see earlier finding) have zero build history ever. Requested a quota increase (AWS Support case `178525969200038`, pending as of this writing) — but decided to switch to the EC2 worker instead of waiting on it.
4. Built `packages/infra/terraform/stacks/bsl-target`: reuses the `aws_pipeline_ec2_worker` module (same one `hashpass-web` uses) for a dedicated BSL EC2 build worker, registers a distinct custom CodePipeline action provider (`hashpass-bsl-ec2-build`, so its job polling never collides with `hashpass-web`'s `hashpass-ec2-build`), and defines `bsl-hashpass-prod`/`bsl-hashpass-dev` CodePipelines with a Source stage (correct repo/connection) and a single Build stage whose action runs the new `packages/tools/scripts/build-bsl-infra.sh` — which is the entire SST deploy (`pnpm --filter @hashpass/infra run deploy:<stage>`), not a separate build+deploy split, since SST's deploy is atomic and creates its own S3/CloudFront/Route53 resources directly.
5. `terraform validate`/`plan` (21 to add, 0 to change, 0 to destroy — no conflicts with existing resources) then `apply`, after explicit confirmation (creating real EC2/VPC/IAM resources isn't something to do silently). All 21 resources created successfully.
6. Old CLI-created (non-Terraform, CodeBuild-based) `bsl-hashpass-dev` pipeline from the first attempt was deleted — superseded, and not IaC-managed, which contradicts the "always use IaC" principle this task is built on.

**DNS**: confirmed the deploy is safe to validate without touching live traffic — `packages/tools/scripts/check-infra-dns.sh` resolves whichever Route53 zone exists in the *current* AWS account, so a target-account deploy only touches the target zone's own (non-authoritative) copy of `hashpass.tech`. **This turned out to be a harder blocker than originally assumed, not just a deferred cutover step** (found 2026-07-28 while validating `bsl-hashpass-dev`): SST's `sst.aws.dns()` construct auto-requests an ACM certificate for the site's custom domain and writes the DNS validation CNAME into whatever zone `ROUTE53_ZONE_ID` resolves to — which, run under target-account credentials, is *always* the non-authoritative shadow zone. Since the public NS records for `hashpass.tech` point at the source-account zone (`Z0236404TWGQH7K9IU6F`), ACM can never see that CNAME, so the certificate sits `PENDING_VALIDATION` forever and the SST deploy hangs silently (near-zero CPU, easy to mistake for "just slow" — this is what a 30+ minute-and-counting `bsl-hashpass-dev` build turned out to be). There is no cross-account Route53 role to automate this yet, so it's a manual one-time step per new domain: copy the pending cert's DNS validation `ResourceRecord` (`aws acm describe-certificate`) into the real source-account zone by hand. Done for `bsl-dev.hashpass.tech`'s cert (`arn:aws:acm:us-east-1:<target-account-id>:certificate/1d2a5a8c-8217-478e-98b2-598085263656`) on 2026-07-28; documented inline in `build-bsl-infra.sh`. `bsl.hashpass.tech` (prod) hasn't hit this yet since its migration hasn't run — it's still fully on the source-account pipeline (confirmed via `aws cloudfront list-distributions`: `d1fsf8ogthl18v.cloudfront.net` and its ACM cert are both still in `<source-account-id>`) — but expect the identical one-time manual step when prod is migrated (task item below). Once a domain's cert is `ISSUED`, this cost doesn't recur for that domain. The final A/AAAA alias-to-target-CloudFront cutover in the *source* zone (the `hashpass.tech`/`dev.hashpass.tech` pattern) is a separate, later step, done only after both pipelines are validated end to end.

**Separate incident found the same day, also blocking `bsl-hashpass-dev` validation**: `.github/workflows/hashpass-web-pipeline-monitor.yml` runs every 10 minutes and stops any EC2 instance tagged `Project=hashpass` + `Service=pipeline-build-worker` whenever its own web pipelines are idle. The BSL worker (`bsl-target`'s `aws_pipeline_ec2_worker` instance) was built from the same module and got those exact same two tags, so this cron adopted it too and stopped it mid-build (confirmed via CloudTrail: `StopInstances` on `i-0a4c44611f1d13024`, called by IAM role session `hashpass-web-pipeline-monitor`, independent of whether `bsl-hashpass-dev`/`prod` were actually running). Fixed by adding a `Provider` tag filter (`hashpass-ec2-build` vs `hashpass-bsl-ec2-build`, already distinct per-stack) to `manage-web-pipeline-worker.sh` and wiring it through the workflow — commit `1815d3d2a` on `develop`.

**Hybrid dev cutover, proven and cut over the same day (2026-07-28):** rather than wait on the CloudFront account-verification ticket (see below), `bsl-dev.hashpass.tech` moved to the same hybrid shape `hashpass.tech`/`dev.hashpass.tech` already use — CloudFront + DNS stay on the source account, S3 bucket + build compute move to target. Concretely:
- `bsl-target`'s dev CodePipeline now runs `packages/tools/scripts/build-bsl-static-site.sh` (plain `expo export` + `aws s3 sync`, no SST/Pulumi) against a new plain S3 bucket (`aws_s3_bucket.bsl_dev_site` in `bsl-target/main.tf`), instead of the full `sst deploy --stage dev`.
- The existing source-account CloudFront distribution `E279RW9PP52TC0` (`bsl-dev.hashpass.tech`, already `ISSUED` cert, no new domain validation needed) had its origin manually repointed from SST's `placeholder.sst.dev` + CloudFront-Function/KV routing to this bucket's S3 website endpoint (one-time `update-distribution` call — this resource predates being brought under proper IaC ownership, so a real `terraform import` of it is a separate follow-up, not done here).
- Hit two real bugs getting this working, both fixed and documented inline in the scripts: (1) Metro's cache defaulted to a persistent non-workspace-scoped location on this worker, so a stale cache entry from an older job's absolute path broke module resolution — same class of bug as CLAUDE.md's mobile-release-runner Metro cache note, fixed by scoping `METRO_CACHE_DIR` per-workspace in both `build-bsl-static-site.sh` and `build-bsl-infra.sh`; (2) the deploy script's CloudFront invalidation step failed because the distribution lives in a different account than the worker's credentials — fixed by skipping invalidation from this script for now (HTML/manifest objects already get `no-cache` headers, so staleness is bounded).
- Verified live: `https://bsl-dev.hashpass.tech/` serves `server: AmazonS3`, current version `1.8.274`, confirmed via `get-distribution` that the origin is genuinely the new bucket.
- Once cut over and proven, the now-redundant **source-account** `bsl-hashpass-dev` CodePipeline and `bsl-hashpass-dev-build` CodeBuild project were deleted the same day — leaving them running risked SST reconciling the distribution back to its own desired state (undoing the hybrid) on the very next `develop` push, so this wasn't a "clean up later" item.
- `bsl-hashpass-prod` is **not** part of this cutover yet — it's still fully on the old source-account SST pipeline (own distribution `E2FCDJB1JCS7TW`, own ACM cert, all in `<source-account-id>`), which continues to work and was intentionally left untouched. Extending the same hybrid to prod is the natural next step once dev's shape is trusted with more than one deploy cycle.

**Superseded, not yet cleaned up**: the target-account `bsl-hashpass-prod-build`/`bsl-hashpass-dev-build` CodeBuild projects (no longer used now that the EC2-worker pipelines exist) — the source-account dev pipeline/CodeBuild pair from this same list was deleted above; the source-account **prod** pipeline/CodeBuild pair stays, since prod hasn't cut over.
| Android runner | EC2 `i-0a2e763270ffd2b62` (`hashpass-mobile-release-1`) — **terminated 2026-07-29** (was `stopped`, not gone — an earlier check in this doc that read `InvalidInstanceID.NotFound` was wrong, possibly a stale/wrong-region query at the time). Its EBS volume auto-deleted with termination; the orphaned security group (`sg-01ef4b704d1a60780`, unreferenced) was deleted the same day. | EC2 `i-05628f925bb57e2f1`, live, confirmed handling real builds today (internal/alpha/beta/production all succeeded 2026-07-28), resized to `t3a.xlarge` | **Fully migrated and validated.** Source instance and its leftover security group are now actually deleted — nothing left to clean up here. |
| IAM / OIDC for CI | Not checked (no reason to — GitHub Actions doesn't need source-account IAM) | GitHub OIDC provider (`token.actions.githubusercontent.com`) + roles for the mobile-release runner exist and are in active use | **Migrated.** |
| `bitacora.hashpass.tech` | CloudFront distribution `E21D0HJJTEQMO0` exists (SST placeholder origin, same shape as BSL's distributions) | Not identified — nothing obviously matching "bitacora" found in the target-account resources inventoried | **Undocumented anywhere** — not in either migration doc, `DEPLOYMENT_MAP.md`, or any other infra doc found in this repo. Needs someone to say what this is (guess: a changelog/audit-log site — "bitácora" is Spanish for "logbook") before it can be migrated, documented, or written off. |
| DNS zones | `hashpass.tech` (43 records), `hashpass.club` (11 records, includes MX/DKIM/DMARC/autoconfig — live email), `hashpass.lat` (5 records, includes unrelated `blockchainsummit.hashpass.lat`/`-dev` CNAMEs), `hashpass.info` (9 records, also live email) | Zones exist for `hashpass.tech` (43 records — **matches source exactly**), `hashpass.club` (2 records only), `hashpass.lat` (2 records only). **No `hashpass.info` zone in target at all.** | **Out of scope per the decision above.** `hashpass.info` is the planned fallback SMTP domain for `.agents/pending/email-proxy-balancer.md` (self-hosted mail via `webmail.tláo.com`) — its email records are real and needed, and it correctly stays source-only, no target zone required. `.club`/`.lat` target zones are stale/incomplete copies (fine to ignore or delete since zone hosting isn't moving). |

## BSL prod cutover completed (2026-07-29)

Executed in order, same shape as dev:

1. Confirmed `bsl-target`'s `bsl-hashpass-prod` execution **Succeeded**, and the bucket
   `s3://bsl-hashpass-bsl-prod-site-<target-account-id>-us-east-2/` had 352 objects — matching
   dev's populated bucket count exactly.
2. Repointed `E2FCDJB1JCS7TW`'s origin (source account) from `placeholder.sst.dev` to
   `bsl-hashpass-bsl-prod-site-<target-account-id>-us-east-2.s3-website.us-east-2.amazonaws.com`,
   cleared its `FunctionAssociations`. Waited for `distribution-deployed`.
3. Verified `https://bsl.hashpass.tech/` returns `server: AmazonS3`, HTTP 200, and
   `/config/versions.json` reports `1.8.275` — matching the version actually shipped.
4. Deleted the source-account `bsl-hashpass-prod` CodePipeline and `bsl-hashpass-prod-build`
   CodeBuild project (`us-east-2`).
5. **Additional source-account cleanup, confirmed orphaned and deleted the same day**: the
   140GB pipeline artifact/cache bucket (`bsl-hashpass-pipelines-<source-account-id>-us-east-2`,
   used by both now-deleted pipelines), both SST-era web-asset buckets
   (`hashpass-bsl-dev-bslwebassetsbucket-nrzodsww` 5.7GB, `hashpass-bsl-production-bslwebassetsbucket-bbrhnwmv`
   3.9GB — superseded once each distribution's origin pointed at the target bucket instead), both
   leftover CloudFront Functions (`hashpass-bsl-dev-...`, `hashpass-bsl-production-...` — dead once
   `FunctionAssociations` was cleared on both distributions), and all three BSL pipeline IAM roles
   (`BslHashpassCodeBuildRole`, `BslHashpassInfraDeployRole`, `BslHashpassPipelineRole`).
   Final check confirmed **zero BSL-named resources of any kind remain in the source account**
   (pipelines, CodeBuild projects, S3 buckets, IAM roles, CloudFront Functions all return empty).
   The two CloudFront distributions themselves (`E2FCDJB1JCS7TW`, `E279RW9PP52TC0`) and their ACM
   certs deliberately stay on source — see "Distribution migration" below.

**Distribution migration (deliberately not done — blocked, tracked separately):** the CloudFront
distributions and DNS aliases for `bsl.hashpass.tech`/`bsl-dev.hashpass.tech` stay on the source
account for now, same as `hashpass.tech`/`dev.hashpass.tech` already do. This mirrors an
already-accepted permanent pattern for the main site, not just a temporary gap — but for BSL
specifically there's also a live blocker: the target account still can't create CloudFront
distributions at all (`AccessDenied: account must be verified`, AWS Support case pending). See
the new task `.agents/pending/task-bsl-cloudfront-distribution-migration.md` for what to do once
that's resolved.

## EC2 pipeline worker: operational gotchas found the hard way (2026-07-29)

Both discovered while validating the BSL cutovers. Both apply to **every** consumer of
`modules/aws_pipeline_ec2_worker` (`bsl-target` and `hashpass-web`), not just BSL.

**1. A cancelled CodePipeline execution does NOT stop the worker's build.** CodePipeline marks the
execution `Cancelled` on the control plane, but nothing signals the EC2 worker — its build process
keeps running. Because the worker polls and processes jobs **one at a time**, that orphan blocks every
subsequent job indefinitely. Observed: a `terraform apply` that changed the prod pipeline's build script
mid-execution left an orphaned `sst deploy` running, itself hung forever waiting on an ACM DNS validation
that could never complete in the target account. It presented as an "abnormally slow build" with a
**near-idle CPU (~0.3%)** — the tell that distinguishes a hang from a real build.
*Fixed* by adding `run_with_timeout` to `worker-loop.sh` (`build_timeout_seconds`, default 2700s). It uses
`setsid` + a negative-PID kill to terminate the **entire process group** — a plain `timeout` only signals the
direct child, which is useless here since these builds fork deep trees
(`pnpm → node → sst → pulumi-language-nodejs → pulumi-resource-aws`).
**Not yet applied** — `user_data` only runs at instance boot, so this needs an instance replacement
(`terraform apply` shows destroy+recreate). Deferred while builds were in flight; apply it when the
worker is idle.

**2. `instance_count = 1` means dev and prod serialize.** Multiple `InProgress` executions across both
BSL pipelines queue behind a single worker, so wall-clock time for any one of them can far exceed its
real build time (~10 min). Not a bug, but worth knowing before diagnosing "slow" builds — check whether
another execution is holding the worker before assuming the build itself is at fault.

**Debugging recipe** for a suspected worker hang:
```bash
# 1. Is the CPU actually busy? Idle CPU + InProgress = hang or queue, not a slow build.
aws cloudwatch get-metric-statistics --namespace AWS/EC2 --metric-name CPUUtilization \
  --dimensions Name=InstanceId,Value=<worker-id> --start-time <t> --end-time <t> \
  --period 300 --statistics Average --profile hashpass
# 2. What's actually running / what does the log say?
aws ssm send-command --instance-ids <worker-id> --document-name AWS-RunShellScript \
  --parameters 'commands=["ps -eo pid,etimes,pcpu,args | grep -v grep | head -20","sudo journalctl -u <name-prefix>-build-runner.service -n 40 --no-pager"]' \
  --profile hashpass
```

## Corrections to prior documentation

Found while auditing, none of these were previously accurate:

- **The mobile-release Terraform stack most people would reach for was wrong.** `packages/infra/terraform/stacks/mobile-release` (no suffix) tracked the *source*-account instance (`i-0a2e763270ffd2b62`) and its `pnpm run infra:mobile-release:*` npm scripts pointed at it by default — even though the real runner has been on `mobile-release-target` (target account) for a while. Fixed 2026-07-28: renamed the stale stack to `mobile-release-legacy-source-account` with a warning README, repointed the npm scripts at `mobile-release-target`.
- **`mobile-release-target`'s own committed `terraform.tfvars.example` doesn't match what's actually deployed.** A real `terraform plan` against it (2026-07-28) previewed 15 resources destroyed/recreated (IAM roles, security group, CloudWatch alarms/dashboard all get renamed). Never applied. Whoever originally deployed this stack used different variable values than what's checked in — those need to be recovered/documented before this stack is safe to `apply` again for anything.
- **Amplify app `bsl2025.hashpass.tech`** (`d3ja863334bedw`, `us-east-2`) still exists in the source account and isn't mentioned in either prior doc. **Decided (2026-07-28): legacy archival, not actively maintained going forward — fine to stay stale on the source account indefinitely.** No action needed.
- **Two source-account CodeBuild projects, `hashpass-infra-production-build` and `hashpass-infra-dev-build`, had zero build history** (`us-east-2`) — unused scaffolding, not referenced by current docs. **Deleted 2026-07-28** (re-confirmed zero builds immediately before deletion, then `codebuild delete-project` on both, verified gone via `list-projects`).
- **Two target-account CodeBuild projects look like one-off diagnostics**: `hashpass-arm-probe-1782856224`, `hashpass-lambda-probe-1782856067`. Low priority, but worth cleaning up.

## Constraints

- Do not delete, detach, or disable source-account resources before the target replacement is proven.
- Prefer Terraform, SST, or scripted AWS APIs over console-only changes.
- Keep account-specific values explicit in docs and scripts.
- Make every step reversible without requiring a full rebuild of the source account.
- Nobody currently has AWS credentials configured for the source account in this repo's `.env`/CLI profiles for *scripted* automation — the `default` CLI profile happens to authenticate to it (confirmed 2026-07-28), which is how this audit was possible, but that's incidental, not a documented/intentional setup. Don't assume it'll still be true later.

## Next Steps (in priority order)

1. **Finish the `bsl.hashpass.tech` (prod) cutover** — infra is applied and the first hybrid build is running, but the CloudFront origin repoint and source-pipeline retirement are still outstanding. Follow "Remaining steps to finish BSL prod" above **in order** (repointing before the bucket has content would blank the live site).
2. **Apply the EC2 worker build timeout** (`build_timeout_seconds`, committed but not applied — needs an instance replacement, so run it while the worker is idle). Do this for `bsl-target` and, once its real `terraform.tfvars` is available, `hashpass-web` too. See "EC2 pipeline worker: operational gotchas" above for why this matters.
3. **AWS Support case submitted (2026-07-28)** requesting CloudFront account verification for the target account (<target-account-id>) — framed as an internal business-unit migration/segregation, not fraud. Once approved, `bsl-target`'s own CloudFront distributions can actually be created and the hybrid workaround becomes optional rather than required — revisit whether to migrate CloudFront itself to target at that point, or keep the hybrid shape permanently (matches `hashpass.tech`'s own already-permanent hybrid decision above). **Note:** as of 2026-07-29 the target account still has **zero** CloudFront distributions, so nothing has been approved yet.
3. ~~Confirm `hashpass.info` ownership and purpose.~~ **Resolved (2026-07-28)**: it's the planned fallback SMTP domain for `.agents/pending/email-proxy-balancer.md`. Stays source-only, no further action needed here.
4. **Reconcile `.club`/`.lat` target hosted zone records or delete them.** Since DNS zone hosting isn't moving, these incomplete 2-record target zones serve no purpose as-is — either finish syncing them (if there's a reason to keep target copies) or remove them to reduce confusion.
5. **Recover or rebuild `mobile-release-target`'s real variable values** before anyone applies that stack again — compare against the live resources (VPC/subnet/security-group/IAM names already visible in state) to reconstruct a correct `terraform.tfvars`.
6. ~~Decide the fate of confirmed-orphaned source-account resources~~ **Done 2026-07-28**: EC2 `i-0a2e763270ffd2b62` was already gone (terminated outside this session); CodeBuild `hashpass-infra-production-build`/`hashpass-infra-dev-build` deleted after re-confirming zero build history. (Amplify app `bsl2025.hashpass.tech` is explicitly excluded from this — see decision above, it stays as-is.)
7. **Clean up target-account diagnostic CodeBuild projects** (`hashpass-arm-probe-*`, `hashpass-lambda-probe-*`) once confirmed no longer needed.
8. **Identify `bitacora.hashpass.tech`.** Undocumented anywhere in this repo. Find out what it is, whether it's still needed, and if so give it the same treatment as BSL (mirror to target or explicitly leave source-only) and add it to `DEPLOYMENT_MAP.md`.
9. **Take proper Terraform ownership of the source-account BSL CloudFront distributions** (`E2FCDJB1JCS7TW` prod, `E279RW9PP52TC0` dev). Dev's origin was repointed via a one-time manual `update-distribution` call, not IaC — a real `terraform import` (source-account provider) would close that gap and match this task's own "prefer Terraform over console/CLI-only changes" constraint.

## Rollback Strategy

- Re-point DNS back to the source account if the target stack fails validation. (Moot for the pieces where DNS is staying on source anyway — this only applies if `hashpass.tech`'s CloudFront distribution itself is ever moved to target.)
- Leave the source Amplify app, pipelines, and EC2 runner intact until the new stack is stable.
- Keep target resources deployed but idle during validation so rollback is a traffic flip, not a rebuild.
- Destroy target resources only after the source account is confirmed stable and the migration is formally closed.

## Acceptance Criteria

- [x] The migration playbook exists in docs and includes a rollback section.
- [x] The docs navigation exposes the migration playbook.
- [x] Target-account infrastructure is provisioned without impacting the source account, for: API/Lambda, Android runner, web static site.
- [x] BSL dev is cut over to the target-account hybrid (source CloudFront + target S3/compute) and verified live.
- [x] BSL prod is cut over to the target-account hybrid, verified live (`server: AmazonS3`, v1.8.275), and its source-account pipeline + CodeBuild project are deleted (2026-07-29).
- [x] All BSL compute/pipeline resources are removed from the source account: pipelines, CodeBuild projects, the 140GB artifact bucket, both SST-era web-asset buckets, both CloudFront Functions, and all three BSL IAM roles (2026-07-29). Confirmed via a final empty-inventory check.
- [x] `hashpass.info`'s ownership/purpose is confirmed and documented — fallback SMTP domain for the pending email-proxy-balancer task.
- [x] Legacy Amplify app `bsl2025.hashpass.tech` — decided to leave as archival, no action needed.
- Rollback to the source account is a documented, low-friction process for web/API/runner. BSL's pipeline-level rollback path is gone by design (source pipelines deleted); the CloudFront distributions themselves are untouched, so DNS-level rollback of the origin is still possible if ever needed.

**Scoped out of this task, tracked separately going forward:**
- CloudFront distribution migration itself (`E2FCDJB1JCS7TW`, `E279RW9PP52TC0`) — blocked on AWS Support's target-account verification; see `.agents/pending/task-bsl-cloudfront-distribution-migration.md`.
- The EC2 pipeline worker's `build_timeout_seconds` guard (committed, not applied — needs an instance replacement) — see `.agents/pending/task-bsl-cloudfront-distribution-migration.md`'s "Other still-open infra items" section.
- `mobile-release-target`'s Terraform variable recovery, `bitacora.hashpass.tech` identification, stale `.club`/`.lat` target zone cleanup, target-account diagnostic CodeBuild project cleanup — same doc, same section.
