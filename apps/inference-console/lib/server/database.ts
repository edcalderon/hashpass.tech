import { Pool } from 'pg';
import { inferenceDatabaseUrl } from './config';

const globalForInferenceDb = globalThis as typeof globalThis & { inferenceDbPool?: Pool };

export function inferenceDb(): Pool {
  if (globalForInferenceDb.inferenceDbPool) return globalForInferenceDb.inferenceDbPool;
  globalForInferenceDb.inferenceDbPool = new Pool({
    connectionString: inferenceDatabaseUrl(),
    max: 4,
    connectionTimeoutMillis: 5_000,
    idleTimeoutMillis: 30_000,
    application_name: 'hashpass-inference-console',
  });
  return globalForInferenceDb.inferenceDbPool;
}
