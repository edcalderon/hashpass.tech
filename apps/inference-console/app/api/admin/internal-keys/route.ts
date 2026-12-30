import { NextResponse } from 'next/server';
import type { PoolClient } from 'pg';
import { inferenceApiKeyFingerprint, parseInferenceBearer, providerScopedModel } from '@/lib/server/inference-api-utils';
import { partnerAccountProvisioningEnabled, sessionEncryptionKey } from '@/lib/server/config';
import { inferenceDb } from '@/lib/server/database';
import { readBoundedJson } from '@/lib/server/admin-http';
import { requireProjectKeyRequest } from '@/lib/server/project-key-http';
import { isBifrostModelAvailable } from '@/lib/server/bifrost-model-availability';
import {
  bifrostAdminFailureCode,
  createBifrostVirtualKey,
  deleteBifrostVirtualKey,
  getBifrostAdminSnapshot,
  listBifrostProviderKeys,
} from '@/lib/server/bifrost-admin';
import type { BifrostVirtualKeyProviderConfigInput } from '@/lib/server/types/BifrostAdmin.types';
import type { InternalKeyInput } from '../types/AdminRoutes.types';

export const runtime = 'nodejs';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function text(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const result = value.trim();
  return result.length > 0 && result.length <= max && !/[\r\n\u0000]/.test(result) ? result : null;
}

function positiveLimit(value: unknown, max: number): number | null {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= max ? value : null;
}

function failureResponse(error: unknown): NextResponse {
  const code = bifrostAdminFailureCode(error);
  if (code === 'invalid_request') return NextResponse.json({ error: 'Bifrost rejected this internal key configuration' }, { status: 400 });
  if (code === 'conflict') return NextResponse.json({ error: 'Bifrost already has a key with that generated ID; retry the operation' }, { status: 409 });
  if (code === 'not_found') return NextResponse.json({ error: 'A required Bifrost provider or key was not found' }, { status: 404 });
  return NextResponse.json({ error: 'Bifrost is unavailable; the internal key was not saved' }, { status: 503 });
}

