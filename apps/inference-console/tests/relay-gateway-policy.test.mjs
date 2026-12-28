import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const gatewayConfig = fileURLToPath(new URL('../../../ops/self-hosted/inference-relay/nginx.conf', import.meta.url));
const source = readFileSync(gatewayConfig, 'utf8');

test('private relay gateway keeps its aggregate eight-connection ceiling and retryable overload response', () => {
  assert.match(source, /limit_conn_zone\s+\$server_name\s+zone=relay_requests:1m;/);
  assert.match(source, /limit_conn_status\s+429;/);
  const applicationLocation = source.match(/location\s+\/\s*\{([^}]*)\}/s)?.[1] ?? '';
  assert.match(applicationLocation, /limit_conn\s+relay_requests\s+8;/);
  assert.match(source, /error_page\s+429\s*=\s*@relay_overloaded;/);
  assert.match(source, /location\s+@relay_overloaded\s*\{[^}]*add_header\s+Retry-After\s+1\s+always;[^}]*return\s+429/s);

  const healthLocation = source.match(/location\s*=\s*\/health\s*\{([^}]*)\}/s)?.[1] ?? '';
  assert.doesNotMatch(healthLocation, /limit_conn/, 'health checks stay observable at capacity');
});
