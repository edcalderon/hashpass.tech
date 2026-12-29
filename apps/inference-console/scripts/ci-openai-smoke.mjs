const origin = 'https://hash.technology';
const endpointPath = '/api/internal/ci/inference-smoke';
const audience = new URL(endpointPath, origin).toString();
const requestUrl = process.env.ACTIONS_ID_TOKEN_REQUEST_URL;
const requestToken = process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN;
const runId = process.env.GITHUB_RUN_ID;
const runAttempt = process.env.GITHUB_RUN_ATTEMPT;

function fail(message) {
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
}

function validOidcRequestUrl(value) {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    return url.protocol === 'https:' &&
      (host === 'actions.githubusercontent.com' || host.endsWith('.actions.githubusercontent.com')) &&
      (url.port === '' || url.port === '443') &&
      !url.username && !url.password && !url.hash;
  } catch {
    return false;
  }
}

async function readJson(response, maximumBytes = 64 * 1024) {
  const contentLength = Number(response.headers.get('content-length'));
  if (Number.isFinite(contentLength) && contentLength > maximumBytes) throw new Error('response too large');
  if (!response.body) throw new Error('response has no body');
  const reader = response.body.getReader();
  const chunks = [];
  let bytes = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maximumBytes) {
        await reader.cancel();
        throw new Error('response too large');
      }
      chunks.push(Buffer.from(value));
    }
  } finally {
    reader.releaseLock();
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

async function main() {
  if (!requestUrl || !requestToken || !runId || !runAttempt || !/^\d+$/.test(runId) || !/^\d+$/.test(runAttempt)) {
    fail('Inference smoke test could not obtain the GitHub Actions OIDC context.');
    return;
  }
  if (!validOidcRequestUrl(requestUrl)) {
    fail('Inference smoke test received an invalid GitHub OIDC endpoint.');
    return;
  }

  const tokenUrl = new URL(requestUrl);
  tokenUrl.searchParams.set('audience', audience);
  let identityResponse;
  try {
    identityResponse = await fetch(tokenUrl, {
      method: 'GET',
      headers: { authorization: `Bearer ${requestToken}`, accept: 'application/json' },
      redirect: 'error',
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    fail('GitHub did not issue an OIDC token for the inference smoke test.');
    return;
  }
  if (!identityResponse.ok) {
    await identityResponse.body?.cancel().catch(() => undefined);
    fail('GitHub did not issue an OIDC token for the inference smoke test.');
    return;
  }

  let identityPayload;
  try {
    identityPayload = await readJson(identityResponse, 16 * 1024);
  } catch {
    fail('GitHub returned an invalid OIDC token response.');
    return;
  }
  const oidcToken = identityPayload?.value;
  if (typeof oidcToken !== 'string' || oidcToken.length < 100 || oidcToken.length > 16 * 1024) {
    fail('GitHub returned an invalid OIDC token response.');
    return;
  }

  let smokeResponse;
  try {
    smokeResponse = await fetch(new URL(endpointPath, origin), {
      method: 'POST',
      headers: {
        authorization: `Bearer ${oidcToken}`,
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({ runId, runAttempt: Number(runAttempt) }),
      redirect: 'error',
      signal: AbortSignal.timeout(120_000),
    });
  } catch {
    fail('The HASHPASS inference smoke endpoint could not be reached.');
    return;
  }

  let result;
  try {
    result = await readJson(smokeResponse);
  } catch {
    fail(`The HASHPASS inference smoke endpoint returned an invalid response (HTTP ${smokeResponse.status}).`);
    return;
  }
  if (!smokeResponse.ok || result?.status !== 'ok' || result?.cleanup !== 'complete') {
    const code = typeof result?.error === 'string' && /^[a-z_]{1,64}$/.test(result.error) ? result.error : 'unknown';
    fail(`OpenAI routing smoke test failed (HTTP ${smokeResponse.status}, ${code}).`);
    return;
  }

  const tokenTotal = Number.isSafeInteger(result?.usage?.total_tokens) ? result.usage.total_tokens : 'unreported';
  const latency = Number.isSafeInteger(result?.latencyMs) ? `${result.latencyMs}ms` : 'unreported';
  const requestId = typeof result?.requestId === 'string' && /^[A-Za-z0-9._:-]{1,128}$/.test(result.requestId)
    ? result.requestId
    : 'unreported';
  const model = typeof result?.providerModelId === 'string' && /^[A-Za-z0-9._:/-]{1,256}$/.test(result.providerModelId)
    ? result.providerModelId
    : 'unreported';
  process.stdout.write(`OpenAI routing smoke test passed: alias=${result.modelAlias} model=${model} request_id=${requestId} total_tokens=${tokenTotal} latency=${latency} temporary_key=revoked\n`);
}

await main();
