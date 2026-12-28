import { NextResponse } from 'next/server';
import { inferenceDb } from '@/lib/server/database';
import { authenticateInferenceApiKey } from '@/lib/server/inference-api';
import type { InferenceApiModelRecord } from '@/lib/server/types/InferenceApi.types';

export const runtime = 'nodejs';

function unauthorized() {
  return NextResponse.json(
    { error: { message: 'A valid HASHPASS inference API bearer key is required', type: 'authentication_error' } },
    { status: 401, headers: { 'www-authenticate': 'Bearer', 'cache-control': 'no-store' } },
  );
}

export async function GET(request: Request) {
  let auth: Awaited<ReturnType<typeof authenticateInferenceApiKey>>;
  try {
    auth = await authenticateInferenceApiKey(request.headers.get('authorization'));
  } catch {
    return NextResponse.json({ error: 'Inference API authentication is unavailable' }, { status: 503, headers: { 'cache-control': 'no-store' } });
  }
  if (!auth) return unauthorized();

  try {
    const result = await inferenceDb().query<InferenceApiModelRecord>(
      `SELECT DISTINCT m.public_alias
       FROM inference_relay.internal_virtual_keys k
       JOIN inference_relay.projects p ON p.project_id = k.project_id AND p.status = 'active'
       JOIN LATERAL unnest(k.allowed_model_aliases) AS aliases(public_alias) ON true
       JOIN inference_relay.model_profiles m ON m.public_alias = aliases.public_alias AND m.status = 'active'
       JOIN inference_relay.project_model_grants g ON g.project_id = k.project_id
         AND g.profile_id = m.profile_id AND g.status = 'active'
       JOIN inference_relay.provider_connections c ON c.connection_id = m.connection_id
         AND c.status = 'active' AND c.terms_review_status = 'approved'
       WHERE k.binding_id = $1 AND k.status = 'active'
       ORDER BY m.public_alias`,
      [auth.key.binding_id],
    );
    return NextResponse.json({
      object: 'list',
      data: result.rows.map((row) => ({ id: row.public_alias, object: 'model', created: 0, owned_by: 'hashpass' })),
    }, { headers: { 'cache-control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Inference model access could not be loaded' }, { status: 503, headers: { 'cache-control': 'no-store' } });
  }
}
