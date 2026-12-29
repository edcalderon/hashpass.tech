# Internal inference relay

**INTERNAL USE ONLY · NOT FOR CUSTOMER OR COMMERCIAL USE.** This operator-only setup does not authorize use of provider credentials or subscription quota contrary to provider terms.

This Compose scaffold runs one internal Bifrost OSS node with provider configuration managed by its superadmin dashboard. The Bifrost image is pinned to v2.9.2 and its OCI manifest digest; update both only after a compatibility review. No provider credentials, subscription accounts, or customer routes are preconfigured. A centrally administered internal subscription remains disabled until the provider explicitly permits this server-side, multi-project use; later BYO must stay per-user. Until then, configure only provider API/business credentials or other provider-authorized flows. Dashboard and management API authentication are configured before first boot from the `/bifrost` Infisical path, so there is no unauthenticated bootstrap window or setup-token step. The native UI and API use the `/bifrost` base path. The public edge routes `https://hash.technology/bifrost/` through an internal auth subrequest that requires the console's database-backed global-admin session; Bifrost's own dashboard sign-in remains enabled as a second check. The Nginx gateway caps aggregate active requests and streams at eight and returns HTTP 429 with `Retry-After: 1` at capacity. The default Compose stack has no host-published Bifrost or Nginx ports. Bifrost is reachable only from the gateway on the internal backend network; the console reaches the gateway through `hashpass-inference-relay-private`. That private network uses subnet `172.29.254.0/29` and gateway IP `172.29.254.2`. Bifrost has a separate egress network for provider calls and a separate internal network for optional Valkey.

## Per-user Claude Code subscription test

Bifrost has a separate, opt-in tunnel overlay for testing Claude Code's native per-user subscription sign-in. Each caller logs into their own Claude Code account with `/login`; Bifrost receives that caller's request and uses the caller's Bifrost virtual key for governance. This does not add a Sub2API service, store subscription credentials in the console, or create a shared subscription pool. Keep provider approval and account ownership specific to the caller and intended use.

The overlay adds a hardened Nginx proxy bound to the OVH host's loopback address only. It forwards only POST requests to `/bifrost/anthropic/v1/messages` and `/bifrost/anthropic/v1/messages/count_tokens`; every other path returns 404. The access log contains the path without query parameters and does not include request headers or bodies. The endpoint is reachable from a workstation only while an authenticated SSH local-forward is open. It is deliberately absent from the default Compose stack and the public domain.

On the OVH host, start the opt-in service with the same secret env file and project configuration used for the regular stack. Set the runtime root to the configured `INFERENCE_RUNTIME_ROOT` if it differs from `/srv/hashpass-inference`:

```bash
runtime_root=/srv/hashpass-inference
BIFROST_ENV_FILE="$runtime_root/secrets/bifrost.env" \
BIFROST_CONFIG_FILE="$runtime_root/runner-work/.runtime/inference-console/bifrost.json" \
docker compose --project-name hashpass-inference-relay \
  --env-file "$runtime_root/secrets/bifrost.env" \
  --file ops/self-hosted/inference-relay/compose.yaml \
  --file ops/self-hosted/inference-relay/compose.subscription-test.yaml \
  up -d subscription-test-tunnel
```

Keep the SSH host-key verification options from the existing operator SSH configuration. Forward the host's loopback port to the workstation:

```bash
ssh -N -o ExitOnForwardFailure=yes \
  -L 127.0.0.1:18081:127.0.0.1:18081 \
  <existing-operator-ssh-host-alias>
```

With a narrow Bifrost virtual key already provisioned for the approved Anthropic model, configure Claude Code locally (in a user-level settings file, never in the repository):

```json
{
  "env": {
    "ANTHROPIC_BASE_URL": "http://127.0.0.1:18081/bifrost/anthropic",
    "ANTHROPIC_CUSTOM_HEADERS": "x-bf-vk: <your per-user Bifrost virtual key>"
  }
}
```

Start Claude Code, sign in with `/login`, and make a small request. Do not set `ANTHROPIC_AUTH_TOKEN`, `ANTHROPIC_API_KEY`, or `apiKeyHelper` for this mode; those settings replace Claude Code's subscription login. Close the workstation SSH tunnel with Ctrl+C. Stop the opt-in proxy on the OVH host with the same Compose files and runtime paths:

```bash
runtime_root=/srv/hashpass-inference
BIFROST_ENV_FILE="$runtime_root/secrets/bifrost.env" \
BIFROST_CONFIG_FILE="$runtime_root/runner-work/.runtime/inference-console/bifrost.json" \
docker compose --project-name hashpass-inference-relay \
  --env-file "$runtime_root/secrets/bifrost.env" \
  --file ops/self-hosted/inference-relay/compose.yaml \
  --file ops/self-hosted/inference-relay/compose.subscription-test.yaml \
  stop subscription-test-tunnel
```

The tunnel path does not expose Bifrost's dashboard or management API, but it still forwards the caller's authenticated provider request to Anthropic. Do not run a live request until the provider-specific authorization and account-use basis is confirmed.

