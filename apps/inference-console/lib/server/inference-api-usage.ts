import 'server-only';

import { randomUUID } from 'node:crypto';
import type { Pool } from 'pg';
import type {
  InferenceApiLimitRecord,
  InferenceApiQuotaRejection,
  InferenceApiQuotaReservationResult,
  InferenceApiReservationInput,
  InferenceApiRequestUsage,
  InferenceApiUsageTotalsRecord,
} from './types/InferenceApi.types';

const asCount = (value: string | number | null | undefined): number => Number(value ?? 0);

function secondsUntilUtcDayReset(): number {
  const now = new Date();
  const reset = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  return Math.max(1, Math.ceil((reset - now.getTime()) / 1000));
}

function secondsUntilUtcMonthReset(): number {
  const now = new Date();
  const reset = Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1);
  return Math.max(1, Math.ceil((reset - now.getTime()) / 1000));
}

function secondsUntilMinuteReset(oldestStart: Date | string | null): number {
  if (!oldestStart) return 60;
  const resetAt = new Date(oldestStart).getTime() + 60_000;
  return Math.max(1, Math.ceil((resetAt - Date.now()) / 1000));
}

export async function reserveInferenceApiRequest(
  pool: Pool,
  input: InferenceApiReservationInput,
): Promise<InferenceApiQuotaReservationResult> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const grant = await client.query(
      `SELECT project_id FROM inference_relay.project_model_grants
       WHERE project_id = $1 AND profile_id = $2 AND status = 'active'
       FOR UPDATE`,
      [input.projectId, input.profileId],
    );
    if (grant.rowCount !== 1) throw new Error('Active project model grant was not found');
    const policy = await client.query<InferenceApiLimitRecord>(
      `SELECT COALESCE(project.requests_per_minute, defaults.requests_per_minute) AS requests_per_minute,
              COALESCE(project.concurrent_requests, defaults.concurrent_requests) AS concurrent_requests,
              COALESCE(project.requests_per_day, defaults.requests_per_day) AS requests_per_day,
              COALESCE(project.tokens_per_day, defaults.tokens_per_day) AS tokens_per_day,
              COALESCE(project.tokens_per_month, defaults.tokens_per_month) AS tokens_per_month
       FROM inference_relay.model_profiles m
       LEFT JOIN inference_relay.model_profile_api_limits defaults ON defaults.profile_id = m.profile_id
       LEFT JOIN inference_relay.project_model_api_limits project
         ON project.project_id = $1 AND project.profile_id = m.profile_id
       WHERE m.profile_id = $2
         AND (defaults.profile_id IS NOT NULL OR project.project_id IS NOT NULL)`,
      [input.projectId, input.profileId],
    );
    const limits = policy.rows[0] ?? null;
    await client.query(
      `UPDATE inference_relay.inference_api_request_usage
          SET request_status = 'unknown', completed_at = now(), total_tokens = reserved_tokens
        WHERE project_id = $1 AND profile_id = $2
          AND request_status = 'in_flight' AND started_at < now() - interval '5 minutes'`,
      [input.projectId, input.profileId],
    );
    await client.query(
      `DELETE FROM inference_relay.inference_api_request_usage
        WHERE project_id = $1 AND profile_id = $2
          AND request_status <> 'in_flight' AND started_at < now() - interval '45 days'`,
      [input.projectId, input.profileId],
    );
    const totalsResult = await client.query<InferenceApiUsageTotalsRecord>(
      `SELECT
         count(*) FILTER (WHERE started_at >= now() - interval '1 minute')::integer AS requests_minute,
         min(started_at) FILTER (WHERE started_at >= now() - interval '1 minute') AS oldest_minute_started_at,
         count(*) FILTER (WHERE started_at >= date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC')::integer AS requests_day,
         COALESCE(sum(CASE WHEN request_status IN ('in_flight', 'unknown') THEN reserved_tokens
                           WHEN request_status = 'completed' THEN total_tokens ELSE 0 END)
           FILTER (WHERE started_at >= date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'), 0)::bigint AS tokens_day,
         COALESCE(sum(CASE WHEN request_status IN ('in_flight', 'unknown') THEN reserved_tokens
                           WHEN request_status = 'completed' THEN total_tokens ELSE 0 END)
           FILTER (WHERE started_at >= date_trunc('month', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'), 0)::bigint AS tokens_month,
         count(*) FILTER (WHERE request_status = 'in_flight')::integer AS concurrent
       FROM inference_relay.inference_api_request_usage
       WHERE project_id = $1 AND profile_id = $2`,
      [input.projectId, input.profileId],
    );
    const totals = totalsResult.rows[0];
    if (!totals) throw new Error('Inference usage totals unavailable');

    const tokensDay = asCount(totals.tokens_day);
    const tokensMonth = asCount(totals.tokens_month);
    if (limits) {
      let rejection: InferenceApiQuotaRejection | null = null;
      if (limits.requests_per_minute !== null && totals.requests_minute >= limits.requests_per_minute) {
        rejection = { code: 'requests_per_minute', retryAfterSeconds: secondsUntilMinuteReset(totals.oldest_minute_started_at) };
      } else if (limits.concurrent_requests !== null && totals.concurrent >= limits.concurrent_requests) {
        rejection = { code: 'concurrent_requests', retryAfterSeconds: 1 };
      } else if (limits.requests_per_day !== null && totals.requests_day >= limits.requests_per_day) {
        rejection = { code: 'requests_per_day', retryAfterSeconds: secondsUntilUtcDayReset() };
      } else if (limits.tokens_per_day !== null && tokensDay + input.reservedTokens > asCount(limits.tokens_per_day)) {
        rejection = { code: 'tokens_per_day', retryAfterSeconds: secondsUntilUtcDayReset() };
      } else if (limits.tokens_per_month !== null && tokensMonth + input.reservedTokens > asCount(limits.tokens_per_month)) {
        rejection = { code: 'tokens_per_month', retryAfterSeconds: secondsUntilUtcMonthReset() };
      }
      if (rejection) {
        await client.query('ROLLBACK');
        return { ok: false, rejection };
      }
    }

    const requestId = randomUUID();
    await client.query(
      `INSERT INTO inference_relay.inference_api_request_usage
         (request_id, project_id, profile_id, binding_id, public_alias, reserved_tokens)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [requestId, input.projectId, input.profileId, input.bindingId, input.publicAlias, input.reservedTokens],
    );
    await client.query('COMMIT');

    const headers: Record<string, string> = {};
    if (limits?.requests_per_minute !== null && limits?.requests_per_minute !== undefined) {
      headers['x-ratelimit-limit-requests'] = String(limits.requests_per_minute);
      headers['x-ratelimit-remaining-requests'] = String(Math.max(0, limits.requests_per_minute - totals.requests_minute - 1));
      headers['x-ratelimit-reset-requests'] = String(secondsUntilMinuteReset(totals.oldest_minute_started_at));
    }
    if (limits?.concurrent_requests !== null && limits?.concurrent_requests !== undefined) {
      headers['x-hashpass-limit-concurrent-requests'] = String(limits.concurrent_requests);
      headers['x-hashpass-remaining-concurrent-requests'] = String(Math.max(0, limits.concurrent_requests - totals.concurrent - 1));
    }
    if (limits?.requests_per_day !== null && limits?.requests_per_day !== undefined) {
      headers['x-hashpass-limit-requests-per-day'] = String(limits.requests_per_day);
      headers['x-hashpass-remaining-requests-per-day'] = String(Math.max(0, limits.requests_per_day - totals.requests_day - 1));
    }
    if (limits?.tokens_per_day !== null && limits?.tokens_per_day !== undefined) {
      headers['x-hashpass-limit-tokens-per-day'] = String(limits.tokens_per_day);
      headers['x-hashpass-remaining-tokens-per-day'] = String(Math.max(0, asCount(limits.tokens_per_day) - tokensDay - input.reservedTokens));
    }
    if (limits?.tokens_per_month !== null && limits?.tokens_per_month !== undefined) {
      headers['x-hashpass-limit-tokens-per-month'] = String(limits.tokens_per_month);
      headers['x-hashpass-remaining-tokens-per-month'] = String(Math.max(0, asCount(limits.tokens_per_month) - tokensMonth - input.reservedTokens));
    }
    return { ok: true, reservation: { requestId, headers } };
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

function parseUsageCount(value: unknown): number | null {
  return Number.isSafeInteger(value) && (value as number) >= 0 ? value as number : null;
}

export async function finishInferenceApiRequest(
  pool: Pool,
  requestId: string,
  usage: InferenceApiRequestUsage | null,
  succeeded: boolean,
): Promise<void> {
  const promptTokens = parseUsageCount(usage?.prompt_tokens);
  const completionTokens = parseUsageCount(usage?.completion_tokens);
  const reportedTotal = parseUsageCount(usage?.total_tokens);
  const totalTokens = succeeded
    ? reportedTotal ?? (promptTokens !== null && completionTokens !== null ? promptTokens + completionTokens : null)
    : 0;

  await pool.query(
    `UPDATE inference_relay.inference_api_request_usage
        SET request_status = $2,
            completed_at = now(),
            prompt_tokens = $3,
            completion_tokens = $4,
            total_tokens = CASE WHEN $2 = 'failed' THEN 0
                                WHEN $5::bigint IS NULL THEN reserved_tokens
                                ELSE $5::bigint END
      WHERE request_id = $1 AND request_status IN ('in_flight', 'unknown')`,
    [requestId, succeeded ? 'completed' : 'failed', promptTokens, completionTokens, totalTokens],
  );
}
