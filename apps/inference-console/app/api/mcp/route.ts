import { NextResponse } from 'next/server';
import { inferenceDb } from '@/lib/server/database';
import { inferenceMcpResourceUrl, partnerAccountProvisioningConfigured } from '@/lib/server/config';
import { requestHasProjectOrigin, resolveProjectMcpIdentity } from '@/lib/server/project-auth';
import { readBoundedJson } from '@/lib/server/admin-http';
import { GET as listKeys, POST as createKey, DELETE as revokeKey } from '@/app/api/admin/internal-keys/route';
import { MCP_SUPPORTED_PROTOCOLS, resolveMcpProtocol } from '@/lib/server/mcp-protocol';
import type { JsonRpcRequest } from '@/lib/server/types/ProjectOAuth.types';

export const runtime = 'nodejs';

const MCP_SERVER_INFO = { name: 'hashpass-inference', version: '0.1.25' };

function rpcResponse(id: unknown, result: unknown, protocolVersion: string): NextResponse {
  const responseResult = object(result) ?? {};
  const versionedResult = protocolVersion === '2026-07-28'
    ? {
      ...responseResult,
      resultType: typeof responseResult.resultType === 'string' ? responseResult.resultType : 'complete',
      _meta: {
        ...(object(responseResult._meta) ?? {}),
        'io.modelcontextprotocol/serverInfo': MCP_SERVER_INFO,
      },
    }
    : responseResult;
  return NextResponse.json({ jsonrpc: '2.0', id: id ?? null, result: versionedResult }, { headers: { 'cache-control': 'no-store', 'mcp-protocol-version': protocolVersion } });
}

function rpcError(id: unknown, code: number, message: string, status = 200, protocolVersion = '2025-11-25', data?: unknown): NextResponse {
  return NextResponse.json({ jsonrpc: '2.0', id: id ?? null, error: { code, message, ...(data === undefined ? {} : { data }) } }, { status, headers: { 'cache-control': 'no-store', 'mcp-protocol-version': protocolVersion } });
}

function hasScope(scopes: string[], required: string): boolean {
  return scopes.includes(required) || scopes.includes('inference:keys:manage') && required === 'inference:keys:read';
}

