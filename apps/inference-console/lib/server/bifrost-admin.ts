import 'server-only';

import { isIP } from 'node:net';
import type {
  BifrostAdminFailureCode,
  BifrostAdminSection,
  BifrostAdminSnapshot,
  BifrostProviderKeyCreateInput,
  BifrostProviderKeyResult,
  BifrostHealthSummary,
  BifrostModelSummary,
  BifrostProviderSummary,
  BifrostUsageRankingSummary,
  BifrostUsageSummary,
  BifrostVersionSummary,
  BifrostVirtualKeyProviderGrant,
  BifrostVirtualKeysSummary,
  BifrostVirtualKeySummary,
  BifrostVirtualKeyCreateInput,
  BifrostVirtualKeyCreateResult,
} from './types/BifrostAdmin.types';
import type { BifrostAdminConfig, JsonRecord } from './types/BifrostAdminAdapter.types';

const REQUEST_TIMEOUT_MS = 5_000;
const PROVIDER_RESPONSE_LIMIT_BYTES = 512 * 1024;
const MODEL_RESPONSE_LIMIT_BYTES = 1024 * 1024;
const VIRTUAL_KEY_RESPONSE_LIMIT_BYTES = 2 * 1024 * 1024;
const USAGE_RESPONSE_LIMIT_BYTES = 512 * 1024;
const MAX_PROVIDER_ROWS = 100;
const MAX_MODEL_ROWS = 500;
const MAX_VIRTUAL_KEY_ROWS = 100;
const MAX_USAGE_ROWS = 20;

class BifrostAdminAdapterError extends Error {
  constructor(readonly code: BifrostAdminFailureCode) {
    super(code);
    this.name = 'BifrostAdminAdapterError';
  }
}

export function bifrostAdminFailureCode(error: unknown): BifrostAdminFailureCode {
  return error instanceof BifrostAdminAdapterError ? error.code : 'upstream_unavailable';
}

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function boundedString(value: unknown, maxLength = 256): string | null {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= maxLength
    ? value.trim()
    : null;
}

function optionalString(value: unknown, maxLength = 512): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== 'string' || value.length > maxLength) {
    throw new BifrostAdminAdapterError('invalid_response');
  }
  return value.trim() || null;
}

function optionalBoolean(value: unknown): boolean | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== 'boolean') throw new BifrostAdminAdapterError('invalid_response');
  return value;
}

function optionalStringList(value: unknown, maxItems = 200): string[] | null {
  if (value === undefined || value === null) return null;
  if (!Array.isArray(value) || value.length > maxItems) {
    throw new BifrostAdminAdapterError('invalid_response');
  }
  const result = value.map((item) => boundedString(item, 512));
  if (result.some((item) => item === null)) {
    throw new BifrostAdminAdapterError('invalid_response');
  }
  return result as string[];
}

function nonNegativeNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;
}

function signedNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function optionalTimestamp(value: unknown): string | null {
  const candidate = optionalString(value, 64);
  if (!candidate) return null;
  const timestamp = Date.parse(candidate);
  if (!Number.isFinite(timestamp)) throw new BifrostAdminAdapterError('invalid_response');
  return new Date(timestamp).toISOString();
}

function isPrivateIPv4(host: string): boolean {
  const parts = host.split('.').map(Number);
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) return false;
  const [first, second] = parts;
  return (
    first === 10 ||
    (first === 172 && second >= 16 && second <= 31) ||
    (first === 192 && second === 168) ||
    first === 127
  );
}

function isAllowedPrivateHost(hostname: string): boolean {
  const host = hostname.replace(/^\[|\]$/g, '').toLowerCase();
  if (host === 'localhost' || host === 'bifrost') return true;
  if (isIP(host) === 4) return isPrivateIPv4(host);
  if (isIP(host) === 6) {
    if (host === 'fd00:ec2::254' || host === 'fd20:ce::254') return false;
    return host === '::1' || host.startsWith('fc') || host.startsWith('fd');
  }
  return host.endsWith('.svc.cluster.local');
}

