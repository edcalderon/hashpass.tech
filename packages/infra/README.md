# HASHPASS infrastructure

This package contains the remaining infrastructure tooling for the monorepo.
The BSL and CBWeek event-site environments were retired on 2026-12-20. Their
DNS routes, website delivery, and deployment paths are removed; retained site
objects are private archival data.

## Active paths

- `packages/infra/terraform/stacks/hashpass-web` manages the core static-site
  delivery resources.
- `packages/infra/terraform/stacks/hashpass-api-target` manages the core API
  infrastructure. API and database deployment is coordinated by
  `.github/workflows/infra-deploy.yml`.
- `packages/infra/terraform/stacks/hashpass-links-api` manages the shared
  links API.
- `packages/infra/terraform/stacks/mobile-release-target` manages the active
  Android release runner.
- `deploy:club-docs:prod` is the remaining SST deployment command.

## Commands

```bash
pnpm --filter @hashpass/infra run build
pnpm --filter @hashpass/infra run build:club-docs-site
pnpm --filter @hashpass/infra run deploy:club-docs:prod
pnpm --filter @hashpass/infra run doctor
pnpm run infra:hashpass-web:plan
pnpm run infra:hashpass-web:apply
pnpm run infra:mobile-release:plan
pnpm run infra:mobile-release:apply
```

Do not recreate BSL or CBWeek hosting from historical SST or Terraform files.
The `bsl-target` stack is a retirement guard that keeps its two archival site
buckets private and protected from accidental deletion. It does not provision
an application or deployment environment.

For live domains, deployment triggers, and account boundaries, see
[`apps/docs/docs/infra/DEPLOYMENT_MAP.md`](../../apps/docs/docs/infra/DEPLOYMENT_MAP.md).
