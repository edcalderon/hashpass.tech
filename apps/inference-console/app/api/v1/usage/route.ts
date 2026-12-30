import { NextResponse } from 'next/server';
import { inferenceDb } from '@/lib/server/database';
import { authenticateInferenceApiKey } from '@/lib/server/inference-api';
import type { InferenceApiUsageSummaryRecord } from '@/lib/server/types/InferenceApi.types';

export const runtime = 'nodejs';

function unauthorized() {
  return NextResponse.json(
    { error: { message: 'A valid HASHPASS inference API bearer key is required', type: 'authentication_error' } },
    { status: 401, headers: { 'www-authenticate': 'Bearer', 'cache-control': 'no-store' } },
  );
}

const count = (value: string | number): number => Number(value);

export async function GET(request: Request) {
  let auth: Awaited<ReturnType<typeof authenticateInferenceApiKey>>;
  try {
    auth = await authenticateInferenceApiKey(request.headers.get('authorization'));
  } catch {
    return NextResponse.json({ error: 'Inference API authentication is unavailable' }, { status: 503, headers: { 'cache-control': 'no-store' } });
  }
  if (!auth) return unauthorized();

  try {
    const result = await inferenceDb().query<InferenceApiUsageSummaryRecord>(
      `SELECT m.public_alias,
              count(u.request_id) FILTER (
                WHERE u.started_at >= date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'
              )::integer AS requests_today,
              count(u.request_id)::integer AS requests_month,
              COALESCE(sum(CASE WHEN u.request_status IN ('in_flight', 'unknown') THEN u.reserved_tokens
                                WHEN u.request_status = 'completed' THEN u.total_tokens ELSE 0 END)
                FILTER (WHERE u.started_at >= date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'), 0)::bigint AS tokens_today,
              COALESCE(sum(CASE WHEN u.request_status IN ('in_flight', 'unknown') THEN u.reserved_tokens
                                WHEN u.request_status = 'completed' THEN u.total_tokens ELSE 0 END), 0)::bigint AS tokens_month,
              COALESCE(sum(u.prompt_tokens) FILTER (
                WHERE u.request_status = 'completed'
                  AND u.started_at >= date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'
              ), 0)::bigint AS input_tokens_today,
              COALESCE(sum(u.completion_tokens) FILTER (
                WHERE u.request_status = 'completed'
                  AND u.started_at >= date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'
              ), 0)::bigint AS output_tokens_today,
              COALESCE(sum(u.prompt_tokens) FILTER (WHERE u.request_status = 'completed'), 0)::bigint AS input_tokens_month,
              COALESCE(sum(u.completion_tokens) FILTER (WHERE u.request_status = 'completed'), 0)::bigint AS output_tokens_month,
              count(u.request_id) FILTER (
                WHERE u.request_status IN ('completed', 'unknown')
                  AND (u.prompt_tokens IS NULL OR u.completion_tokens IS NULL)
              )::integer AS unpriced_usage_records,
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
       LEFT JOIN inference_relay.inference_api_request_usage u
         ON u.project_id = k.project_id AND u.profile_id = m.profile_id
        AND u.started_at >= date_trunc('month', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'
       WHERE k.binding_id = $1 AND k.status = 'active'
       GROUP BY m.profile_id, m.public_alias,
                COALESCE(l.requests_per_minute, defaults.requests_per_minute),
                COALESCE(l.concurrent_requests, defaults.concurrent_requests),
                COALESCE(l.requests_per_day, defaults.requests_per_day),
                COALESCE(l.tokens_per_day, defaults.tokens_per_day),
                COALESCE(l.tokens_per_month, defaults.tokens_per_month),
                COALESCE(l.input_usd_per_million, defaults.input_usd_per_million),
                COALESCE(l.output_usd_per_million, defaults.output_usd_per_million)
       ORDER BY m.public_alias`,
      [auth.key.binding_id],
    );

    return NextResponse.json({
      object: 'inference_usage',
      period_timezone: 'UTC',
      generated_at: new Date().toISOString(),
      data: result.rows.map((row) => {
        const inputPrice = row.input_usd_per_million === null ? null : Number(row.input_usd_per_million);
        const outputPrice = row.output_usd_per_million === null ? null : Number(row.output_usd_per_million);
        const todayCost = inputPrice === null || outputPrice === null || row.unpriced_usage_records > 0
          ? null
          : ((count(row.input_tokens_today) * inputPrice) + (count(row.output_tokens_today) * outputPrice)) / 1_000_000;
        const monthCost = inputPrice === null || outputPrice === null || row.unpriced_usage_records > 0
          ? null
          : ((count(row.input_tokens_month) * inputPrice) + (count(row.output_tokens_month) * outputPrice)) / 1_000_000;
        return {
          model: row.public_alias,
          requests: { today: row.requests_today, month: row.requests_month },
          tokens: {
            today: count(row.tokens_today),
            month: count(row.tokens_month),
            input_today: count(row.input_tokens_today),
            output_today: count(row.output_tokens_today),
            input_month: count(row.input_tokens_month),
            output_month: count(row.output_tokens_month),
          },
          estimated_upstream_cost_usd: { today: todayCost, month: monthCost },
          limits: [row.requests_per_minute, row.concurrent_requests, row.requests_per_day, row.tokens_per_day, row.tokens_per_month].every((value) => value === null) ? null : {
            requests_per_minute: row.requests_per_minute,
            concurrent_requests: row.concurrent_requests,
            requests_per_day: row.requests_per_day,
            tokens_per_day: row.tokens_per_day === null ? null : count(row.tokens_per_day),
            tokens_per_month: row.tokens_per_month === null ? null : count(row.tokens_per_month),
          },
          pricing_usd_per_million_tokens: inputPrice === null || outputPrice === null
            ? null
            : { input: inputPrice, output: outputPrice, currency: 'USD', source: 'upstream_reference' },
        };
      }),
    }, { headers: { 'cache-control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Inference usage could not be loaded' }, { status: 503, headers: { 'cache-control': 'no-store' } });
  }
}