function readConfig(): BifrostAdminConfig {
  const baseUrlValue = process.env.BIFROST_ADMIN_BASE_URL?.trim();
  const username = process.env.BIFROST_ADMIN_USERNAME?.trim();
  const password = process.env.BIFROST_ADMIN_PASSWORD;
  if (!baseUrlValue || !username || !password) {
    throw new BifrostAdminAdapterError('not_configured');
  }

  let baseUrl: URL;
  try {
    baseUrl = new URL(baseUrlValue);
  } catch {
    throw new BifrostAdminAdapterError('not_configured');
  }

  if (
    (baseUrl.protocol !== 'http:' && baseUrl.protocol !== 'https:') ||
    baseUrl.username ||
    baseUrl.password ||
    baseUrl.search ||
    baseUrl.hash ||
    (baseUrl.pathname !== '/' && baseUrl.pathname !== '') ||
    !isAllowedPrivateHost(baseUrl.hostname) ||
    /[:\r\n\u0000]/.test(username) ||
    /[\r\n\u0000]/.test(password)
  ) {
    throw new BifrostAdminAdapterError('not_configured');
  }

  return {
    baseUrl,
    authorization: `Bearer ${Buffer.from(`${username}:${password}`, 'utf8').toString('base64')}`,
  };
}

function endpointUrl(config: BifrostAdminConfig, path: string): URL {
  return new URL(path, config.baseUrl);
}

async function cancelBody(response: Response): Promise<void> {
  try {
    await response.body?.cancel();
  } catch {
    // The response is already being discarded.
  }
}

async function readCappedJson(response: Response, maxBytes: number): Promise<unknown> {
  const contentType = response.headers.get('content-type')?.toLowerCase() ?? '';
  if (!contentType.includes('application/json') && !contentType.includes('+json')) {
    await cancelBody(response);
    throw new BifrostAdminAdapterError('invalid_response');
  }

  const contentLength = Number(response.headers.get('content-length'));
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    await cancelBody(response);
    throw new BifrostAdminAdapterError('invalid_response');
  }

  if (!response.body) throw new BifrostAdminAdapterError('invalid_response');
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        throw new BifrostAdminAdapterError('invalid_response');
      }
      chunks.push(value);
    }
  } catch (error) {
    try {
      await reader.cancel();
    } catch {
      // Keep the bounded adapter error below.
    }
    if (error instanceof BifrostAdminAdapterError) throw error;
    throw new BifrostAdminAdapterError('upstream_unavailable');
  } finally {
    reader.releaseLock();
  }

  try {
    return JSON.parse(Buffer.concat(chunks.map((chunk) => Buffer.from(chunk))).toString('utf8')) as unknown;
  } catch {
    throw new BifrostAdminAdapterError('invalid_response');
  }
}