export async function GET(request: Request) {
  const guarded = await requireProjectKeyRequest(request);
  if ('response' in guarded) return guarded.response;
  const requestedProjectId = new URL(request.url).searchParams.get('projectId');
  if (guarded.access.kind !== 'admin' && requestedProjectId && requestedProjectId !== guarded.access.projectId) {
    return NextResponse.json({ error: 'Project accounts can only view their own project keys' }, { status: 403 });
  }
  const projectId = guarded.access.kind === 'admin' ? requestedProjectId : guarded.access.projectId;
  if (projectId && !uuidPattern.test(projectId)) return NextResponse.json({ error: 'A valid project is required' }, { status: 400 });
  const db = inferenceDb();
  const [result, models] = await Promise.all([db.query<{
    binding_id: string; project_id: string; project_slug: string; display_name: string;
    allowed_model_aliases: string[]; status: string; created_at: Date; revoked_at: Date | null;
  }>(
    `SELECT k.binding_id, k.project_id, p.slug AS project_slug, k.display_name,
            k.allowed_model_aliases, k.status, k.created_at, k.revoked_at
     FROM inference_relay.internal_virtual_keys k
     JOIN inference_relay.projects p ON p.project_id = k.project_id
     WHERE ($1::uuid IS NULL OR k.project_id = $1)
     ORDER BY k.created_at DESC LIMIT 100`,
    [projectId],
  ), db.query<{
    project_id: string;
    profile_id: string;
    alias: string;
    display_name: string;
    provider: string;
    provider_model_id: string;
    max_context_tokens: number;
    max_output_tokens: number;
    requests_per_minute: number | null;
    concurrent_requests: number | null;
    requests_per_day: number | null;
    tokens_per_day: string | number | null;
    tokens_per_month: string | number | null;
    input_usd_per_million: string | number | null;
    output_usd_per_million: string | number | null;
  }>(
    `SELECT g.project_id, m.profile_id, m.public_alias AS alias, m.display_name,
            c.provider_code AS provider, m.provider_model_id,
            COALESCE(l.max_context_tokens, m.max_context_tokens) AS max_context_tokens,
            COALESCE(l.max_output_tokens, m.max_output_tokens) AS max_output_tokens,
            COALESCE(l.requests_per_minute, defaults.requests_per_minute) AS requests_per_minute,
            COALESCE(l.concurrent_requests, defaults.concurrent_requests) AS concurrent_requests,
            COALESCE(l.requests_per_day, defaults.requests_per_day) AS requests_per_day,
            COALESCE(l.tokens_per_day, defaults.tokens_per_day) AS tokens_per_day,
            COALESCE(l.tokens_per_month, defaults.tokens_per_month) AS tokens_per_month,
            COALESCE(l.input_usd_per_million, defaults.input_usd_per_million) AS input_usd_per_million,
            COALESCE(l.output_usd_per_million, defaults.output_usd_per_million) AS output_usd_per_million
     FROM inference_relay.project_model_grants g
     JOIN inference_relay.projects p ON p.project_id = g.project_id AND p.status = 'active'
     JOIN inference_relay.model_profiles m ON m.profile_id = g.profile_id AND m.status = 'active'
     JOIN inference_relay.provider_connections c ON c.connection_id = m.connection_id
       AND c.status = 'active' AND c.terms_review_status = 'approved'
     LEFT JOIN inference_relay.project_model_api_limits l
       ON l.project_id = g.project_id AND l.profile_id = m.profile_id
     LEFT JOIN inference_relay.model_profile_api_limits defaults ON defaults.profile_id = m.profile_id
     WHERE g.status = 'active' AND ($1::uuid IS NULL OR g.project_id = $1)
     ORDER BY p.slug, m.public_alias`,
    [projectId],
  )]);
  return NextResponse.json({ keys: result.rows.map((row) => ({
    id: row.binding_id,
    projectId: row.project_id,
    projectSlug: row.project_slug,
    name: row.display_name,
    models: row.allowed_model_aliases,
    status: row.status,
    createdAt: row.created_at.toISOString(),
    revokedAt: row.revoked_at?.toISOString() ?? null,
  })), models: models.rows.map((row) => ({
    projectId: row.project_id,
    profileId: row.profile_id,
    alias: row.alias,
    displayName: row.display_name,
    provider: row.provider,
    providerModelId: row.provider_model_id,
    maxContextTokens: row.max_context_tokens,
    maxOutputTokens: row.max_output_tokens,
    limits: [row.requests_per_minute, row.concurrent_requests, row.requests_per_day, row.tokens_per_day, row.tokens_per_month].every((value) => value === null) ? null : {
      requestsPerMinute: row.requests_per_minute,
      concurrentRequests: row.concurrent_requests,
      requestsPerDay: row.requests_per_day,
      tokensPerDay: row.tokens_per_day === null ? null : Number(row.tokens_per_day),
      tokensPerMonth: row.tokens_per_month === null ? null : Number(row.tokens_per_month),
    },
    pricing: row.input_usd_per_million === null || row.output_usd_per_million === null ? null : {
      inputUsdPerMillion: Number(row.input_usd_per_million),
      outputUsdPerMillion: Number(row.output_usd_per_million),
      currency: 'USD' as const,
      source: 'upstream_reference' as const,
    },
  })) }, { headers: { 'cache-control': 'no-store' } });
}