function toolsFor(scopes: string[]) {
  const tools: Array<{
    name: string;
    description: string;
    inputSchema: Record<string, unknown>;
    annotations: { readOnlyHint: boolean; destructiveHint: boolean; idempotentHint: boolean; openWorldHint: boolean };
  }> = [];
  if (hasScope(scopes, 'inference:models:read')) tools.push({
    name: 'inference.models.list',
    description: 'List model aliases currently granted to this project.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  });
  if (hasScope(scopes, 'inference:keys:read')) tools.push({
    name: 'inference.keys.list',
    description: 'List this project’s API key metadata. Raw API key values are never returned by this tool.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  });
  if (hasScope(scopes, 'inference:keys:manage')) {
    tools.push({
      name: 'inference.keys.create',
      description: 'Create a project API key limited to selected granted model profiles. The raw key is returned once in the tool result; use only a trusted MCP client that keeps tool output out of model transcripts and logs.',
      inputSchema: {
        type: 'object',
        properties: {
          name: { type: 'string', minLength: 1, maxLength: 100 },
          profileIds: { type: 'array', minItems: 1, maxItems: 50, items: { type: 'string' } },
          requestsPerMinute: { type: 'integer', minimum: 1, maximum: 100000 },
          tokensPerMinute: { type: 'integer', minimum: 1, maximum: 100000000 },
        },
        required: ['name', 'profileIds', 'requestsPerMinute', 'tokensPerMinute'],
        additionalProperties: false,
      },
      annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: false },
    });
    tools.push({
      name: 'inference.keys.revoke',
      description: 'Revoke one of this project’s API keys or retry cleanup for a disabled key by its HASHPASS key binding ID.',
      inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'], additionalProperties: false },
      annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
    });
  }
  return tools;
}

function object(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

function protectedResourceMetadataUrl(): string {
  const resource = new URL(inferenceMcpResourceUrl());
  return new URL(`/.well-known/oauth-protected-resource${resource.pathname}`, resource.origin).toString();
}

function requiredToolScope(name: string): string | null {
  if (name === 'inference.models.list') return 'inference:models:read';
  if (name === 'inference.keys.list') return 'inference:keys:read';
  if (name === 'inference.keys.create' || name === 'inference.keys.revoke') return 'inference:keys:manage';
  return null;
}

function acceptsMcpResponses(value: string | null): boolean {
  if (!value) return false;
  const accepted = value.split(',').map((entry) => entry.split(';', 1)[0]?.trim().toLowerCase());
  return accepted.includes('application/json') && accepted.includes('text/event-stream');
}

async function callKeyRoute(request: Request, method: 'GET' | 'POST' | 'DELETE', args?: Record<string, unknown>) {
  const headers = new Headers({ authorization: request.headers.get('authorization') ?? '' });
  if (method !== 'GET') headers.set('content-type', 'application/json');
  const innerRequest = new Request(new URL('/api/admin/internal-keys', request.url), {
    method,
    headers,
    ...(method === 'GET' ? {} : { body: JSON.stringify(args ?? {}) }),
  });
  const response = method === 'GET'
    ? await listKeys(innerRequest)
    : method === 'POST'
      ? await createKey(innerRequest)
      : await revokeKey(innerRequest);
  const body = await response.json() as unknown;
  return { response, body };
}

async function callTool(request: Request, name: string, args: Record<string, unknown>, scopes: string[]) {
  if (name === 'inference.models.list') {
    if (!hasScope(scopes, 'inference:models:read')) return { error: 'The MCP access token has insufficient scope' };
    if (Object.keys(args).length > 0) return { error: 'This tool does not accept arguments' };
    const identity = await resolveProjectMcpIdentity(request);
    if (!identity) return { error: 'Authentication required' };
    const result = await inferenceDb().query<{ profile_id: string; alias: string; provider: string }>(
      `SELECT m.profile_id, m.public_alias AS alias, c.provider_code AS provider
       FROM inference_relay.project_model_grants g
       JOIN inference_relay.projects p ON p.project_id = g.project_id AND p.status = 'active'
       JOIN inference_relay.model_profiles m ON m.profile_id = g.profile_id AND m.status = 'active'
       JOIN inference_relay.provider_connections c ON c.connection_id = m.connection_id
         AND c.status = 'active' AND c.terms_review_status = 'approved'
       WHERE g.project_id = $1 AND g.status = 'active'
       ORDER BY m.public_alias`,
      [identity.projectId],
    );
    return { models: result.rows.map((row) => ({ id: row.profile_id, alias: row.alias, provider: row.provider })) };
  }
  if (name === 'inference.keys.list') {
    if (!hasScope(scopes, 'inference:keys:read')) return { error: 'The MCP access token has insufficient scope' };
    if (Object.keys(args).length > 0) return { error: 'This tool does not accept arguments' };
    const { response, body } = await callKeyRoute(request, 'GET');
    const inventory = object(body);
    return response.ok ? { keys: Array.isArray(inventory?.keys) ? inventory.keys : [] } : { error: inventory?.error ?? 'Key inventory is unavailable' };
  }
  if (name === 'inference.keys.create') {
    if (!hasScope(scopes, 'inference:keys:manage')) return { error: 'The MCP access token has insufficient scope' };
    const allowedKeys = ['name', 'profileIds', 'requestsPerMinute', 'tokensPerMinute'];
    if (Object.keys(args).some((key) => !allowedKeys.includes(key))) return { error: 'Unsupported key creation field' };
    const { response, body } = await callKeyRoute(request, 'POST', args);
    return response.ok ? body : { error: object(body)?.error ?? 'API key could not be created' };
  }
  if (name === 'inference.keys.revoke') {
    if (!hasScope(scopes, 'inference:keys:manage')) return { error: 'The MCP access token has insufficient scope' };
    if (Object.keys(args).some((key) => key !== 'id')) return { error: 'Unsupported key revocation field' };
    const { response, body } = await callKeyRoute(request, 'DELETE', { id: args.id });
    return response.ok ? body : { error: object(body)?.error ?? 'API key could not be revoked' };
  }
  return { error: 'Unknown inference management tool' };
}

export async function POST(request: Request) {
  const requestOrigin = request.headers.get('origin');
  if (requestOrigin && !requestHasProjectOrigin(request)) return rpcError(null, -32000, 'Origin is not allowed', 403);
  if (!acceptsMcpResponses(request.headers.get('accept'))) return rpcError(null, -32600, 'Accept must include application/json and text/event-stream', 406);
  if (!partnerAccountProvisioningConfigured()) return rpcError(null, -32003, 'Project MCP access is disabled', 503);
  if (request.headers.get('content-type')?.split(';', 1)[0]?.trim().toLowerCase() !== 'application/json') {
    return rpcError(null, -32600, 'Content-Type must be application/json', 415);
  }
  const identity = await resolveProjectMcpIdentity(request).catch(() => null);
  if (!identity) {
    try {
      const response = rpcError(null, -32001, 'Authentication required', 401);
      response.headers.set('www-authenticate', `Bearer resource_metadata="${protectedResourceMetadataUrl()}", scope="inference:models:read inference:keys:read"`);
      return response;
    } catch {
      return rpcError(null, -32001, 'Authentication required', 401);
    }
  }

  let payload: unknown;
  try {
    payload = await readBoundedJson(request, 32_768);
  } catch {
    return rpcError(null, -32600, 'MCP request is invalid or too large', 400);
  }
  const message = object(payload) as JsonRpcRequest | null;
  if (!message || message.jsonrpc !== '2.0' || typeof message.method !== 'string') return rpcError(null, -32600, 'Invalid JSON-RPC request', 400);
  const id = message.id;
  const params = object(message.params) ?? {};
  const protocol = resolveMcpProtocol(request, message.method, params);
  const protocolVersion = protocol.protocolVersion;
  if (!protocol.ok && protocol.kind === 'unsupported') {
    return rpcError(id, -32022, 'Unsupported protocol version', 400, protocolVersion, {
      supported: MCP_SUPPORTED_PROTOCOLS,
      requested: protocol.requested,
    });
  }
  if (!protocol.ok && protocol.kind === 'invalid_params') {
    return rpcError(id, -32602, 'Modern MCP requests require valid protocol metadata and client capabilities', 400, protocolVersion);
  }
  if (!protocol.ok) return rpcError(id, -32020, 'MCP request metadata headers do not match the JSON-RPC body', 400, protocolVersion);
  if (id !== undefined && (
    (typeof id !== 'string' && typeof id !== 'number') ||
    (typeof id === 'number' && !Number.isSafeInteger(id))
  )) {
    return rpcError(null, -32600, 'Invalid JSON-RPC request ID', 400, protocolVersion);
  }
  if (message.method.startsWith('notifications/') && id === undefined) {
    if (protocolVersion === '2026-07-28') return rpcError(null, -32600, 'Client notifications are not supported over Streamable HTTP', 400, protocolVersion);
    return new NextResponse(null, { status: 202, headers: { 'cache-control': 'no-store', 'mcp-protocol-version': protocolVersion } });
  }
  if (id === undefined || id === null) return rpcError(null, -32600, 'MCP requests must include a non-null JSON-RPC ID', 400, protocolVersion);
  if (message.method === 'ping') return rpcResponse(id, {}, protocolVersion);
  if (message.method === 'server/discover' && protocolVersion === '2026-07-28') {
    return rpcResponse(id, {
      supportedVersions: MCP_SUPPORTED_PROTOCOLS,
      capabilities: { tools: {} },
      instructions: 'Tools are limited to the project authorized by the current access token.',
      ttlMs: 0,
      cacheScope: 'private',
    }, protocolVersion);
  }
  if (message.method === 'initialize' && protocolVersion !== '2026-07-28') {
    return rpcResponse(id, {
      protocolVersion,
      capabilities: { tools: { listChanged: false } },
      serverInfo: MCP_SERVER_INFO,
      instructions: 'Tools are limited to the project authorized by the current access token.',
    }, protocolVersion);
  }
  if (message.method === 'tools/list') {
    return rpcResponse(id, {
      tools: toolsFor(identity.scopes),
      ...(protocolVersion === '2026-07-28' ? { ttlMs: 0, cacheScope: 'private' } : {}),
    }, protocolVersion);
  }
  if (message.method === 'tools/call') {
    const params = object(message.params);
    const name = typeof params?.name === 'string' ? params.name : '';
    const args = object(params?.arguments) ?? {};
    const requiredScope = requiredToolScope(name);
    if (requiredScope && !hasScope(identity.scopes, requiredScope)) {
      try {
        const response = rpcError(id, -32003, 'The MCP access token has insufficient scope', 403, protocolVersion);
        response.headers.set('www-authenticate', `Bearer error="insufficient_scope", scope="${requiredScope}", resource_metadata="${protectedResourceMetadataUrl()}"`);
        return response;
      } catch {
        return rpcError(id, -32003, 'The MCP access token has insufficient scope', 403, protocolVersion);
      }
    }
    const result = await callTool(request, name, args, identity.scopes).catch(() => ({ error: 'Inference management request failed' }));
    const isError = Boolean(object(result)?.error);
    return rpcResponse(id, {
      content: [{ type: 'text', text: JSON.stringify(result) }],
      isError,
    }, protocolVersion);
  }
  return rpcError(id, -32601, 'Method not found', protocolVersion === '2026-07-28' ? 404 : 200, protocolVersion);
}

export async function GET(request: Request) {
  const requestOrigin = request.headers.get('origin');
  if (requestOrigin && !requestHasProjectOrigin(request)) {
    return new NextResponse(null, { status: 403, headers: { 'cache-control': 'no-store' } });
  }
  return new NextResponse(null, { status: 405, headers: { allow: 'POST', 'cache-control': 'no-store' } });
}
