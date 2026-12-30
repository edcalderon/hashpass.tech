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
      `SELECT DISTINCT m.public_alias,
              COALESCE(l.max_context_tokens, m.max_context_tokens) AS max_context_tokens,
              COALESCE(l.max_output_tokens, m.max_output_tokens) AS max_output_tokens,
              COALESCE(l.requests_per_minute, defaults.requests_per_minute) AS requests_per_minute,
              COALESCE(l.concurrent_requests, defaults.concurrent_requests) AS concurrent_requests,
              COALESCE(l.requests_per_day, defaults.requests_per_day) AS requests_per_day,
              COALESCE(l.tokens_per_day, defaults.tokens_per_day) AS tokens_per_day,
              COALESCE(l.tokens_per_month, defaults.tokens_per_month) AS tokens_per_month,
              COALESCE(l.input_usd_per_million, defaults.input_usd_per_million) AS input_usd_per_million,
              COALESCE(l.output_usd_per_million, defaults.output_usd_per_million) AS output_usd_per_million
       FROM inference_relay.internal_virtual_keys k
       JOIN inference_relay.projects p ON p.project_id = k.project_id AND p.status = 'active'
       JOIN LATERAL unnest(k.allowed_model_aliases) AS aliases(public_alias) ON true
       JOIN inference_relay.model_profiles m ON m.public_alias = aliases.public_alias AND m.status = 'active'
       JOIN inference_relay.project_model_grants g ON g.project_id = k.project_id
         AND g.profile_id = m.profile_id AND g.status = 'active'
       JOIN inference_relay.provider_connections c ON c.connection_id = m.connection_id
         AND c.status = 'active' AND c.terms_review_status = 'approved'
       LEFT JOIN inference_relay.project_model_api_limits l
         ON l.project_id = k.project_id AND l.profile_id = m.profile_id
       LEFT JOIN inference_relay.model_profile_api_limits defaults ON defaults.profile_id = m.profile_id
       WHERE k.binding_id = $1 AND k.status = 'active'
       ORDER BY m.public_alias`,
      [auth.key.binding_id],
    );
    return NextResponse.json({
      object: 'list',
      data: result.rows.map((row) => ({
        id: row.public_alias,
        object: 'model',
        created: 0,
        owned_by: 'hashpass',
        context_window: row.max_context_tokens,
        max_completion_tokens: row.max_output_tokens,
        limits: [row.requests_per_minute, row.concurrent_requests, row.requests_per_day, row.tokens_per_day, row.tokens_per_month].every((value) => value === null) ? null : {
          requests_per_minute: row.requests_per_minute,
          concurrent_requests: row.concurrent_requests,
          requests_per_day: row.requests_per_day,
          tokens_per_day: row.tokens_per_day === null ? null : Number(row.tokens_per_day),
          tokens_per_month: row.tokens_per_month === null ? null : Number(row.tokens_per_month),
        },
        pricing_usd_per_million_tokens: row.input_usd_per_million === null || row.output_usd_per_million === null ? null : {
          input: Number(row.input_usd_per_million),
          output: Number(row.output_usd_per_million),
          currency: 'USD',
          source: 'upstream_reference',
        },
      })),
    }, { headers: { 'cache-control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Inference model access could not be loaded' }, { status: 503, headers: { 'cache-control': 'no-store' } });
  }
}