export async function POST(request: Request) {
  const guarded = await requireProjectKeyRequest(request, true);
  if ('response' in guarded) return guarded.response;
  const access = guarded.access;
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return NextResponse.json({ error: 'JSON content type is required' }, { status: 415 });
  }

  let input: InternalKeyInput;
  try {
    input = await readBoundedJson(request) as InternalKeyInput;
  } catch {
    return NextResponse.json({ error: 'A valid, bounded JSON object is required' }, { status: 400 });
  }

  const requestedProjectId = text(input.projectId, 80);
  if (access.kind !== 'admin' && requestedProjectId && requestedProjectId !== access.projectId) {
    return NextResponse.json({ error: 'Project accounts can only create keys for their own project' }, { status: 403 });
  }
  const projectId = access.kind === 'admin' ? requestedProjectId : access.projectId;
  const name = text(input.name, 100);
  const requestsPerMinute = positiveLimit(input.requestsPerMinute, access.kind === 'admin' ? 100_000 : 60);
  const tokensPerMinute = positiveLimit(input.tokensPerMinute, access.kind === 'admin' ? 100_000_000 : 100_000);
  if (!projectId || !uuidPattern.test(projectId) || !name || !requestsPerMinute || !tokensPerMinute) {
    return NextResponse.json({ error: 'Choose an active project, a key name, and positive request and token limits' }, { status: 400 });
  }
  if (!Array.isArray(input.profileIds) || input.profileIds.length < 1 || input.profileIds.length > 50) {
    return NextResponse.json({ error: 'Choose between 1 and 50 active model profiles' }, { status: 400 });
  }
  const profileIds = [...new Set(input.profileIds)];
  if (profileIds.length !== input.profileIds.length || profileIds.some((id) => typeof id !== 'string' || !uuidPattern.test(id))) {
    return NextResponse.json({ error: 'Model profile IDs must be unique valid identifiers' }, { status: 400 });
  }

  const db = inferenceDb();
  const selected = await db.query<{
    project_kind: string;
    project_slug: string;
    profile_id: string;
    public_alias: string;
    provider_code: string;
    provider_model_id: string;
    bifrost_provider_key_id: string;
  }>(
    `SELECT p.project_kind, p.slug AS project_slug, m.profile_id, m.public_alias, c.provider_code,
            m.provider_model_id, c.bifrost_provider_key_id
     FROM inference_relay.projects p
     JOIN inference_relay.project_model_grants g ON g.project_id = p.project_id AND g.status = 'active'
     JOIN inference_relay.model_profiles m ON m.profile_id = g.profile_id AND m.status = 'active'
     JOIN inference_relay.provider_connections c ON c.connection_id = m.connection_id
       AND c.status = 'active' AND c.terms_review_status = 'approved'
     WHERE p.project_id = $1 AND p.status = 'active' AND m.profile_id = ANY($2::uuid[])
       AND (p.project_kind = 'first_party' OR (p.project_kind = 'partner'
         AND p.partner_approval_reference IS NOT NULL AND length(btrim(p.partner_approval_reference)) > 0))
     ORDER BY m.public_alias`,
    [projectId, profileIds],
  );
  if (selected.rowCount !== profileIds.length) {
    return NextResponse.json({ error: 'Every selected profile must be active, granted to this project, and connected to an approved provider key' }, { status: 400 });
  }
  if (
    selected.rows[0]?.project_kind === 'partner' &&
    !partnerAccountProvisioningEnabled(selected.rows[0]?.project_slug)
  ) {
    return NextResponse.json({ error: 'Partner API-key issuance is disabled until the security gates are cleared' }, { status: 503 });
  }

  const gateway = await getBifrostAdminSnapshot().catch(() => null);
  if (!gateway || gateway.status.status !== 'available' || gateway.status.data?.healthy !== true || gateway.providers.status !== 'available' || gateway.models.status !== 'available') {
    return NextResponse.json({ error: 'Bifrost provider and model inventory must be available before creating an internal key' }, { status: 503 });
  }

  const providerConfigsByProvider = new Map<string, { allowedModels: Set<string>; keyIds: Set<string> }>();
  for (const row of selected.rows) {
    if (!isBifrostModelAvailable(gateway, row.provider_code, row.provider_model_id)) {
      return NextResponse.json({
        error: `Model profile ${row.public_alias} points to ${row.provider_model_id}, which Bifrost no longer lists for ${row.provider_code}. A global admin must remap the profile to a live Bifrost model before creating this key.`,
      }, { status: 409 });
    }
    const current = providerConfigsByProvider.get(row.provider_code) ?? { allowedModels: new Set<string>(), keyIds: new Set<string>() };
    current.allowedModels.add(providerScopedModel(row.provider_code, row.provider_model_id));
    current.keyIds.add(row.bifrost_provider_key_id);
    providerConfigsByProvider.set(row.provider_code, current);
  }

  const providerConfigs: BifrostVirtualKeyProviderConfigInput[] = [];
  try {
    for (const [provider, config] of providerConfigsByProvider) {
      const providerKeys = await listBifrostProviderKeys(provider);
      const enabledIds = new Set(providerKeys.filter((key) => key.enabled).map((key) => key.id));
      if ([...config.keyIds].some((id) => !enabledIds.has(id))) {
        return NextResponse.json({ error: `Bifrost no longer lists an enabled key for provider ${provider}` }, { status: 409 });
      }
      providerConfigs.push({
        provider,
        allowed_models: [...config.allowedModels],
        key_ids: [...config.keyIds],
      });
    }
  } catch (error) {
    return failureResponse(error);
  }

  const projectSlug = selected.rows[0]?.project_slug;
  if (!projectSlug) return NextResponse.json({ error: 'Internal project scope was not found' }, { status: 404 });

  let created: Awaited<ReturnType<typeof createBifrostVirtualKey>>;
  try {
    created = await createBifrostVirtualKey({
      name: `hashpass-${projectSlug}-${name}`,
      description: `HASHPASS project API scope ${projectSlug}; first-party or approved partner use only.`,
      is_active: true,
      allow_all_providers: false,
      provider_configs: providerConfigs,
      rate_limit: {
        request_max_limit: requestsPerMinute,
        request_reset_duration: '1m',
        token_max_limit: tokensPerMinute,
        token_reset_duration: '1m',
      },
      disable_content_logging: true,
    });
  } catch (error) {
    return failureResponse(error);
  }
  if (!parseInferenceBearer(`Bearer ${created.value}`)) {
    await deleteBifrostVirtualKey(created.id).catch(() => undefined);
    return NextResponse.json({ error: 'Bifrost returned a key format that cannot be used with the HASHPASS API' }, { status: 502 });
  }

  let bindingId: string | null = null;
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const currentGrants = await client.query<{
      profile_id: string;
      provider_code: string;
      provider_model_id: string;
      bifrost_provider_key_id: string;
    }>(
      `SELECT g.profile_id, c.provider_code, m.provider_model_id, c.bifrost_provider_key_id
       FROM inference_relay.projects p
       JOIN inference_relay.project_model_grants g ON g.project_id = p.project_id AND g.status = 'active'
       JOIN inference_relay.model_profiles m ON m.profile_id = g.profile_id AND m.status = 'active'
       JOIN inference_relay.provider_connections c ON c.connection_id = m.connection_id
         AND c.status = 'active' AND c.terms_review_status = 'approved'
       WHERE p.project_id = $1 AND p.status = 'active' AND g.profile_id = ANY($2::uuid[])
       FOR UPDATE OF p, g, m`,
      [projectId, profileIds],
    );
    const expectedByProfile = new Map(selected.rows.map((row) => [row.profile_id, row]));
    const mappingChanged = currentGrants.rows.some((row) => {
      const expected = expectedByProfile.get(row.profile_id);
      return !expected
        || row.provider_code !== expected.provider_code
        || row.provider_model_id !== expected.provider_model_id
        || row.bifrost_provider_key_id !== expected.bifrost_provider_key_id;
    });
    if (currentGrants.rowCount !== profileIds.length || mappingChanged) {
      await client.query('ROLLBACK');
      await deleteBifrostVirtualKey(created.id).catch(() => undefined);
      return NextResponse.json({ error: 'Project grants or model mappings changed while the key was being created; the Bifrost key was removed. Refresh and retry.' }, { status: 409 });
    }
    const inserted = await client.query<{ binding_id: string }>(
      `INSERT INTO inference_relay.internal_virtual_keys
        (project_id, display_name, bifrost_virtual_key_id, allowed_model_aliases, status,
         created_by_user_id, created_by_project_account_id, api_key_fingerprint)
       SELECT p.project_id, $2, $3, $4, 'active', u.user_id,
              CASE WHEN $7 <> 'admin' THEN $6::uuid ELSE NULL END, $5
       FROM inference_relay.projects p
       LEFT JOIN inference_relay.users u
         ON $7 = 'admin' AND u.hashpass_user_id = $8 AND u.status = 'active'
       WHERE p.project_id = $1 AND p.status = 'active'
         AND (($7 = 'admin' AND u.user_id IS NOT NULL)
           OR ($7 <> 'admin' AND EXISTS (
             SELECT 1 FROM inference_relay.project_accounts a
             WHERE a.account_id = $6 AND a.project_id = p.project_id AND a.status = 'active'
           )))
       RETURNING binding_id`,
      [
        projectId,
        name,
        created.id,
        selected.rows.map((row) => row.public_alias),
        inferenceApiKeyFingerprint(created.value, sessionEncryptionKey()),
        access.kind === 'admin' ? null : access.accountId,
        access.kind,
        access.kind === 'admin' ? access.userId : null,
      ],
    );
    if (inserted.rowCount !== 1) throw new Error('Internal project or admin record was not found');
    bindingId = inserted.rows[0]!.binding_id;
    const audit = await client.query(
      `INSERT INTO inference_relay.audit_events
         (actor_user_id, actor_project_account_id, action, target_type, target_id, safe_metadata)
       VALUES (
              (SELECT u.user_id FROM inference_relay.users u WHERE u.hashpass_user_id = $6 AND u.status = 'active' LIMIT 1),
              $7::uuid, 'internal_virtual_key.created', 'internal_virtual_key', $1,
              jsonb_build_object(
                'project_slug', $2::text,
                'model_aliases', $3::text[],
                'requests_per_minute', $4::integer,
                'tokens_per_minute', $5::integer
              ))`,
      [
        bindingId,
        projectSlug,
        selected.rows.map((row) => row.public_alias),
        requestsPerMinute,
        tokensPerMinute,
        access.kind === 'admin' ? access.userId : null,
        access.kind === 'admin' ? null : access.accountId,
      ],
    );
    if (audit.rowCount !== 1) throw new Error('Admin audit record could not be written');
    await client.query('COMMIT');
  } catch {
    await client.query('ROLLBACK').catch(() => undefined);
    await deleteBifrostVirtualKey(created.id).catch(() => undefined);
    return NextResponse.json({ error: 'Bifrost created the key, but HASHPASS could not save its audit record; the Bifrost key was removed' }, { status: 503 });
  } finally {
    client.release();
  }

  return NextResponse.json({
    id: bindingId,
    keyId: created.id,
    name,
    apiKey: created.value,
  }, { status: 201, headers: { 'cache-control': 'no-store' } });
}

