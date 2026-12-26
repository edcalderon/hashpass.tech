# Hashpass Inference Console

**INTERNAL USE ONLY · NOT FOR CUSTOMER OR COMMERCIAL USE.** This app has an
independent semantic version and release stream. Its releases do not change the
root platform or mobile version.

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

The tag workflow builds `ghcr.io/hashpass-tech/hashpass.tech/inference-console`
for the app version and deploys the exact published image digest on the OVH VM
through a dedicated self-hosted GitHub Actions runner labelled
`inference-production`. The runner
must be registered only for this repository and must not accept untrusted
pull-request jobs. It needs Docker Compose, outbound HTTPS access to GitHub and
GHCR, and membership in the `inference-production` runner group. The
`inference-production` GitHub environment should require the intended release
approval before the deploy job starts.

The VM must have the Bifrost private Docker network
`hashpass-inference-relay-private` and a protected file at
`/etc/hashpass/inference-console.env` containing the app's runtime settings.
The env file follows `.env.example`: `INFERENCE_CONSOLE_ORIGIN`,
`HASH_PASS_LINKS_API_BASE_URL`, `HASHPASS_INFERENCE_AUTH_CLIENT_SECRET`,
`INFERENCE_DATABASE_URL`, `INFERENCE_SESSION_ENCRYPTION_KEY`, `SUPABASE_URL`,
`SUPABASE_ANON_KEY`, `HASHPASS_AUTH_ISSUER`, `BIFROST_ADMIN_BASE_URL`,
`BIFROST_ADMIN_USERNAME`, and `BIFROST_ADMIN_PASSWORD`. The compose service
joins the Bifrost private network plus its egress network so it can call the
configured Hashpass auth services while keeping Bifrost administration private.
Keep that file out of the checkout and runner logs. The workflow binds the
console to `127.0.0.1:13001`; access it through an approved SSH tunnel while
the public DNS, TLS, host recovery, and trusted edge rate-limit gates in issue
[#667](https://github.com/hashpass-tech/hashpass.tech/issues/667) remain open.
The Bifrost management port stays private.

Each deployment checks `/api/health` locally and requires the response version
to match the tag. A release tag is rejected if its package version differs or
if the tagged commit is not reachable from `origin/develop`.
