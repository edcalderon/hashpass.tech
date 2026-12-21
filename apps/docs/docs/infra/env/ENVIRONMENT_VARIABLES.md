# Environment Variables Reference

This is the current source of truth for the environment variables used by the HASHPASS mobile app, the `hashpass.club` static Next.js app, the shared sync scripts, and AWS Parameter Store.

## How Values Flow

- Secrets Management is the canonical source for shared and runtime secrets;
  root `.env` is a local-development projection and may contain local
  overrides only.
- `npm run env:propagate dev` and `npm run env:propagate production` call `packages/tools/scripts/propagate-env.js`, which now resolves the repository root before writing `apps/mobile-app/.env` and related files for the Expo/mobile runtime.
- The standalone `apps/web-app` Next.js app should consume its own deployment-scoped environment variables and does not participate in the Expo propagation flow.
- `node packages/tools/scripts/sync-env.js dev` and `node packages/tools/scripts/sync-env.js production` update runtime env exports from the root `.env` using the same repo-root resolver.
- `bash packages/tools/scripts/util/setup-parameters.sh sync dev` and `bash packages/tools/scripts/util/setup-parameters.sh sync production` sync AWS SSM parameters and remove stale entries.

## Canonical Key Rules

- `EXPO_PUBLIC_SUPABASE_URL` is the canonical public Supabase URL.
- `EXPO_PUBLIC_SUPABASE_KEY` is the canonical public anon key.
- `EXPO_PUBLIC_SUPABASE_ANON_KEY` is a compatibility alias and is written by the env sync scripts.
- The same pattern applies to `_DEV` and `_PROD` overrides.
- See [supabase-project-map.md](../supabase-project-map.md) for the authoritative core-only project map and profile priority chains. Retired BSL web hosts are not build targets. Legacy BSL profile IDs resolve to core profiles and do not select a separate database.
- BSL-prefixed Supabase variables are removed from local and deployed environment configuration. Env sync and API deployment cleanup remove stale aliases.

## Main Production

Main `hashpass.tech` still uses the API-owned Directus OAuth bridge.
The active web delivery path serves `hashpass.tech` and `dev.hashpass.tech` through the target-account static origin behind the source-account CloudFront front door; Amplify is archival only.

```bash
AUTH_PROVIDER=directus
DIRECTUS_URL=<DIRECTUS_URL>
EXPO_PUBLIC_DIRECTUS_URL=<DIRECTUS_URL>
EXPO_PUBLIC_API_BASE_URL=<API_BASE_URL>
EXPO_PUBLIC_FRONTEND_URL=<FRONTEND_URL>
```

Required auth and database values:

- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `DEFAULT_ROLE_ID`
- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_KEY`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY` if the target env expects the alias
- `SUPABASE_SERVICE_ROLE_KEY`

The production Google redirect allow-list should include both the browser callback and the API callback:

- `https://hashpass.tech/auth/callback`
- `https://api.hashpass.tech/api/auth/oauth/callback`

## Club Web App

`apps/web-app` is the separate static Next.js app for `hashpass.club`. It is built and deployed through `packages/infra` as part of the combined club front door.

Required Next.js public values:

- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_APP_NAME`
- `NEXT_PUBLIC_SUPPORT_EMAIL`

Recommended values for the current club app:

```bash
NEXT_PUBLIC_SITE_URL=https://hashpass.club
NEXT_PUBLIC_APP_NAME=HASHPASS Club
NEXT_PUBLIC_SUPPORT_EMAIL=hello@hashpass.club
```

The club front door deploy is handled by the SST stack in `packages/infra`, so it no longer needs Amplify app IDs.

The production deploy uses `https://hashpass.club/documentation/` for Docusaurus, so the docs build must be passed these values at build time:

```bash
HASHPASS_DOCS_URL=https://hashpass.club
HASHPASS_DOCS_BASE_URL=/documentation/
```

## Retired BSL hosting variables

BSL web hosting and its dedicated build environment were retired on
2026-12-20. Do not add BSL-specific values to site build jobs, API deployment
jobs, or CORS allowlists. Core production and development use their normal
`*_PROD` and `*_DEV` values. Only the core development and production profiles are active. Historical BSL
event records remain in those databases, and the former BSL production project
is retained as a frozen backup. Env sync and API deploy scripts remove legacy
BSL aliases from runtime configuration.

## Development

For local development, keep the root `.env` aligned with the local API and Directus hosts that are actually running on your machine.

Common local values in this repo:

```bash
DIRECTUS_URL=<LOCAL_DIRECTUS_URL>
EXPO_PUBLIC_DIRECTUS_URL=<LOCAL_DIRECTUS_URL>
EXPO_PUBLIC_API_BASE_URL=<LOCAL_API_BASE_URL>
```

For event development, the env propagation scripts derive the Better Auth URL from the development API base and use the core development profile.

## Sync Commands

Use these after changing the root `.env`:

```bash
npm run env:propagate dev
npm run env:propagate production
node packages/tools/scripts/sync-env.js dev
node packages/tools/scripts/sync-env.js production
bash packages/tools/scripts/util/setup-parameters.sh sync dev
bash packages/tools/scripts/util/setup-parameters.sh sync production
```

## Troubleshooting

- If the browser bundle looks like it lost public env values, verify `window.__HASHPASS_RUNTIME__` is being injected by the exported app shell.
- If Supabase login fails, confirm both `EXPO_PUBLIC_SUPABASE_KEY` and any required alias are aligned for the target environment.
- If Better Auth login fails, verify the deployed `BETTER_AUTH_URL` matches the API host.
- If AWS sync drops an expected value, check the relevant `_DEV` or `_PROD` override in the root `.env`.