export async function DELETE(request: Request) {
  const guarded = await requireProjectKeyRequest(request, true);
  if ('response' in guarded) return guarded.response;
  const access = guarded.access;
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return NextResponse.json({ error: 'JSON content type is required' }, { status: 415 });
  }
  let input: { id?: unknown };
  try {
    input = await readBoundedJson(request) as { id?: unknown };
  } catch {
    return NextResponse.json({ error: 'A valid, bounded JSON object is required' }, { status: 400 });
  }
  if (typeof input.id !== 'string' || !uuidPattern.test(input.id)) {
    return NextResponse.json({ error: 'A valid internal key binding is required' }, { status: 400 });
  }

  const db = inferenceDb();
  let bifrostKeyId: string;
  let disableClient: PoolClient;
  try {
    disableClient = await db.connect();
  } catch {
    return NextResponse.json({ error: 'The key could not be disabled in HASHPASS' }, { status: 503 });
  }
  try {
    await disableClient.query('BEGIN');
    const locked = await disableClient.query<{ bifrost_virtual_key_id: string; status: string }>(
      `SELECT bifrost_virtual_key_id, status FROM inference_relay.internal_virtual_keys
       WHERE binding_id = $1 AND ($2::uuid IS NULL OR project_id = $2)
       FOR UPDATE`,
      [input.id, access.projectId],
    );
    const key = locked.rows[0];
    if (!key) {
      await disableClient.query('ROLLBACK');
      return NextResponse.json({ error: 'Internal key was not found' }, { status: 404 });
    }
    if (key.status === 'revoked') {
      await disableClient.query('COMMIT');
      return NextResponse.json({ status: 'revoked' }, { headers: { 'cache-control': 'no-store' } });
    }
    if (key.status !== 'active' && key.status !== 'disabled') {
      await disableClient.query('ROLLBACK');
      return NextResponse.json({ error: 'Internal key cannot be revoked from its current state' }, { status: 409 });
    }
    bifrostKeyId = key.bifrost_virtual_key_id;
    if (key.status === 'active') {
      const disabled = await disableClient.query(
        `UPDATE inference_relay.internal_virtual_keys SET status = 'disabled'
         WHERE binding_id = $1 AND status = 'active'`,
        [input.id],
      );
      if (disabled.rowCount !== 1) throw new Error('Internal key could not be disabled');
      const audit = await disableClient.query(
        `INSERT INTO inference_relay.audit_events
           (actor_user_id, actor_project_account_id, action, target_type, target_id)
         VALUES (
           (SELECT u.user_id FROM inference_relay.users u WHERE u.hashpass_user_id = $2 AND u.status = 'active' LIMIT 1),
           $3::uuid, 'internal_virtual_key.revocation_requested', 'internal_virtual_key', $1)`,
        [input.id, access.kind === 'admin' ? access.userId : null, access.kind === 'admin' ? null : access.accountId],
      );
      if (audit.rowCount !== 1) throw new Error('Key revocation request audit could not be written');
    }
    await disableClient.query('COMMIT');
  } catch {
    await disableClient.query('ROLLBACK').catch(() => undefined);
    return NextResponse.json({ error: 'The key could not be disabled in HASHPASS' }, { status: 503 });
  } finally {
    disableClient.release();
  }

  try {
    await deleteBifrostVirtualKey(bifrostKeyId);
  } catch {
    return NextResponse.json(
      { status: 'disabled', cleanup: 'pending', error: 'The key is disabled in HASHPASS; retry revocation to finish Bifrost cleanup' },
      { status: 503, headers: { 'cache-control': 'no-store' } },
    );
  }

  let finalizeClient: PoolClient;
  try {
    finalizeClient = await db.connect();
  } catch {
    return NextResponse.json(
      { status: 'disabled', cleanup: 'complete', error: 'Bifrost cleanup succeeded; retry revocation to finish the HASHPASS audit update' },
      { status: 503, headers: { 'cache-control': 'no-store' } },
    );
  }
  try {
    await finalizeClient.query('BEGIN');
    const locked = await finalizeClient.query<{ status: string }>(
      `SELECT status FROM inference_relay.internal_virtual_keys
       WHERE binding_id = $1 AND ($2::uuid IS NULL OR project_id = $2)
       FOR UPDATE`,
      [input.id, access.projectId],
    );
    const current = locked.rows[0];
    if (!current) {
      await finalizeClient.query('ROLLBACK');
      return NextResponse.json({ error: 'Internal key was not found' }, { status: 404 });
    }
    if (current.status === 'revoked') {
      await finalizeClient.query('COMMIT');
      return NextResponse.json({ status: 'revoked' }, { headers: { 'cache-control': 'no-store' } });
    }
    if (current.status !== 'disabled') throw new Error('Internal key is not disabled');
    const updated = await finalizeClient.query(
      `UPDATE inference_relay.internal_virtual_keys
       SET status = 'revoked', revoked_at = COALESCE(revoked_at, now())
       WHERE binding_id = $1 AND status = 'disabled'`,
      [input.id],
    );
    if (updated.rowCount !== 1) throw new Error('Internal key state changed during finalization');
    const audit = await finalizeClient.query(
      `INSERT INTO inference_relay.audit_events
         (actor_user_id, actor_project_account_id, action, target_type, target_id)
       VALUES (
         (SELECT u.user_id FROM inference_relay.users u WHERE u.hashpass_user_id = $2 AND u.status = 'active' LIMIT 1),
         $3::uuid, 'internal_virtual_key.revoked', 'internal_virtual_key', $1)`,
      [input.id, access.kind === 'admin' ? access.userId : null, access.kind === 'admin' ? null : access.accountId],
    );
    if (audit.rowCount !== 1) throw new Error('Key revocation audit could not be written');
    await finalizeClient.query('COMMIT');
    return NextResponse.json({ status: 'revoked' }, { headers: { 'cache-control': 'no-store' } });
  } catch {
    await finalizeClient.query('ROLLBACK').catch(() => undefined);
    return NextResponse.json(
      { status: 'disabled', cleanup: 'complete', error: 'Bifrost cleanup succeeded; retry revocation to finish the HASHPASS audit update' },
      { status: 503, headers: { 'cache-control': 'no-store' } },
    );
  } finally {
    finalizeClient.release();
  }
}
