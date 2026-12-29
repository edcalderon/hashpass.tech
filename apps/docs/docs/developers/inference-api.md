---
title: Inference API and MCP
description: Connect an approved project to the HASHPASS inference service using project API keys or MCP.
---

# Inference API and MCP

## Availability

Project username/password accounts and MCP management are included in the current Console source change. They are not enabled on production yet. Partner account provisioning remains disabled until the production security gates are closed and an approved partner reference is recorded. There is no public self-signup.

An approved partner receives a project-scoped account from a HASHPASS global administrator. The administrator shares a generated temporary password through an approved private channel. It is shown once in the authenticated Console and is not saved in an environment file. The user must change it at first sign-in before creating keys or authorizing MCP access. Contact your HASHPASS project owner for onboarding. Do not send passwords or API keys through this documentation site or support messages.

## Inference API

Once the project owner issues an API key, call the OpenAI-compatible service at `https://hash.technology/api/v1`. The key is limited to model aliases granted to that project.

```bash
read -r -s -p 'HASHPASS inference API key: ' HASHPASS_INFERENCE_API_KEY
export HASHPASS_INFERENCE_API_KEY
printf '\n'

curl --fail-with-body https://hash.technology/api/v1/models \
  -H "Authorization: Bearer $HASHPASS_INFERENCE_API_KEY"

curl --fail-with-body https://hash.technology/api/v1/chat/completions \
  -H "Authorization: Bearer $HASHPASS_INFERENCE_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "model": "approved-model-alias",
    "messages": [{"role": "user", "content": "Reply with OK."}],
    "max_tokens": 8
  }'
```

Use the alias returned by `/models`. Do not put the key in source control, screenshots, issue comments, or application logs. Store it in your project secret manager and revoke it from the project Console if it is exposed.

Each model alias has an administrator-configured context and output limit. The API defaults the output limit to the profile maximum and rejects requests that exceed it. Requests are limited to one completion (`n` and `best_of` must be omitted or `1`). The current context check uses a conservative UTF-8 byte bound and rejects image, audio, video, and file inputs because their tokenization depends on the provider.

## MCP connection

The MCP endpoint is `https://hash.technology/api/mcp`. It uses Streamable HTTP and the OAuth authorization-code flow with PKCE. MCP POST requests must include both `application/json` and `text/event-stream` in `Accept`. The endpoint supports the current per-request protocol version `2026-07-28` and legacy handshake versions `2025-11-25`, `2025-06-18`, and `2025-03-26`. Modern requests include the protocol metadata in each request; the server implements `server/discover` for version and capability discovery. GET returns `405 Method Not Allowed`, because the server does not expose a separate SSE stream. The authorization server supports public-client dynamic registration with S256 PKCE and exposes resource and authorization-server metadata at:

- Protected resource: `https://hash.technology/.well-known/oauth-protected-resource/api/mcp`
- Authorization server: `https://hash.technology/.well-known/oauth-authorization-server/api/oauth`
- Scopes: `inference:models:read`, `inference:keys:read`, and `inference:keys:manage`

For protocol version `2026-07-28`, include the version and client capabilities in every request's `params._meta`. `clientInfo` is optional. Mirror the JSON-RPC method into `Mcp-Method`, and include `Mcp-Name` for `tools/call` using the request's `params.name` value. The server checks the headers against the body before routing the call.

```http
POST /api/mcp HTTP/1.1
Host: hash.technology
Authorization: Bearer $MCP_ACCESS_TOKEN
Content-Type: application/json
Accept: application/json, text/event-stream
MCP-Protocol-Version: 2026-07-28
Mcp-Method: tools/list

{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{},"io.modelcontextprotocol/clientInfo":{"name":"A-quant client","version":"1.0.0"}}}}
```

Modern successful responses identify their result as `complete`. Project-specific tool lists and discovery results use private, immediately stale cache hints so one project's grants or instructions are not shared with another project.

Configure a current MCP client with the endpoint URL. It discovers supported protocol versions, registers its callback URI, opens the project sign-in page, and asks the project manager to approve the requested scopes. The authorization response includes the issuer for mix-up protection. After the partner feature and edge policy are deployed, public client registration is limited to 5 requests per minute per source address and 500 registrations per rolling 24 hours across the service. Unused client records with no active authorization code or access token are pruned after 180 days. A `429` registration response includes `Retry-After`. Project sign-in is limited to 10 requests per minute per source address. Access tokens expire after one hour; the client can run the authorization flow again when it needs a new token. The server does not issue refresh tokens.

Available tools:

| Tool | Scope | Purpose |
| --- | --- | --- |
| `inference.models.list` | `inference:models:read` | List aliases granted to the signed-in project. |
| `inference.keys.list` | `inference:keys:read` | List API key metadata for that project. |
| `inference.keys.create` | `inference:keys:manage` | Create a key for selected granted model profiles and return its raw value once. |
| `inference.keys.revoke` | `inference:keys:manage` | Revoke an active API key by its HASHPASS binding ID. |

The MCP access token is separate from an inference API key. MCP calls cannot inspect another project, provider credentials, Bifrost administration, or global Console settings.

## Project Console

Project managers sign in at `https://hash.technology/` with the username and temporary password supplied by a HASHPASS administrator. At first sign-in they must replace the temporary password. The Console then lists the project’s granted model aliases and existing API keys. Managers can create or revoke project keys, and authorize MCP clients for the scopes they need.

Key creation returns the raw API bearer value once. Copy it directly into a secret manager. The Console stores a one-way fingerprint and does not display the value again.

MCP key creation also returns the raw value in the tool result. Use a trusted MCP client that does not persist secret-bearing tool output to conversation transcripts or logs, and move the value directly to your project secret manager.

Project API keys belong to the project and remain active when a manager account is suspended or its password is reset. Revoke affected keys separately from the Project Console if the credentials should stop working.

If no model aliases appear, ask a HASHPASS administrator to grant an active model profile to the project. If a project account or MCP registration is unavailable, partner onboarding is still gated.
