# HASHPASS Status Page

The authenticated Mission Control surface at `https://work.hashpass.tech/status` is built from the shared semantic generator in `packages/tools/scripts/mission-control-page.mjs`. This package owns its browser runtime and an independent semantic version.

## Build

```bash
npm run build:status-page
```

The build writes `index.html`, `status-page.js`, and `status-version.json` to `dist/status/`.
The independently versioned package in `apps/status-page/package.json` is the
source of the semantic version. The build embeds that version in the page
footer and writes it to `status-version.json`; it is never hand-edited in the
HTML or generated artifact.

## Release

```bash
npm run release:status:patch
```

The release script bumps this package, updates this changelog, validates the artifact, creates `chore(status): release vX.Y.Z`, and pushes a `status-vX.Y.Z` tag. That tag triggers the production status-page publisher without changing the global mobile/web version. Use this separate status-page patch whenever the generated dashboard changes; use the root `release:promote` flow for global/mobile releases.
