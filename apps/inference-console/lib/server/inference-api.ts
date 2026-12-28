import 'server-only';

import { inferenceDb } from './database';
import { sessionEncryptionKey } from './config';
import { inferenceApiKeyFingerprint, parseInferenceBearer } from './inference-api-utils';
import type { InferenceApiKeyRecord } from './types/InferenceApi.types';

export async function authenticateInferenceApiKey(header: string | null): Promise<{
  token: string;
  key: InferenceApiKeyRecord;
} | null> {
  const token = parseInferenceBearer(header);
  if (!token) return null;

  const fingerprint = inferenceApiKeyFingerprint(token, sessionEncryptionKey());
  const result = await inferenceDb().query<InferenceApiKeyRecord>(
    `SELECT k.binding_id, k.project_id, k.bifrost_virtual_key_id
     FROM inference_relay.internal_virtual_keys k
     JOIN inference_relay.projects p ON p.project_id = k.project_id AND p.status = 'active'
     WHERE k.api_key_fingerprint = $1 AND k.status = 'active'
     LIMIT 1`,
    [fingerprint],
  );
  const key = result.rows[0];
  return key ? { token, key } : null;
}
