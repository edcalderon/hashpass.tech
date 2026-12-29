import test from 'node:test';
import assert from 'node:assert/strict';
import { MCP_SUPPORTED_PROTOCOLS, resolveMcpProtocol } from '../lib/server/mcp-protocol.ts';

function modernRequest({
  headerVersion = '2026-07-28',
  bodyVersion = '2026-07-28',
  method = 'tools/call',
  methodHeader = method,
  name = 'inference.models.list',
  nameHeader = name,
  clientCapabilities = {},
  clientInfo = { name: 'ExampleClient', version: '1.0.0' },
  includeProtocolMetadata = true,
} = {}) {
  const headers = new Headers();
  if (headerVersion !== null) headers.set('mcp-protocol-version', headerVersion);
  if (methodHeader !== null) headers.set('mcp-method', methodHeader);
  if (nameHeader !== null) headers.set('mcp-name', nameHeader);
  const metadata = {
    'io.modelcontextprotocol/protocolVersion': bodyVersion,
    'io.modelcontextprotocol/clientCapabilities': clientCapabilities,
  };
  if (clientInfo !== undefined) metadata['io.modelcontextprotocol/clientInfo'] = clientInfo;
  if (!includeProtocolMetadata) delete metadata['io.modelcontextprotocol/protocolVersion'];
  const params = { _meta: metadata };
  if (method === 'tools/call') params.name = name;
  return { request: new Request('https://hash.technology/api/mcp', { headers }), method, params };
}

test('modern MCP requests require matching metadata, method, and tool-name headers', () => {
  const { request, method, params } = modernRequest();
  assert.deepEqual(resolveMcpProtocol(request, method, params), { ok: true, protocolVersion: '2026-07-28' });
  assert.equal(resolveMcpProtocol(modernRequest({ bodyVersion: '2025-11-25' }).request, 'tools/call', modernRequest({ bodyVersion: '2025-11-25' }).params).kind, 'header_mismatch');
  assert.equal(resolveMcpProtocol(modernRequest({ methodHeader: 'tools/list' }).request, 'tools/call', modernRequest({ methodHeader: 'tools/list' }).params).kind, 'header_mismatch');
  assert.equal(resolveMcpProtocol(modernRequest({ nameHeader: 'inference.keys.list' }).request, 'tools/call', modernRequest({ nameHeader: 'inference.keys.list' }).params).kind, 'header_mismatch');
  assert.equal(resolveMcpProtocol(modernRequest({ clientInfo: undefined }).request, 'tools/call', modernRequest({ clientInfo: undefined }).params).ok, true);
  const resource = modernRequest({ method: 'resources/read', name: undefined, nameHeader: 'file:///workspace/config.json' });
  resource.params.uri = 'file:///workspace/config.json';
  assert.equal(resolveMcpProtocol(resource.request, resource.method, resource.params).ok, true);
});

test('modern MCP requests without the required version header fail closed', () => {
  const sample = modernRequest({ headerVersion: null });
  const result = resolveMcpProtocol(sample.request, sample.method, sample.params);
  assert.equal(result.ok, false);
  assert.equal(result.kind, 'header_mismatch');
});

test('modern MCP requests require a protocol version and client capabilities in request metadata', () => {
  const missingVersion = modernRequest({ includeProtocolMetadata: false });
  assert.equal(resolveMcpProtocol(missingVersion.request, missingVersion.method, missingVersion.params).kind, 'invalid_params');
  const missingCapabilities = modernRequest({ clientCapabilities: undefined });
  delete missingCapabilities.params._meta['io.modelcontextprotocol/clientCapabilities'];
  assert.equal(resolveMcpProtocol(missingCapabilities.request, missingCapabilities.method, missingCapabilities.params).kind, 'invalid_params');
});

test('legacy initialize negotiates without a version header and requires it afterward', () => {
  for (const protocolVersion of ['2025-11-25', '2025-06-18']) {
    const initialize = resolveMcpProtocol(
      new Request('https://hash.technology/api/mcp'),
      'initialize',
      { protocolVersion },
    );
    const subsequentRequest = resolveMcpProtocol(
      new Request('https://hash.technology/api/mcp'),
      'tools/list',
      { _meta: { 'io.modelcontextprotocol/protocolVersion': protocolVersion } },
    );
    assert.deepEqual(initialize, { ok: true, protocolVersion });
    assert.deepEqual(subsequentRequest, { ok: false, kind: 'header_mismatch', protocolVersion });
  }

  const oldestInitialize = resolveMcpProtocol(
    new Request('https://hash.technology/api/mcp'),
    'initialize',
    { protocolVersion: '2025-03-26' },
  );
  const headerlessFollowUp = resolveMcpProtocol(
    new Request('https://hash.technology/api/mcp'),
    'ping',
    {},
  );
  const legacyWithHeader = resolveMcpProtocol(
    new Request('https://hash.technology/api/mcp', { headers: { 'mcp-protocol-version': '2025-11-25' } }),
    'initialize',
    { protocolVersion: '2025-11-25' },
  );
  assert.deepEqual(oldestInitialize, { ok: true, protocolVersion: '2025-03-26' });
  assert.deepEqual(headerlessFollowUp, { ok: false, kind: 'header_mismatch', protocolVersion: '2025-03-26' });
  assert.deepEqual(legacyWithHeader, { ok: true, protocolVersion: '2025-11-25' });
  assert.deepEqual(MCP_SUPPORTED_PROTOCOLS, ['2026-07-28', '2025-11-25', '2025-06-18', '2025-03-26']);
});

test('unknown MCP versions return an explicit unsupported-version result', () => {
  const sample = modernRequest({ headerVersion: '2027-01-01', bodyVersion: '2027-01-01' });
  const result = resolveMcpProtocol(sample.request, sample.method, sample.params);
  assert.equal(result.ok, false);
  assert.equal(result.kind, 'unsupported');
  assert.equal(result.requested, '2027-01-01');
});
