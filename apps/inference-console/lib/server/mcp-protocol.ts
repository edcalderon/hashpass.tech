import type { McpProtocolResolution } from './types/McpProtocol.types';

export const MCP_SUPPORTED_PROTOCOLS = [
  '2026-07-28',
  '2025-11-25',
  '2025-06-18',
  '2025-03-26',
] as const;

function record(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

const MODERN_PROTOCOL_VERSION = '2026-07-28';
const PROTOCOL_VERSION_KEY = 'io.modelcontextprotocol/protocolVersion';
const CLIENT_INFO_KEY = 'io.modelcontextprotocol/clientInfo';
const CLIENT_CAPABILITIES_KEY = 'io.modelcontextprotocol/clientCapabilities';

function modernNameField(method: string): 'name' | 'uri' | null {
  if (method === 'tools/call' || method === 'prompts/get') return 'name';
  if (method === 'resources/read') return 'uri';
  return null;
}

export function resolveMcpProtocol(request: Request, method: string, params: Record<string, unknown>): McpProtocolResolution {
  const headerVersion = request.headers.get('mcp-protocol-version')?.trim() || null;
  const metadata = record(params._meta);
  const metadataVersion = metadata?.[PROTOCOL_VERSION_KEY];
  const legacyInitializeVersion = method === 'initialize' ? params.protocolVersion : undefined;
  const requestedVersion = typeof metadataVersion === 'string'
    ? metadataVersion
    : headerVersion ?? (typeof legacyInitializeVersion === 'string' ? legacyInitializeVersion : '2025-03-26');

  if (headerVersion && typeof metadataVersion === 'string' && headerVersion !== metadataVersion) {
    return { ok: false, kind: 'header_mismatch', protocolVersion: MCP_SUPPORTED_PROTOCOLS[0] };
  }

  if (!MCP_SUPPORTED_PROTOCOLS.includes(requestedVersion as typeof MCP_SUPPORTED_PROTOCOLS[number])) {
    return {
      ok: false,
      kind: 'unsupported',
      protocolVersion: MODERN_PROTOCOL_VERSION,
      requested: requestedVersion,
    };
  }

  // Legacy initialize negotiates from params.protocolVersion; the transport
  // header is required on every request after the version has been negotiated.
  if (method !== 'initialize' && !headerVersion) {
    return { ok: false, kind: 'header_mismatch', protocolVersion: requestedVersion };
  }

  if (requestedVersion === MODERN_PROTOCOL_VERSION) {
    if (typeof metadataVersion !== 'string') {
      return { ok: false, kind: 'invalid_params', protocolVersion: requestedVersion };
    }
    if (
      !headerVersion ||
      request.headers.get('mcp-method') !== method
    ) {
      return { ok: false, kind: 'header_mismatch', protocolVersion: requestedVersion };
    }

    const capabilities = record(metadata?.[CLIENT_CAPABILITIES_KEY]);
    if (!capabilities) return { ok: false, kind: 'invalid_params', protocolVersion: requestedVersion };

    const clientInfo = metadata?.[CLIENT_INFO_KEY];
    if (clientInfo !== undefined) {
      const client = record(clientInfo);
      if (typeof client?.name !== 'string' || typeof client.version !== 'string') {
        return { ok: false, kind: 'invalid_params', protocolVersion: requestedVersion };
      }
    }

    const nameField = modernNameField(method);
    const expectedName = nameField === null ? undefined : params[nameField];
    const nameHeader = request.headers.get('mcp-name');
    if (nameField !== null) {
      if (typeof expectedName !== 'string' || nameHeader !== expectedName) {
        return { ok: false, kind: 'header_mismatch', protocolVersion: requestedVersion };
      }
    } else if (nameHeader !== null) {
      return { ok: false, kind: 'header_mismatch', protocolVersion: requestedVersion };
    }
  }

  return { ok: true, protocolVersion: requestedVersion };
}