async function fetchResponse(
  config: BifrostAdminConfig,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  path: string,
  body?: unknown,
): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(endpointUrl(config, path), {
      method,
      headers: {
        Accept: 'application/json',
        Authorization: config.authorization,
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      cache: 'no-store',
      credentials: 'omit',
      redirect: 'error',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch {
    throw new BifrostAdminAdapterError('upstream_unavailable');
  }

  return response;
}

function throwForResponse(response: Response): never {
  if (response.status === 401 || response.status === 403) {
    throw new BifrostAdminAdapterError('unauthorized');
  }
  if (response.status === 404) throw new BifrostAdminAdapterError('not_found');
  if (response.status === 409) throw new BifrostAdminAdapterError('conflict');
  if (response.status >= 400 && response.status < 500) {
    throw new BifrostAdminAdapterError('invalid_request');
  }
  throw new BifrostAdminAdapterError('upstream_unavailable');
}

async function fetchJson(config: BifrostAdminConfig, path: string, maxBytes: number): Promise<unknown> {
  const response = await fetchResponse(config, 'GET', path);
  if (!response.ok) {
    await cancelBody(response);
    throwForResponse(response);
  }

  return readCappedJson(response, maxBytes);
}

async function writeJson(config: BifrostAdminConfig, path: string, body: unknown): Promise<unknown> {
  const response = await fetchResponse(config, 'POST', path, body);
  if (!response.ok) {
    await cancelBody(response);
    throwForResponse(response);
  }
  return readCappedJson(response, MODEL_RESPONSE_LIMIT_BYTES);
}

async function deleteResource(config: BifrostAdminConfig, path: string): Promise<void> {
  const response = await fetchResponse(config, 'DELETE', path);
  if (response.status === 404) {
    await cancelBody(response);
    return;
  }
  if (!response.ok) {
    await cancelBody(response);
    throwForResponse(response);
  }
  await cancelBody(response);
}

async function fetchHealth(config: BifrostAdminConfig): Promise<BifrostHealthSummary> {
  let response: Response;
  try {
    response = await fetch(endpointUrl(config, '/health'), {
      method: 'GET',
      headers: { Authorization: config.authorization },
      cache: 'no-store',
      credentials: 'omit',
      redirect: 'error',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch {
    throw new BifrostAdminAdapterError('upstream_unavailable');
  }

  await cancelBody(response);
  if (!response.ok) throw new BifrostAdminAdapterError('upstream_unavailable');
  return { healthy: true };
}

function asRows(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  if (isRecord(value)) {
    if (Array.isArray(value.providers)) return value.providers;
    if (Array.isArray(value.models)) return value.models;
    if (Array.isArray(value.data)) return value.data;
    if (Array.isArray(value.rankings)) return value.rankings;
  }
  throw new BifrostAdminAdapterError('invalid_response');
}

function parseVersion(value: unknown): BifrostVersionSummary {
  const candidate = typeof value === 'string' ? value : isRecord(value) ? value.version : null;
  const version = boundedString(candidate, 64);
  if (!version || !/^[a-zA-Z0-9][a-zA-Z0-9.+_-]*$/.test(version)) {
    throw new BifrostAdminAdapterError('invalid_response');
  }
  return { version };
}

function parseProviders(value: unknown): BifrostProviderSummary[] {
  const rows = asRows(value);
  if (rows.length > MAX_PROVIDER_ROWS) throw new BifrostAdminAdapterError('invalid_response');
  return rows.map((row) => {
    if (!isRecord(row)) throw new BifrostAdminAdapterError('invalid_response');
    const id = optionalString(row.provider) ?? optionalString(row.name);
    const name = optionalString(row.name) ?? id;
    if (!id || !name) throw new BifrostAdminAdapterError('invalid_response');
    const enabled = optionalBoolean(row.enabled);
    return { id, name, enabled };
  });
}

function parseProviderKeys(value: unknown): BifrostProviderKeyResult[] {
  if (!isRecord(value) || !Array.isArray(value.keys) || value.keys.length > MAX_PROVIDER_ROWS) {
    throw new BifrostAdminAdapterError('invalid_response');
  }
  return value.keys.map((row) => {
    if (!isRecord(row)) throw new BifrostAdminAdapterError('invalid_response');
    const id = boundedString(row.id, 256);
    const name = boundedString(row.name, 256);
    if (!id || !name || typeof row.enabled !== 'boolean') {
      throw new BifrostAdminAdapterError('invalid_response');
    }
    return {
      id,
      name,
      enabled: row.enabled,
      models: optionalStringList(row.models) ?? [],
    };
  });
}

function parseCreatedVirtualKey(value: unknown): BifrostVirtualKeyCreateResult {
  if (!isRecord(value)) throw new BifrostAdminAdapterError('invalid_response');
  const key = isRecord(value.virtual_key) ? value.virtual_key : value;
  const id = boundedString(key.id, 256);
  const name = boundedString(key.name, 256);
  const secret = typeof key.value === 'string' && key.value.length <= 512 ? key.value : null;
  if (!id || !name || !secret || secret.length === 0 || key.is_active !== true) {
    throw new BifrostAdminAdapterError('invalid_response');
  }
  return { id, name, value: secret, active: true };
}

function parseModels(value: unknown): BifrostModelSummary[] {
  const rows = asRows(value);
  if (rows.length > MAX_MODEL_ROWS) throw new BifrostAdminAdapterError('invalid_response');
  return rows.map((row) => {
    if (typeof row === 'string') {
      const id = boundedString(row, 512);
      if (!id) throw new BifrostAdminAdapterError('invalid_response');
      return { id, provider: null, displayName: null };
    }
    if (!isRecord(row)) throw new BifrostAdminAdapterError('invalid_response');
    const id = optionalString(row.id, 512) ?? optionalString(row.model, 512) ?? optionalString(row.name, 512);
    if (!id) throw new BifrostAdminAdapterError('invalid_response');
    return {
      id,
      provider: optionalString(row.provider),
      displayName: optionalString(row.display_name) ?? optionalString(row.displayName),
    };
  });
}

function parseVirtualKeyProviderGrant(value: unknown): BifrostVirtualKeyProviderGrant {
  if (!isRecord(value)) throw new BifrostAdminAdapterError('invalid_response');
  const provider = boundedString(value.provider);
  if (!provider) throw new BifrostAdminAdapterError('invalid_response');
  return {
    provider,
    allowedModels: optionalStringList(value.allowed_models),
    blockedModels: optionalStringList(value.blacklisted_models),
  };
}

function parseVirtualKeys(value: unknown): BifrostVirtualKeysSummary {
  if (!isRecord(value)) throw new BifrostAdminAdapterError('invalid_response');
  const totalCount = nonNegativeNumber(value.total_count);
  if (totalCount === null || !Number.isInteger(totalCount)) {
    throw new BifrostAdminAdapterError('invalid_response');
  }

  // Bifrost v2.9.2 returns `virtual_keys: null` for an empty collection.
  const virtualKeys = value.virtual_keys === null && totalCount === 0 ? [] : value.virtual_keys;
  if (!Array.isArray(virtualKeys) || virtualKeys.length > MAX_VIRTUAL_KEY_ROWS) {
    throw new BifrostAdminAdapterError('invalid_response');
  }
  if (totalCount < virtualKeys.length) {
    throw new BifrostAdminAdapterError('invalid_response');
  }
  const keys: BifrostVirtualKeySummary[] = virtualKeys.map((row) => {
    if (!isRecord(row)) throw new BifrostAdminAdapterError('invalid_response');
    const id = boundedString(row.id, 256);
    const name = boundedString(row.name, 256);
    if (!id || !name || typeof row.is_active !== 'boolean') {
      throw new BifrostAdminAdapterError('invalid_response');
    }
    const providerConfigs = row.provider_configs ?? [];
    if (!Array.isArray(providerConfigs) || providerConfigs.length > MAX_PROVIDER_ROWS) {
      throw new BifrostAdminAdapterError('invalid_response');
    }

    // Deliberately select only metadata fields. The upstream objects also carry
    // VK values and nested provider credentials, which never leave this adapter.
    return {
      id,
      name,
      active: row.is_active,
      description: optionalString(row.description),
      createdAt: optionalTimestamp(row.created_at),
      expiresAt: optionalTimestamp(row.expires_at),
      providers: providerConfigs.map(parseVirtualKeyProviderGrant),
    };
  });
  return { keys, totalCount, truncated: totalCount > keys.length };
}

function metric(row: JsonRecord, ...keys: string[]): number | null {
  for (const key of keys) {
    if (!Object.prototype.hasOwnProperty.call(row, key)) continue;
    if (row[key] === null || row[key] === undefined) return null;
    const result = nonNegativeNumber(row[key]);
    if (result === null) throw new BifrostAdminAdapterError('invalid_response');
    return result;
  }
  return null;
}

function parseUsage(value: unknown): BifrostUsageSummary {
  if (!isRecord(value) || !Array.isArray(value.rankings)) {
    throw new BifrostAdminAdapterError('invalid_response');
  }
  if (value.rankings.length > MAX_USAGE_ROWS) throw new BifrostAdminAdapterError('invalid_response');
  const reportedTotal = nonNegativeNumber(value.total_count) ?? nonNegativeNumber(value.total);
  const rankings: BifrostUsageRankingSummary[] = value.rankings.map((row) => {
    if (!isRecord(row)) throw new BifrostAdminAdapterError('invalid_response');
    const model = optionalString(row.model, 512) ?? optionalString(row.name, 512);
    if (!model) throw new BifrostAdminAdapterError('invalid_response');
    const trendValue = row.trend_percent ?? row.trendPercent;
    const trendPercent = trendValue === null || trendValue === undefined ? null : signedNumber(trendValue);
    if (trendValue !== null && trendValue !== undefined && trendPercent === null) {
      throw new BifrostAdminAdapterError('invalid_response');
    }
    return {
      model,
      provider: optionalString(row.provider),
      requestCount: metric(row, 'request_count', 'requests', 'requestCount'),
      totalTokens: metric(row, 'total_tokens', 'tokens', 'totalTokens'),
      totalCost: metric(row, 'total_cost', 'cost', 'totalCost'),
      trendPercent,
    };
  });
  return {
    period: '24h',
    rankings,
    truncated: reportedTotal === null ? rankings.length === MAX_USAGE_ROWS : reportedTotal > rankings.length,
  };
}

async function section<T>(resolve: () => Promise<T>): Promise<BifrostAdminSection<T>> {
  try {
    return { status: 'available', data: await resolve(), failure: null };
  } catch (error) {
    const failure = error instanceof BifrostAdminAdapterError ? error.code : 'upstream_unavailable';
    return { status: 'unavailable', data: null, failure };
  }
}

/**
 * Read a bounded, normalized snapshot from a private Bifrost OSS management API.
 * The raw Bifrost responses are never returned to callers.
 */
export async function getBifrostAdminSnapshot(): Promise<BifrostAdminSnapshot> {
  let config: BifrostAdminConfig;
  try {
    config = readConfig();
  } catch (error) {
    const failure = error instanceof BifrostAdminAdapterError ? error.code : 'not_configured';
    const unavailable = <T>(): BifrostAdminSection<T> => ({
      status: 'unavailable',
      data: null,
      failure,
    });
    return {
      checkedAt: new Date().toISOString(),
      status: unavailable(),
      version: unavailable(),
      providers: unavailable(),
      models: unavailable(),
      virtualKeys: unavailable(),
      usage: unavailable(),
    };
  }

  const [status, version, providers, models, virtualKeys, usage] = await Promise.all([
    section(() => fetchHealth(config)),
    section(async () => parseVersion(await fetchJson(config, '/api/version', 16 * 1024))),
    section(async () => parseProviders(await fetchJson(config, '/api/providers', PROVIDER_RESPONSE_LIMIT_BYTES))),
    section(async () => parseModels(await fetchJson(config, '/api/models', MODEL_RESPONSE_LIMIT_BYTES))),
    section(async () =>
      parseVirtualKeys(
        await fetchJson(config, '/api/governance/virtual-keys?limit=100&offset=0', VIRTUAL_KEY_RESPONSE_LIMIT_BYTES),
      ),
    ),
    section(async () =>
      parseUsage(
        await fetchJson(
          config,
          `/api/logs/rankings?limit=${MAX_USAGE_ROWS}&period=24h&group_by=model_provider`,
          USAGE_RESPONSE_LIMIT_BYTES,
        ),
      ),
    ),
  ]);

  return {
    checkedAt: new Date().toISOString(),
    status,
    version,
    providers,
    models,
    virtualKeys,
    usage,
  };
}

/**
 * Create one provider API key in Bifrost, then verify that Bifrost lists it as
 * enabled. The provider secret is sent only to Bifrost and is never returned.
 */
export async function createBifrostProviderKey(
  input: BifrostProviderKeyCreateInput,
): Promise<BifrostProviderKeyResult> {
  const config = readConfig();
  const provider = encodeURIComponent(input.provider);
  const path = `/api/providers/${provider}/keys`;
  let response: unknown;
  try {
    response = await writeJson(config, path, {
      id: input.id,
      name: input.name,
      value: input.value,
      models: input.models,
      enabled: true,
    });
  } catch (error) {
    if (!(error instanceof BifrostAdminAdapterError) || !['conflict', 'invalid_request', 'unauthorized', 'not_found'].includes(error.code)) {
      await deleteResource(config, `${path}/${encodeURIComponent(input.id)}`).catch(() => undefined);
    }
    throw error;
  }
  if (!isRecord(response)) {
    await deleteResource(config, `${path}/${encodeURIComponent(input.id)}`).catch(() => undefined);
    throw new BifrostAdminAdapterError('invalid_response');
  }
  const created = isRecord(response.key) ? response.key : response;
  if (created.id !== input.id) {
    await deleteResource(config, `${path}/${encodeURIComponent(input.id)}`).catch(() => undefined);
    throw new BifrostAdminAdapterError('invalid_response');
  }

  try {
    const keys = await listBifrostProviderKeysWithConfig(config, provider);
    const stored = keys.find((key) => key.id === input.id);
    if (!stored || !stored.enabled) throw new BifrostAdminAdapterError('invalid_response');
    return stored;
  } catch (error) {
    await deleteResource(config, `/api/providers/${provider}/keys/${encodeURIComponent(input.id)}`).catch(() => undefined);
    throw error;
  }
}

async function listBifrostProviderKeysWithConfig(
  config: BifrostAdminConfig,
  provider: string,
): Promise<BifrostProviderKeyResult[]> {
  return parseProviderKeys(await fetchJson(
    config,
    `/api/providers/${encodeURIComponent(provider)}/keys`,
    PROVIDER_RESPONSE_LIMIT_BYTES,
  ));
}

export async function listBifrostProviderKeys(provider: string): Promise<BifrostProviderKeyResult[]> {
  const config = readConfig();
  return listBifrostProviderKeysWithConfig(config, provider);
}

/** Delete a provider key and discard Bifrost's response without parsing it. */
export async function deleteBifrostProviderKey(provider: string, keyId: string): Promise<void> {
  const config = readConfig();
  await deleteResource(config, `/api/providers/${encodeURIComponent(provider)}/keys/${encodeURIComponent(keyId)}`);
}

/** Create a deny-by-default internal Bifrost virtual key; expose its secret once. */
export async function createBifrostVirtualKey(
  input: BifrostVirtualKeyCreateInput,
): Promise<BifrostVirtualKeyCreateResult> {
  const config = readConfig();
  const response = await writeJson(config, '/api/governance/virtual-keys', input);
  try {
    return parseCreatedVirtualKey(response);
  } catch (error) {
    const key = isRecord(response) && isRecord(response.virtual_key) ? response.virtual_key : response;
    if (isRecord(key)) {
      const id = boundedString(key.id, 256);
      if (id) await deleteResource(config, `/api/governance/virtual-keys/${encodeURIComponent(id)}`).catch(() => undefined);
    }
    throw error;
  }
}

/** Delete an internal Bifrost virtual key and discard the response body. */
export async function deleteBifrostVirtualKey(keyId: string): Promise<void> {
  const config = readConfig();
  await deleteResource(config, `/api/governance/virtual-keys/${encodeURIComponent(keyId)}`);
}

/** Forward one OpenAI-compatible request through the private Bifrost gateway. */
export async function forwardBifrostChatCompletion(
  apiKey: string,
  body: string,
  signal: AbortSignal,
): Promise<Response> {
  const config = readConfig();
  return fetch(endpointUrl(config, '/bifrost/openai/v1/chat/completions'), {
    method: 'POST',
    headers: {
      authorization: `Bearer ${apiKey}`,
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
    },
    body,
    signal,
  });
}
