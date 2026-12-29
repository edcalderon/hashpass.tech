import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const gatewayConfig = fileURLToPath(new URL('../../../ops/self-hosted/inference-relay/nginx.conf', import.meta.url));
const source = readFileSync(gatewayConfig, 'utf8');
const subscriptionTunnelConfig = fileURLToPath(new URL('../../../ops/self-hosted/inference-relay/nginx.subscription-test.conf', import.meta.url));
const subscriptionTunnelSource = readFileSync(subscriptionTunnelConfig, 'utf8');
const subscriptionTunnelCompose = fileURLToPath(new URL('../../../ops/self-hosted/inference-relay/compose.subscription-test.yaml', import.meta.url));
const subscriptionTunnelComposeSource = readFileSync(subscriptionTunnelCompose, 'utf8');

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

test('Claude Code subscription test tunnel is loopback-only and allows only Anthropic messages routes', () => {
  assert.match(subscriptionTunnelComposeSource, /127\.0\.0\.1:\$\{BIFROST_SUBSCRIPTION_TEST_PORT:-18081\}:8081/);
  assert.match(subscriptionTunnelComposeSource, /networks:\s*\n\s+backend:\s*\{\}/);
  assert.match(subscriptionTunnelComposeSource, /subscription-test-ingress:\s*\n\s+driver: bridge\s*\n\s+driver_opts:\s*\n\s+com\.docker\.network\.bridge\.enable_ip_masquerade: "false"/);
  assert.match(subscriptionTunnelSource, /fastcgi_temp_path \/tmp\/fastcgi_temp;/);
  assert.match(subscriptionTunnelSource, /uwsgi_temp_path \/tmp\/uwsgi_temp;/);
  assert.match(subscriptionTunnelSource, /scgi_temp_path \/tmp\/scgi_temp;/);
  assert.match(subscriptionTunnelSource, /location\s*=\s*\/bifrost\/anthropic\/v1\/messages\s*\{/);
  assert.match(subscriptionTunnelSource, /location\s*=\s*\/bifrost\/anthropic\/v1\/messages\/count_tokens\s*\{/);
  assert.equal((subscriptionTunnelSource.match(/limit_except POST/g) ?? []).length, 2);
  assert.match(subscriptionTunnelSource, /location\s+\/\s*\{\s*return 404;/);
  assert.doesNotMatch(subscriptionTunnelSource, /access_log\s+[^;]+\$request\s/);
  assert.match(subscriptionTunnelSource, /proxy_buffering off;/);
});
