import { NextResponse } from 'next/server';
import { inferenceDb } from '@/lib/server/database';
import { readBoundedJson, requireAdminRequest } from '@/lib/server/admin-http';
import type { ModelLimitsInput, NullableDatabaseNumber } from '../types/AdminRoutes.types';

export const runtime = 'nodejs';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function asNumber(value: NullableDatabaseNumber): number | null {
  return value === null ? null : Number(value);
}

function integerOrNull(value: unknown, maximum: number): { valid: boolean; value: number | null } {
  if (value === null) return { valid: true, value: null };
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 1 || value > maximum) {
    return { valid: false, value: null };
  }
  return { valid: true, value };
}

function priceOrNull(value: unknown): { valid: boolean; value: number | null } {
  if (value === null) return { valid: true, value: null };
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 999999.999999) {
    return { valid: false, value: null };
  }
  return { valid: true, value: Number(value.toFixed(6)) };
}

export async function GET(request: Request) {
  const access = await requireAdminRequest(request);
  if ('response' in access) return access.response;
  const query = new URL(request.url).searchParams;
  const profileId = query.get('profileId');
  const projectId = query.get('projectId') || null;
  if (!profileId || !uuidPattern.test(profileId) || (projectId && !uuidPattern.test(projectId))) {
    return NextResponse.json({ error: 'A valid model profile and optional project are required' }, { status: 400 });
  }

  try {
    const result = await inferenceDb().query<{
      profile_id: string;
      public_alias: string;
      display_name: string;
      profile_status: string;
      max_context_tokens: number;
      max_output_tokens: number;
      global_profile_id: string | null;
      global_requests_per_minute: number | null;
      global_concurrent_requests: number | null;
      global_requests_per_day: number | null;
      global_tokens_per_day: NullableDatabaseNumber;
      global_tokens_per_month: NullableDatabaseNumber;
      global_input_usd_per_million: NullableDatabaseNumber;
      global_output_usd_per_million: NullableDatabaseNumber;
      project_status: string | null;
      project_policy_id: string | null;
      project_max_context_tokens: number | null;
      project_max_output_tokens: number | null;
      project_requests_per_minute: number | null;
      project_concurrent_requests: number | null;
      project_requests_per_day: number | null;
      project_tokens_per_day: NullableDatabaseNumber;
      project_tokens_per_month: NullableDatabaseNumber;
      project_input_usd_per_million: NullableDatabaseNumber;
      project_output_usd_per_million: NullableDatabaseNumber;
    }>(
      `SELECT m.profile_id, m.public_alias, m.display_name, m.status AS profile_status,
              m.max_context_tokens, m.max_output_tokens,
              defaults.profile_id AS global_profile_id,
              defaults.requests_per_minute AS global_requests_per_minute,
              defaults.concurrent_requests AS global_concurrent_requests,
              defaults.requests_per_day AS global_requests_per_day,
              defaults.tokens_per_day AS global_tokens_per_day,
              defaults.tokens_per_month AS global_tokens_per_month,
              defaults.input_usd_per_million AS global_input_usd_per_million,
              defaults.output_usd_per_million AS global_output_usd_per_million,
              project.status AS project_status,
              project_limits.project_id AS project_policy_id,
              project_limits.max_context_tokens AS project_max_context_tokens,
              project_limits.max_output_tokens AS project_max_output_tokens,
              project_limits.requests_per_minute AS project_requests_per_minute,
              project_limits.concurrent_requests AS project_concurrent_requests,
              project_limits.requests_per_day AS project_requests_per_day,
              project_limits.tokens_per_day AS project_tokens_per_day,
              project_limits.tokens_per_month AS project_tokens_per_month,
              project_limits.input_usd_per_million AS project_input_usd_per_million,
              project_limits.output_usd_per_million AS project_output_usd_per_million
       FROM inference_relay.model_profiles m
       LEFT JOIN inference_relay.model_profile_api_limits defaults ON defaults.profile_id = m.profile_id
       LEFT JOIN inference_relay.projects project ON project.project_id = $2::uuid
       LEFT JOIN inference_relay.project_model_api_limits project_limits
         ON project_limits.project_id = project.project_id AND project_limits.profile_id = m.profile_id
       WHERE m.profile_id = $1
       LIMIT 1`,
      [profileId, projectId],
    );
    const row = result.rows[0];
    if (!row) return NextResponse.json({ error: 'Model profile was not found' }, { status: 404 });
    if (projectId && row.project_status !== 'active') {
      return NextResponse.json({ error: 'An active project is required to edit project model limits' }, { status: 404 });
    }
    return NextResponse.json({
      profile: {
        id: row.profile_id,
        alias: row.public_alias,
        displayName: row.display_name,
        status: row.profile_status,
        maxContextTokens: row.max_context_tokens,
        maxOutputTokens: row.max_output_tokens,
      },
      global: row.global_profile_id ? {
        requestsPerMinute: row.global_requests_per_minute,
        concurrentRequests: row.global_concurrent_requests,
        requestsPerDay: row.global_requests_per_day,
        tokensPerDay: asNumber(row.global_tokens_per_day),
        tokensPerMonth: asNumber(row.global_tokens_per_month),
        inputUsdPerMillion: asNumber(row.global_input_usd_per_million),
        outputUsdPerMillion: asNumber(row.global_output_usd_per_million),
      } : null,
      projectOverride: row.project_policy_id ? {
        maxContextTokens: row.project_max_context_tokens,
        maxOutputTokens: row.project_max_output_tokens,
        requestsPerMinute: row.project_requests_per_minute,
        concurrentRequests: row.project_concurrent_requests,
        requestsPerDay: row.project_requests_per_day,
        tokensPerDay: asNumber(row.project_tokens_per_day),
        tokensPerMonth: asNumber(row.project_tokens_per_month),
        inputUsdPerMillion: asNumber(row.project_input_usd_per_million),
        outputUsdPerMillion: asNumber(row.project_output_usd_per_million),
      } : null,
    }, { headers: { 'cache-control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Model limits could not be loaded' }, { status: 503, headers: { 'cache-control': 'no-store' } });
  }
}

export async function PUT(request: Request) {
  const access = await requireAdminRequest(request, true);
  if ('response' in access) return access.response;
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return NextResponse.json({ error: 'JSON content type is required' }, { status: 415 });
  }
  let input: ModelLimitsInput;
  try {
    input = await readBoundedJson(request) as ModelLimitsInput;
  } catch {
    return NextResponse.json({ error: 'A valid, bounded JSON object is required' }, { status: 400 });
  }
  const profileId = typeof input.profileId === 'string' ? input.profileId : '';
  const projectId = typeof input.projectId === 'string' ? input.projectId : null;
  if (!uuidPattern.test(profileId) || (input.scope !== 'global' && input.scope !== 'project')) {
    return NextResponse.json({ error: 'Choose a valid model and limits scope' }, { status: 400 });
  }
  if (input.scope === 'project' && (!projectId || !uuidPattern.test(projectId))) {
    return NextResponse.json({ error: 'Choose an active project for its model override' }, { status: 400 });
  }

  const maxContext = integerOrNull(input.maxContextTokens, 1_000_000);
  const maxOutput = integerOrNull(input.maxOutputTokens, 1_000_000);
  const rpm = integerOrNull(input.requestsPerMinute, 100_000);
  const concurrency = integerOrNull(input.concurrentRequests, 10_000);
  const requestsDay = integerOrNull(input.requestsPerDay, 100_000_000);
  const tokensDay = integerOrNull(input.tokensPerDay, 100_000_000_000);
  const tokensMonth = integerOrNull(input.tokensPerMonth, 1_000_000_000_000);
  const inputPrice = priceOrNull(input.inputUsdPerMillion);
  const outputPrice = priceOrNull(input.outputUsdPerMillion);
  if (![maxContext, maxOutput, rpm, concurrency, requestsDay, tokensDay, tokensMonth, inputPrice, outputPrice].every((field) => field.valid)) {
    return NextResponse.json({ error: 'Limits must be positive whole numbers within the supported ranges; prices must be non-negative USD values' }, { status: 400 });
  }

  const client = await inferenceDb().connect();
  try {
    await client.query('BEGIN');
    if (input.scope === 'project') {
      const project = await client.query<{ status: string }>(
        `SELECT status FROM inference_relay.projects WHERE project_id = $1 FOR UPDATE`,
        [projectId],
      );
      if (project.rows[0]?.status !== 'active') {
        await client.query('ROLLBACK');
        return NextResponse.json({ error: 'Only an active project can have model limits' }, { status: 404 });
      }
    }
    const profile = await client.query<{ max_context_tokens: number; max_output_tokens: number; status: string }>(
      `SELECT max_context_tokens, max_output_tokens, status
       FROM inference_relay.model_profiles WHERE profile_id = $1 FOR UPDATE`,
      [profileId],
    );
    const currentProfile = profile.rows[0];
    if (!currentProfile || currentProfile.status !== 'active') {
      await client.query('ROLLBACK');
      return NextResponse.json({ error: 'Only an active model profile can have editable limits' }, { status: 404 });
    }

    if (input.scope === 'global') {
      if (maxContext.value === null || maxOutput.value === null || maxOutput.value >= maxContext.value) {
        await client.query('ROLLBACK');
        return NextResponse.json({ error: 'Global context and output limits are required, and output must be below context' }, { status: 400 });
      }
      const incompatibleOverrides = await client.query(
        `SELECT project_id FROM inference_relay.project_model_api_limits
         WHERE profile_id = $1
           AND COALESCE(max_context_tokens, $2) <= COALESCE(max_output_tokens, $3)
         LIMIT 1`,
        [profileId, maxContext.value, maxOutput.value],
      );
      if (incompatibleOverrides.rowCount) {
        await client.query('ROLLBACK');
        return NextResponse.json({ error: 'At least one project override would have an output limit greater than its context window. Update that project override first.' }, { status: 409 });
      }
      await client.query(
        `UPDATE inference_relay.model_profiles
         SET max_context_tokens = $2, max_output_tokens = $3, updated_at = now()
         WHERE profile_id = $1`,
        [profileId, maxContext.value, maxOutput.value],
      );
      const hasGlobalQuota = [rpm.value, concurrency.value, requestsDay.value, tokensDay.value, tokensMonth.value, inputPrice.value, outputPrice.value]
        .some((value) => value !== null);
      if (hasGlobalQuota) {
        await client.query(
          `INSERT INTO inference_relay.model_profile_api_limits (
             profile_id, requests_per_minute, concurrent_requests, requests_per_day,
             tokens_per_day, tokens_per_month, input_usd_per_million, output_usd_per_million, updated_at
           ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, now())
           ON CONFLICT (profile_id) DO UPDATE SET
             requests_per_minute = EXCLUDED.requests_per_minute,
             concurrent_requests = EXCLUDED.concurrent_requests,
             requests_per_day = EXCLUDED.requests_per_day,
             tokens_per_day = EXCLUDED.tokens_per_day,
             tokens_per_month = EXCLUDED.tokens_per_month,
             input_usd_per_million = EXCLUDED.input_usd_per_million,
             output_usd_per_million = EXCLUDED.output_usd_per_million,
             updated_at = now()`,
          [profileId, rpm.value, concurrency.value, requestsDay.value, tokensDay.value, tokensMonth.value, inputPrice.value, outputPrice.value],
        );
      } else {
        await client.query('DELETE FROM inference_relay.model_profile_api_limits WHERE profile_id = $1', [profileId]);
      }
      const audit = await client.query(
        `INSERT INTO inference_relay.audit_events (actor_user_id, action, target_type, target_id, safe_metadata)
         SELECT u.user_id, 'model_profile.limits.updated', 'model_profile', $1,
                jsonb_build_object('max_context_tokens', $2::integer, 'max_output_tokens', $3::integer,
                                   'requests_per_minute', $4::integer, 'concurrent_requests', $5::integer,
                                   'requests_per_day', $6::integer, 'tokens_per_day', $7::bigint,
                                   'tokens_per_month', $8::bigint, 'input_usd_per_million', $9::numeric,
                                   'output_usd_per_million', $10::numeric)
         FROM inference_relay.users u WHERE u.hashpass_user_id = $11 AND u.status = 'active'`,
        [profileId, maxContext.value, maxOutput.value, rpm.value, concurrency.value, requestsDay.value, tokensDay.value, tokensMonth.value, inputPrice.value, outputPrice.value, access.session.userId],
      );
      if (audit.rowCount !== 1) throw new Error('Active admin record was not found');
      await client.query('COMMIT');
      return NextResponse.json({ status: 'saved', scope: 'global' });
    }

    const effectiveContext = maxContext.value ?? currentProfile.max_context_tokens;
    const effectiveOutput = maxOutput.value ?? currentProfile.max_output_tokens;
    if (effectiveOutput >= effectiveContext) {
      await client.query('ROLLBACK');
      return NextResponse.json({ error: 'The effective output limit must be below the effective context limit' }, { status: 400 });
    }
    const values = [maxContext.value, maxOutput.value, rpm.value, concurrency.value, requestsDay.value, tokensDay.value, tokensMonth.value, inputPrice.value, outputPrice.value];
    if (values.every((value) => value === null)) {
      await client.query(
        'DELETE FROM inference_relay.project_model_api_limits WHERE project_id = $1 AND profile_id = $2',
        [projectId, profileId],
      );
      const audit = await client.query(
        `INSERT INTO inference_relay.audit_events (actor_user_id, action, target_type, target_id, safe_metadata)
         SELECT u.user_id, 'project_model_limits.reset', 'project', $1,
                jsonb_build_object('profile_id', $2::text)
         FROM inference_relay.users u WHERE u.hashpass_user_id = $3 AND u.status = 'active'`,
        [projectId, profileId, access.session.userId],
      );
      if (audit.rowCount !== 1) throw new Error('Active admin record was not found');
      await client.query('COMMIT');
      return NextResponse.json({ status: 'reset', scope: 'project' });
    }
    await client.query(
      `INSERT INTO inference_relay.project_model_api_limits (
         project_id, profile_id, max_context_tokens, max_output_tokens,
         requests_per_minute, concurrent_requests, requests_per_day,
         tokens_per_day, tokens_per_month, input_usd_per_million, output_usd_per_million
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       ON CONFLICT (project_id, profile_id) DO UPDATE SET
         max_context_tokens = EXCLUDED.max_context_tokens,
         max_output_tokens = EXCLUDED.max_output_tokens,
         requests_per_minute = EXCLUDED.requests_per_minute,
         concurrent_requests = EXCLUDED.concurrent_requests,
         requests_per_day = EXCLUDED.requests_per_day,
         tokens_per_day = EXCLUDED.tokens_per_day,
         tokens_per_month = EXCLUDED.tokens_per_month,
         input_usd_per_million = EXCLUDED.input_usd_per_million,
         output_usd_per_million = EXCLUDED.output_usd_per_million,
         updated_at = now()`,
      [projectId, profileId, ...values],
    );
    const audit = await client.query(
      `INSERT INTO inference_relay.audit_events (actor_user_id, action, target_type, target_id, safe_metadata)
       SELECT u.user_id, 'project_model_limits.updated', 'project', $1,
              jsonb_build_object('profile_id', $2::text, 'max_context_tokens', $3::integer,
                                 'max_output_tokens', $4::integer, 'requests_per_minute', $5::integer,
                                 'concurrent_requests', $6::integer, 'requests_per_day', $7::integer,
                                 'tokens_per_day', $8::bigint, 'tokens_per_month', $9::bigint,
                                 'input_usd_per_million', $10::numeric, 'output_usd_per_million', $11::numeric)
       FROM inference_relay.users u WHERE u.hashpass_user_id = $12 AND u.status = 'active'`,
      [projectId, profileId, ...values, access.session.userId],
    );
    if (audit.rowCount !== 1) throw new Error('Active admin record was not found');
    await client.query('COMMIT');
    return NextResponse.json({ status: 'saved', scope: 'project' });
  } catch {
    await client.query('ROLLBACK').catch(() => undefined);
    return NextResponse.json({ error: 'Model limits could not be saved' }, { status: 503 });
  } finally {
    client.release();
  }
}