This path is specific to Claude Code's supported Anthropic subscription passthrough. It does not enable ChatGPT plan access, generic OpenAI SDK subscription auth, other Anthropic SDK clients, or subscription pooling. The console's provider-connection UI remains API/business credential-only.

Bifrost's SQLite config and metadata-only logs persist on the `bifrost_data` volume, separate from the Hashpass TypeScript control plane and its PostgreSQL database. PostgreSQL stores Hashpass admin identity, internal project scopes, safe connection metadata, model profiles and audit history. Bifrost owns gateway virtual keys, request limits and usage state. Valkey is an optional, memory-bounded cache service (`--profile cache`); it is not started by default or used for durable audit, quota or billing storage. Caching stays disabled in the current admin-only MVP until scope-specific cache-key behavior and payload privacy are reviewed. This Bifrost OSS setup is single-node only; keep one Bifrost process attached to this data volume.

## Pinned runtime compatibility

The pinned Bifrost v2.9.2 image was started locally with temporary test-only admin/encryption credentials and no provider keys. Its `/health`, `/api/version`, `/api/providers`, `/api/models`, `/api/governance/virtual-keys`, and `/api/logs/rankings` endpoints returned HTTP 200. The empty virtual-key response is `virtual_keys: null` with `total_count: 0`; the Hashpass adapter normalizes only that exact empty case and continues to reject malformed responses. Inference Console CI run [52256393799](https://github.com/hashpass-tech/hashpass.tech/actions/runs/52256393799) verifies the full Compose Nginx-to-Bifrost path: `/api/version` succeeds, anonymous `/api/providers` gets 401, and the same route accepts the ephemeral admin credential. CI run [52257911597](https://github.com/hashpass-tech/hashpass.tech/actions/runs/52257911597) also exercises the checked-in Nginx gateway config with twelve concurrent delayed requests: eight are admitted, four receive HTTP 429 with `Retry-After: 1`, and `/health` stays available at capacity. These checks use no provider credentials and do not establish production Bifrost/provider behavior or live relay concurrency. Nginx's `bifrost-origin:8080` upstream is matched by the explicit Bifrost network alias in `compose.yaml`.

For the OVH runtime, store these values in the dedicated Infisical project path `/bifrost`; the release workflow writes a root-owned env file to the encrypted `/srv/hashpass-inference` volume and removes its temporary export after deploy. Keep `BIFROST_ENCRYPTION_KEY` stable across restarts and backups. The configured Bifrost admin is `edward@hashpass.app`. The Hashpass internal admin console writes approved provider API keys and scoped internal virtual keys through Bifrost's private management API. The raw virtual-key value is shown to the global admin once and is not stored by Hashpass. Inference requests require a Bifrost virtual key. Keep response caching disabled until an internal caller sends a scope-specific cache key and payload handling has been reviewed.

Inference Console CI run [52259062488](https://github.com/hashpass-tech/hashpass.tech/actions/runs/52259062488) verifies an ephemeral active virtual key can be created with `allow_all_providers=false` and an empty provider-grant list, then found in the Bifrost management listing with those restrictions intact. Follow-up run [52260209169](https://github.com/hashpass-tech/hashpass.tech/actions/runs/52260209169) deletes the test key through the management API and confirms no active copy remains in the listing. The test uses no provider credentials or inference request and destroys its Compose volume afterward. It is not evidence of production key revocation or provider isolation between real projects; those remain operational acceptance checks.

The console's `project-scope-contracts.test.mjs` regression checks keep the internal-key SQL and lifecycle aligned with the isolation rules: selected profiles must be actively granted to the requested project and connected to an approved active provider; Bifrost keys must deny all-provider access; grant state is rechecked under lock before saving; grants cannot be revoked while an active key still uses the model; and key/grant changes must write audit records. This test protects source-level query and handler contracts. It does not execute the PostgreSQL path or prove live provider/project isolation.

Start the default stack from this directory with `docker compose --env-file .env -f compose.yaml up -d`. The dashboard and private API are available to the console and gateway on internal Docker networks. The public edge's Bifrost route is `https://hash.technology/bifrost/`; it is protected by the same global-admin session as the console, retains Bifrost's own authentication, and does not publish another host port. The optional Claude Code subscription-test overlay is separate and binds only to host loopback. Its dedicated bridge network disables IP masquerading so Docker can publish the loopback port without adding a default outbound NAT path to the tunnel. The default gateway's eight-request ceiling applies to the console's Bifrost management calls and all Bifrost API paths, including long-lived streams. The health check is exempt so deploy readiness remains observable at capacity. Excess requests receive a retryable 429 response with `Retry-After: 1`; the gateway does not queue them. To start the optional Valkey service, add `--profile cache`; it is only reachable on its separate internal Docker network. The public dashboard edge still applies a trusted per-client rate limit to `POST /api/auth/qr/start`; browser-supplied forwarding headers are not a trusted client address.
