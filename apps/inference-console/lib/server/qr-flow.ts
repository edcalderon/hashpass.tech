import { AuthQrClient, type BeginQrLoginResult, type QrLoginChallenge, type QrLoginSession } from '@hashpass-tech/sdk/auth-qr';
import { randomBytes } from 'node:crypto';
import { inferenceClientSecret, linksApiBaseUrl, consoleOrigin } from './config';
import { decryptJson, encryptJson, hashOpaqueId } from './crypto';
import { inferenceDb } from './database';
import { registeredInferenceContext, sameInferenceContext } from './relying-party';
import type { InferenceClientContext } from './types';
import type { StoredFlow } from './types/QrFlow.types';

const CLIENT_ID = 'hashpass-inference-console';

function authQrClient() {
  const secret = inferenceClientSecret();
  return new AuthQrClient({
    appId: CLIENT_ID,
    baseUrl: linksApiBaseUrl(),
    clientId: CLIENT_ID,
    clientOrigin: consoleOrigin(),
    fetch: globalThis.fetch.bind(globalThis),
    timeoutMs: 15_000,
    headers: {
      authorization: `Basic ${Buffer.from(`${CLIENT_ID}:${secret}`).toString('base64')}`,
    },
  });
}

export async function beginInferenceQrLogin(): Promise<{
  flowId: string;
  challenge: QrLoginChallenge;
}> {
  // Abandoned QR flows may never be polled after expiry. Reap those rows on
  // the next start so a sequence of cancelled sign-in attempts cannot leave
  // stale encrypted PKCE material in the control-plane table indefinitely.
  await inferenceDb().query('DELETE FROM inference_relay.auth_flows WHERE expires_at <= now()');
  const result = await authQrClient().beginLogin();
  const relyingParty = result.challenge.relyingParty;
  const clientContext = registeredInferenceContext(relyingParty);
  if (!relyingParty || !clientContext || relyingParty.origin !== consoleOrigin()) {
    throw new Error('Hashpass Inference relying-party registration does not match this console');
  }

  const flowId = randomBytes(32).toString('base64url');
  const secret: StoredFlow = {
    challenge: result.challenge,
    codeVerifier: result.codeVerifier,
    binding: result.binding,
    clientContext,
  };
  await inferenceDb().query(
    `INSERT INTO inference_relay.auth_flows
      (flow_id_hash, challenge_id, client_id, client_audience, client_scopes, secret_ciphertext, expires_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [
      hashOpaqueId(flowId),
      result.challenge.id,
      clientContext.clientId,
      clientContext.audience,
      clientContext.scopes,
      encryptJson(secret),
      new Date(result.challenge.expiresAt),
    ],
  );
  return { flowId, challenge: result.challenge };
}

export async function readInferenceQrFlow(flowId: string): Promise<{
  secret: StoredFlow;
  expiresAt: Date;
  clientContext: InferenceClientContext;
} | null> {
  const result = await inferenceDb().query<{
    secret_ciphertext: Buffer;
    expires_at: Date;
    client_id: string;
    client_audience: string;
    client_scopes: string[];
  }>(
    `SELECT secret_ciphertext, expires_at, client_id, client_audience, client_scopes
     FROM inference_relay.auth_flows WHERE flow_id_hash = $1 LIMIT 1`,
    [hashOpaqueId(flowId)],
  );
  const row = result.rows[0];
  if (!row) return null;
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    await inferenceDb().query('DELETE FROM inference_relay.auth_flows WHERE flow_id_hash = $1', [hashOpaqueId(flowId)]);
    return null;
  }
  const clientContext = registeredInferenceContext({
    clientId: row.client_id,
    audience: row.client_audience,
    scopes: row.client_scopes,
  });
  const secret = decryptJson<StoredFlow>(row.secret_ciphertext);
  const encryptedContext = registeredInferenceContext(secret.clientContext);
  const challengeContext = registeredInferenceContext(secret.challenge.relyingParty);
  if (
    !clientContext ||
    !encryptedContext ||
    !challengeContext ||
    !sameInferenceContext(clientContext, encryptedContext) ||
    !sameInferenceContext(clientContext, challengeContext) ||
    secret.challenge.relyingParty?.origin !== consoleOrigin()
  ) {
    await inferenceDb().query('DELETE FROM inference_relay.auth_flows WHERE flow_id_hash = $1', [hashOpaqueId(flowId)]);
    return null;
  }
  return { secret, expiresAt: new Date(row.expires_at), clientContext };
}

export async function pollInferenceQrFlow(flowId: string): Promise<{
  status: 'pending' | 'denied' | 'expired' | 'authenticated';
  expiresAt?: string;
  relyingParty?: QrLoginChallenge['relyingParty'];
  session?: { tokens: QrLoginSession; clientContext: InferenceClientContext };
}> {
  const flow = await readInferenceQrFlow(flowId);
  if (!flow) return { status: 'expired' };
  const { challenge, codeVerifier, binding } = flow.secret;
  const client = authQrClient();
  const poll = await client.pollLogin(challenge.id, challenge.state, binding);
  if (poll.status === 'pending') {
    return { status: 'pending', expiresAt: flow.expiresAt.toISOString(), relyingParty: challenge.relyingParty };
  }
  if (poll.status === 'denied' || poll.status === 'expired') return { status: poll.status, relyingParty: challenge.relyingParty };
  if (poll.status !== 'approved' || !poll.authorizationCode) return { status: 'expired' };

  const tokens = await client.exchangeLogin({
    challengeId: challenge.id,
    state: challenge.state,
    codeVerifier,
    binding,
    authorizationCode: poll.authorizationCode,
    nonce: challenge.nonce,
  });
  await inferenceDb().query('DELETE FROM inference_relay.auth_flows WHERE flow_id_hash = $1', [hashOpaqueId(flowId)]);
  return {
    status: 'authenticated',
    relyingParty: challenge.relyingParty,
    session: { tokens, clientContext: flow.clientContext },
  };
}

export async function deleteInferenceQrFlow(flowId: string): Promise<void> {
  await inferenceDb().query('DELETE FROM inference_relay.auth_flows WHERE flow_id_hash = $1', [hashOpaqueId(flowId)]);
}
