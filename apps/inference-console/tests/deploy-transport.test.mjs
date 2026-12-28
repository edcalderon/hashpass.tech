import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const resolver = fileURLToPath(new URL('../scripts/resolve-infisical-transport.py', import.meta.url));
const deployWorkflow = fileURLToPath(new URL('../../../.github/workflows/deploy-inference-console.yml', import.meta.url));
const workflowSource = readFileSync(deployWorkflow, 'utf8');

function runTransport(values) {
  return spawnSync('python3', [resolver], {
    encoding: 'utf8',
    env: {
      PATH: process.env.PATH ?? '/usr/bin:/bin',
      PYTHONNOUSERSITE: '1',
      ...values,
    },
  });
}

test('Tailscale transport accepts only its route range and matching OIDC audience', () => {
  const result = runTransport({
    INFISICAL_TRANSPORT: 'tailscale',
    INFISICAL_TAILNET_IP: '100.84.178.125',
    TAILSCALE_AUTH_TAG: 'tag:infisical-ci',
    TAILSCALE_OAUTH_CLIENT_ID: 'ci-client-id',
    TAILSCALE_OIDC_AUDIENCE: 'api.tailscale.com/ci-client-id',
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trim(), 'INFISICAL_TRANSPORT=tailscale\nINFISICAL_ROUTE_IP=100.84.178.125');
});

test('vRack transport accepts an RFC1918 route and a valid private interface name', () => {
  const result = runTransport({
    INFISICAL_TRANSPORT: 'ovh-vrack',
    INFISICAL_VRACK_IP: '10.42.8.15',
    INFISICAL_VRACK_INTERFACE: 'ens4',
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trim(), 'INFISICAL_TRANSPORT=ovh-vrack\nINFISICAL_ROUTE_IP=10.42.8.15');
});

test('the transport resolver rejects public, IPv6, and out-of-range route addresses', () => {
  const tailscale = runTransport({
    INFISICAL_TRANSPORT: 'tailscale',
    INFISICAL_TAILNET_IP: '15.235.201.179',
    TAILSCALE_AUTH_TAG: 'tag:infisical-ci',
    TAILSCALE_OAUTH_CLIENT_ID: 'ci-client-id',
    TAILSCALE_OIDC_AUDIENCE: 'api.tailscale.com/ci-client-id',
  });
  assert.notEqual(tailscale.status, 0);
  assert.match(tailscale.stderr, /inside 100\.64\.0\.0\/10/);

  const publicVrack = runTransport({
    INFISICAL_TRANSPORT: 'ovh-vrack',
    INFISICAL_VRACK_IP: '8.8.8.8',
    INFISICAL_VRACK_INTERFACE: 'ens4',
  });
  assert.notEqual(publicVrack.status, 0);
  assert.match(publicVrack.stderr, /RFC1918/);

  const ipv6 = runTransport({
    INFISICAL_TRANSPORT: 'ovh-vrack',
    INFISICAL_VRACK_IP: 'fd00::15',
    INFISICAL_VRACK_INTERFACE: 'ens4',
  });
  assert.notEqual(ipv6.status, 0);
  assert.match(ipv6.stderr, /IPv4/);
});

test('transport-specific identity and interface settings fail closed when incomplete or mismatched', () => {
  const missingTailscale = runTransport({ INFISICAL_TRANSPORT: 'tailscale' });
  assert.notEqual(missingTailscale.status, 0);
  assert.match(missingTailscale.stderr, /INFISICAL_TAILNET_IP is required/);

  const mismatchedAudience = runTransport({
    INFISICAL_TRANSPORT: 'tailscale',
    INFISICAL_TAILNET_IP: '100.84.178.125',
    TAILSCALE_AUTH_TAG: 'tag:infisical-ci',
    TAILSCALE_OAUTH_CLIENT_ID: 'ci-client-id',
    TAILSCALE_OIDC_AUDIENCE: 'api.tailscale.com/other-client',
  });
  assert.notEqual(mismatchedAudience.status, 0);
  assert.match(mismatchedAudience.stderr, /must match the selected OAuth client/);

  const badInterface = runTransport({
    INFISICAL_TRANSPORT: 'ovh-vrack',
    INFISICAL_VRACK_IP: '10.42.8.15',
    INFISICAL_VRACK_INTERFACE: 'ens4;touch',
  });
  assert.notEqual(badInterface.status, 0);
  assert.match(badInterface.stderr, /invalid interface name/);

  const unsupported = runTransport({ INFISICAL_TRANSPORT: 'public' });
  assert.notEqual(unsupported.status, 0);
  assert.match(unsupported.stderr, /must be tailscale or ovh-vrack/);
});

test('the deploy workflow uses the tested resolver and keeps Tailscale-only setup conditional', () => {
  assert.match(workflowSource, /python3 apps\/inference-console\/scripts\/resolve-infisical-transport\.py >> "\$GITHUB_ENV"/);
  assert.match(workflowSource, /if: env\.INFISICAL_TRANSPORT == 'tailscale'/);
  assert.match(workflowSource, /if \[\[ "\$INFISICAL_TRANSPORT" == ovh-vrack \]\]/);
  assert.match(workflowSource, /ip -4 route get "\$INFISICAL_VRACK_IP"/);
  assert.match(workflowSource, /--resolve "\$\{INFISICAL_HOSTNAME\}:443:\$\{INFISICAL_ROUTE_IP\}"/);
});
