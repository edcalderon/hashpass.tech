# Deployment Map

This is the operational source of truth for live HASHPASS delivery. Always use
the `hashpass` AWS profile; `default` is legacy LSTS cleanup-only. Build routing
below was verified on **2026-12-20**; BSL and CBWeek web hosting is retired.

## Domain → hosting

| Domain | Serving service | Authorized AWS profile | Deployment path |
| --- | --- | --- | --- |
| `hashpass.tech`, `www.hashpass.tech` | CloudFront + S3 static site | `hashpass` | [`github-hosted-tenant-site-deploy.yml`](../../../../.github/workflows/github-hosted-tenant-site-deploy.yml), target `production`, matching `main` pushes |
| `dev.hashpass.tech` | CloudFront + S3 static site | `hashpass` | [`github-hosted-static-site-deploy.yml`](../../../../.github/workflows/github-hosted-static-site-deploy.yml), matching `develop` pushes |
| `api.hashpass.tech`, `api-dev.hashpass.tech` | Lambda + API Gateway, `us-east-1` | `hashpass` | Corresponding core web deploy with version-endpoint guard |
| `bsl.hashpass.tech`, `bsl-dev.hashpass.tech`, `cbweek.hashpass.tech`, `cbweek-dev.hashpass.tech`, `cbweek2026.hashpass.tech` | Retired; DNS and CloudFront removed, stored site objects retained privately | n/a | No deployment target |
| `hashpass.club` | GitHub Pages | n/a | `club-v*` release workflow |
| `hashpass.link`, `hpass.id`, `hashp.link` | Shared Lambda + API Gateway | `hashpass` | Terraform-managed links API |
| `hashpass.lat`, `www.hashpass.lat` | CloudFront Function 301 to `https://hashpass.tech` (path and query preserved), unused OAC S3 origin | `hashpass` | `packages/infra/terraform/stacks/hashpass-lat-redirect` (reuses `modules/aws_domain_redirect`; BSL-specific host records were removed) |
| `localproof.org`, `www.localproof.org` (current, live as of 2026-10-03) | CloudFront + private OAC-protected S3, serving the LocalPass offline-tourism MVP (`apps/localpass`) | `hashpass` | `packages/infra/terraform/stacks/localproof` provisions the infra (`apex_target = "cloudfront"`, the default); deploy is a manual `pnpm --filter @hashpass/localpass build` + `aws s3 sync` + CloudFront invalidation (no GitHub Actions deploy workflow yet — hackathon MVP). Registrar NS records are already cut over to this zone's Route53 name servers and the ACM cert is `ISSUED` — the apex is reachable over HTTPS today, not just the `*.cloudfront.net` fallback. |
| `localproof.org`, `www.localproof.org` → GitHub Pages (prepared, **not yet applied**) | GitHub Pages serving [`hashpass-tech/localproof.org`](https://github.com/hashpass-tech/localproof.org)'s own hand-authored marketing/docs site; `app.localproof.org` takes over serving `apps/localpass`'s PWA via the same CloudFront+S3 stack | `hashpass` | Flip `apex_target = "github_pages"` in the `localproof` Terraform stack (`terraform plan` already verified: 8 to add, 2 to change, 8 to destroy — ACM cert replaced with `create_before_destroy`, no validation gap). The standalone repo already has its own Pages deploy workflow (`.github/workflows/pages.yml`) and `CNAME` file, pushed and verified live-deploying at its `*.github.io` URL; it only needs DNS to actually point at it. Pending an explicit go/no-go since it changes what the bare `localproof.org` apex currently serves to real visitors. |

## Retired event hosting

BSL and CBWeek standalone web hosting was retired on 2026-12-20. The hostnames
listed above have no DNS, CloudFront distribution, deployment role, pipeline,
or build job. The core app keeps event records and routes for historical event
data; those event slugs do not recreate a standalone host. The S3 site objects
remain private for archival recovery. Auth and API CORS allowlists exclude the
retired hosts. The core redirect script has best-effort redirects in case an
old hostname is routed to the core site later; it is not a hosting target.

The 2026 BSL campaign publish workflows are also retired. Their source assets,
rendering code, and storage checks remain as historical material; the storage
workflow only tests archived campaign data and does not publish it.

## Repository sync

| Source | Sync model | AWS profile | Deployment path |
| --- | --- | --- | --- |
| `apps/localproof-site` (monorepo) ↔ [`hashpass-tech/localproof.org`](https://github.com/hashpass-tech/localproof.org) | Two-way `git subtree` sync, not a one-way mirror | n/a | Monorepo → standalone: [`localproof-site-sync.yml`](../../../../.github/workflows/localproof-site-sync.yml), triggered on `main` pushes touching `apps/localproof-site/**`, needs a `LOCALPROOF_SITE_SYNC_TOKEN` repo secret. Standalone → monorepo: `sync-to-monorepo.yml` in that repo opens a PR against `develop` on every push to its `main`, needs a `MONOREPO_SYNC_TOKEN` secret set there. |

## Account boundary

The `hashpass` account owns the authoritative `hashpass.tech` Route 53 zone,
the current build/deploy targets, API, and USD 50 monthly budget. BSL and CBWeek
hosting routes were removed from the authoritative zones.
Verify STS identity against private `AWS_TARGET_ACCOUNT_ID` without printing
account IDs before mutations. The repository-level `AWS_ACCOUNT_ID` belongs
to older infrastructure workflow configuration and does not match production;
do not reuse or overwrite it without auditing its consumers.

The `default` account is not a production fallback. Its old Amplify sites,
disabled CloudFront distributions, and stale HashPass configuration are being
retired. Do not point DNS, pipelines, or application configuration at it.

## Build compute and retained recovery

The primary workflows build without AWS credentials on standard GitHub-hosted
`ubuntu-latest` runners, then use separate scoped OIDC deploy jobs. Tenant
deployment environments enforce the target's source branch. Manual dispatch
defaults to build-only; publishing requires `deploy=true`.

The core production-site workflow also applies core database migrations on
`develop` pushes. Since `develop` has no production site target, its site build
and deploy jobs are explicitly skipped; only the development database migration
runs. On `main`, the workflow resolves the production target and can build and
deploy the production site after migration succeeds.

The two remaining AWS core site pipelines are **manual recovery only**: no V2
push triggers and explicit source `DetectChanges=false`:

- `hashpass-dev-site`
- `hashpass-production-site`

BSL pipelines, CodeBuild projects, deploy roles, EC2 workers, CloudFront
distributions, and DNS routes were removed on 2026-12-20. The remaining core
pipelines are available for owner-approved recovery; they are not normal
release triggers. No EC2 instances were present
in `us-east-1` or `us-east-2` at verification. Do not provision or re-enable
workers without explicit owner approval. See [github-outage-monitor.md](github-outage-monitor.md)
for outage detection and the internal canonical build-cost record for verified
deployment evidence, recovery safeguards, and remaining cost observation.
Historical EC2 hang diagnostics are not instructions to restore that build
path.

[`infra-deploy.yml`](../../../../.github/workflows/infra-deploy.yml) remains
active for core database migrations and API deployment. It no longer deploys
the BSL SST site.

## Checking status

```bash
gh run list --repo hashpass-tech/hashpass.tech --workflow github-hosted-static-site-deploy.yml --limit 5
gh run list --repo hashpass-tech/hashpass.tech --workflow github-hosted-tenant-site-deploy.yml --limit 5
gh run list --repo hashpass-tech/hashpass.tech --workflow infra-deploy.yml --limit 5
gh run view <RUN_ID> --repo hashpass-tech/hashpass.tech
```

Check the resulting public site and API version as well as the GitHub run.
Budget email alerts are live. The daily cost/trigger guard is prepared
in [`aws-cost-report.yml`](../../../../.github/workflows/aws-cost-report.yml). It keeps
the last sent cost values in one encrypted private SSM parameter, so an already
breached budget sends its first alert immediately and only repeats after spend or
forecast moves by at least USD 5; apply `github-cost-report.yml` before promoting
the corresponding workflow change. Its 13:20 UTC schedule awaits
[PR #249](https://github.com/hashpass-tech/hashpass.tech/pull/249) reaching `main`.
A trigger-drift report can fail while every budget check passes; alerts do not
stop spending or reverse accrued charges.

## Deployment guardrails

- Never use an archived Amplify script for a live HASHPASS deployment.
- `blockchainsummit.hashpass.lat` was an experiment and is retired; it has no
  deploy target or tenant configuration.
- BSL and CBWeek event hosts are retired and have no deployment targets.
- A web/API release is not complete until the relevant `/api/config/versions`
  endpoint reports the released version.
- The production cost budget is `hashpass-production-monthly-max-50-usd`.
