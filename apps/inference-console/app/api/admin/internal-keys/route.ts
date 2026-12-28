import { NextResponse } from 'next/server';
import { inferenceApiKeyFingerprint, parseInferenceBearer } from '@/lib/server/inference-api-utils';
import { sessionEncryptionKey } from '@/lib/server/config';
import { inferenceDb } from '@/lib/server/database';
import { readBoundedJson, requireAdminRequest } from '@/lib/server/admin-http';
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

export async function POST(request: Request) {
  const access = await requireAdminRequest(request, true);
  if ('response' in access) return access.response;
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return NextResponse.json({ error: 'JSON content type is required' }, { status: 415 });
  }

  let input: InternalKeyInput;
  try {
    input = await readBoundedJson(request) as InternalKeyInput;
  } catch {
    return NextResponse.json({ error: 'A valid, bounded JSON object is required' }, { status: 400 });
  }

  const projectId = text(input.projectId, 80);
  const name = text(input.name, 100);
  const requestsPerMinute = positiveLimit(input.requestsPerMinute, 100_000);
  const tokensPerMinute = positiveLimit(input.tokensPerMinute, 100_000_000);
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
    project_slug: string;
    profile_id: string;
    public_alias: string;
    provider_code: string;
    provider_model_id: string;
    bifrost_provider_key_id: string;
  }>(
    `SELECT p.slug AS project_slug, m.profile_id, m.public_alias, c.provider_code,
            m.provider_model_id, c.bifrost_provider_key_id
     FROM inference_relay.projects p
     JOIN inference_relay.project_model_grants g ON g.project_id = p.project_id AND g.status = 'active'
     JOIN inference_relay.model_profiles m ON m.profile_id = g.profile_id AND m.status = 'active'
     JOIN inference_relay.provider_connections c ON c.connection_id = m.connection_id
       AND c.status = 'active' AND c.terms_review_status = 'approved'
     WHERE p.project_id = $1 AND p.status = 'active' AND m.profile_id = ANY($2::uuid[])
     ORDER BY m.public_alias`,
    [projectId, profileIds],
  );
  if (selected.rowCount !== profileIds.length) {
    return NextResponse.json({ error: 'Every selected profile must be active, granted to this project, and connected to an approved provider key' }, { status: 400 });
  }

  const gateway = await getBifrostAdminSnapshot().catch(() => null);
  if (!gateway || gateway.status.status !== 'available' || gateway.status.data?.healthy !== true || gateway.providers.status !== 'available' || gateway.models.status !== 'available') {
    return NextResponse.json({ error: 'Bifrost provider and model inventory must be available before creating an internal key' }, { status: 503 });
  }

  const providerConfigsByProvider = new Map<string, { allowedModels: Set<string>; keyIds: Set<string> }>();
  for (const row of selected.rows) {
    const liveProvider = (gateway.providers.data ?? []).find((provider) => provider.id === row.provider_code && provider.enabled !== false);
    const liveModel = (gateway.models.data ?? []).some((model) =>
      model.id === row.provider_model_id && (!model.provider || model.provider.toLowerCase() === row.provider_code.toLowerCase()),
    );
    if (!liveProvider || !liveModel) {
      return NextResponse.json({ error: `Bifrost no longer lists the selected provider model ${row.public_alias}` }, { status: 400 });
    }
    const current = providerConfigsByProvider.get(row.provider_code) ?? { allowedModels: new Set<string>(), keyIds: new Set<string>() };
    current.allowedModels.add(row.provider_model_id);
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
    const currentGrants = await client.query(
      `SELECT g.profile_id
       FROM inference_relay.projects p
       JOIN inference_relay.project_model_grants g ON g.project_id = p.project_id AND g.status = 'active'
       JOIN inference_relay.model_profiles m ON m.profile_id = g.profile_id AND m.status = 'active'
       JOIN inference_relay.provider_connections c ON c.connection_id = m.connection_id
         AND c.status = 'active' AND c.terms_review_status = 'approved'
       WHERE p.project_id = $1 AND p.status = 'active' AND g.profile_id = ANY($2::uuid[])
       FOR UPDATE OF p, g`,
      [projectId, profileIds],
    );
    if (currentGrants.rowCount !== profileIds.length) {
      await client.query('ROLLBACK');
      await deleteBifrostVirtualKey(created.id).catch(() => undefined);
      return NextResponse.json({ error: 'Project grants changed while the key was being created; the Bifrost key was removed. Refresh and retry.' }, { status: 409 });
    }
    const inserted = await client.query<{ binding_id: string }>(
      `INSERT INTO inference_relay.internal_virtual_keys
        (project_id, display_name, bifrost_virtual_key_id, allowed_model_aliases, status, created_by_user_id, api_key_fingerprint)
       SELECT p.project_id, $2, $3, $4, 'active', u.user_id, $5
       FROM inference_relay.projects p
       JOIN inference_relay.users u ON u.hashpass_user_id = $6 AND u.status = 'active'
       WHERE p.project_id = $1 AND p.status = 'active'
       RETURNING binding_id`,
      [projectId, name, created.id, selected.rows.map((row) => row.public_alias), inferenceApiKeyFingerprint(created.value, sessionEncryptionKey()), access.session.userId],
    );
    if (inserted.rowCount !== 1) throw new Error('Internal project or admin record was not found');
    bindingId = inserted.rows[0]!.binding_id;
    const audit = await client.query(
      `INSERT INTO inference_relay.audit_events (actor_user_id, action, target_type, target_id, safe_metadata)
       SELECT u.user_id, 'internal_virtual_key.created', 'internal_virtual_key', $1,
              jsonb_build_object(
                'project_slug', $2::text,
                'model_aliases', $3::text[],
                'requests_per_minute', $4::integer,
                'tokens_per_minute', $5::integer
              )
       FROM inference_relay.users u WHERE u.hashpass_user_id = $6 AND u.status = 'active'`,
      [bindingId, projectSlug, selected.rows.map((row) => row.public_alias), requestsPerMinute, tokensPerMinute, access.session.userId],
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
  const access = await requireAdminRequest(request, true);
  if ('response' in access) return access.response;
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
  const lookup = await db.query<{ bifrost_virtual_key_id: string; status: string }>(
    `SELECT bifrost_virtual_key_id, status FROM inference_relay.internal_virtual_keys WHERE binding_id = $1 LIMIT 1`,
    [input.id],
  );
  const key = lookup.rows[0];
  if (!key || key.status !== 'active') return NextResponse.json({ error: 'Active internal key was not found' }, { status: 404 });
  try {
    await deleteBifrostVirtualKey(key.bifrost_virtual_key_id);
  } catch (error) {
    return failureResponse(error);
  }

  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const updated = await client.query(
      `UPDATE inference_relay.internal_virtual_keys SET status = 'revoked', revoked_at = now()
       WHERE binding_id = $1 AND status = 'active'`,
      [input.id],
    );
    if (updated.rowCount !== 1) {
      await client.query('ROLLBACK');
      return NextResponse.json({ error: 'Active internal key was not found' }, { status: 404 });
    }
    const audit = await client.query(
      `INSERT INTO inference_relay.audit_events (actor_user_id, action, target_type, target_id)
       SELECT u.user_id, 'internal_virtual_key.revoked', 'internal_virtual_key', $1
       FROM inference_relay.users u WHERE u.hashpass_user_id = $2 AND u.status = 'active'`,
      [input.id, access.session.userId],
    );
    if (audit.rowCount !== 1) throw new Error('Admin audit record could not be written');
    await client.query('COMMIT');
    return NextResponse.json({ status: 'revoked' }, { headers: { 'cache-control': 'no-store' } });
  } catch {
    await client.query('ROLLBACK').catch(() => undefined);
    return NextResponse.json({ error: 'Bifrost revoked the key but its HASHPASS record could not be updated' }, { status: 503 });
  } finally {
    client.release();
  }
}
