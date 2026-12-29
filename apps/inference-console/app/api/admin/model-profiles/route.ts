import { NextResponse } from 'next/server';
import { inferenceDb } from '@/lib/server/database';
import { readBoundedJson, requireAdminRequest } from '@/lib/server/admin-http';
import { getBifrostAdminSnapshot } from '@/lib/server/bifrost-admin';
import { isBifrostModelAvailable } from '@/lib/server/bifrost-model-availability';
import type { ModelProfileRemapInput, ProfileInput } from '../types/AdminRoutes.types';

export const runtime = 'nodejs';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function text(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const result = value.trim();
  return result.length > 0 && result.length <= max ? result : null;
}

function tokenLimit(value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > 1_000_000) return null;
  return value;
}

export async function POST(request: Request) {
  const access = await requireAdminRequest(request, true);
  if ('response' in access) return access.response;
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return NextResponse.json({ error: 'JSON content type is required' }, { status: 415 });
  }
  let input: ProfileInput;
  try {
    input = await readBoundedJson(request) as ProfileInput;
  } catch {
    return NextResponse.json({ error: 'A valid, bounded JSON object is required' }, { status: 400 });
  }

  const alias = text(input.alias, 120)?.toLowerCase();
  const displayName = text(input.displayName, 120);
  const connectionId = text(input.connectionId, 80);
  const providerModelId = text(input.providerModelId, 256);
  const maxContextTokens = tokenLimit(input.maxContextTokens);
  const maxOutputTokens = tokenLimit(input.maxOutputTokens);
  const capabilities = Array.isArray(input.capabilities)
    ? input.capabilities.filter((value): value is string => typeof value === 'string').map((value) => value.trim()).filter(Boolean).slice(0, 20)
    : [];
  if (!alias || !/^[a-z0-9][a-z0-9._-]{1,119}$/.test(alias) || !displayName || !connectionId || !uuidPattern.test(connectionId) || !providerModelId || !maxContextTokens || !maxOutputTokens || maxOutputTokens >= maxContextTokens) {
    return NextResponse.json({ error: 'Alias, model, connection, display name and positive token limits are required' }, { status: 400 });
  }

  const db = inferenceDb();
  const connection = await db.query<{ provider_code: string; status: string; terms_review_status: string }>(
    `SELECT provider_code, status, terms_review_status FROM inference_relay.provider_connections WHERE connection_id = $1 LIMIT 1`,
    [connectionId],
  );
  const provider = connection.rows[0];
  if (!provider || provider.status !== 'active' || provider.terms_review_status !== 'approved') {
    return NextResponse.json({ error: 'Select an active provider connection with an approved terms review' }, { status: 400 });
  }
  const gateway = await getBifrostAdminSnapshot().catch(() => null);
  if (!gateway || gateway.status.status !== 'available' || gateway.status.data?.healthy !== true || gateway.providers.status !== 'available' || gateway.models.status !== 'available') {
    return NextResponse.json({ error: 'Bifrost is unavailable; the model cannot be checked' }, { status: 503 });
  }
  if (!isBifrostModelAvailable(gateway, provider.provider_code, providerModelId)) {
    return NextResponse.json({ error: 'Model ID was not found in the selected active Bifrost provider' }, { status: 400 });
  }

  const status = 'active';
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const result = await client.query<{ profile_id: string }>(
      `INSERT INTO inference_relay.model_profiles
        (public_alias, display_name, connection_id, provider_model_id, capabilities,
         max_context_tokens, max_output_tokens, status, created_by_user_id)
       SELECT $1, $2, $3, $4, $5, $6, $7, $8, u.user_id
       FROM inference_relay.users u WHERE u.hashpass_user_id = $9 AND u.status = 'active'
       RETURNING profile_id`,
      [alias, displayName, connectionId, providerModelId, capabilities, maxContextTokens, maxOutputTokens, status, access.session.userId],
    );
    if (result.rowCount !== 1) throw new Error('Active admin record was not found');
    await client.query(
      `INSERT INTO inference_relay.audit_events (actor_user_id, action, target_type, target_id, safe_metadata)
       SELECT u.user_id, 'model_profile.created', 'model_profile', $1,
              jsonb_build_object('alias', $2::text, 'provider_code', $3::text, 'status', $4::text)
       FROM inference_relay.users u WHERE u.hashpass_user_id = $5 AND u.status = 'active'`,
      [result.rows[0]!.profile_id, alias, provider.provider_code, status, access.session.userId],
    );
    await client.query('COMMIT');
    return NextResponse.json({ id: result.rows[0]!.profile_id, alias, status }, { status: 201 });
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined);
    if ((error as { code?: string }).code === '23505') return NextResponse.json({ error: 'That model alias already exists' }, { status: 409 });
    return NextResponse.json({ error: 'Model profile could not be saved' }, { status: 503 });
  } finally {
    client.release();
  }
}

export async function PATCH(request: Request) {
  const access = await requireAdminRequest(request, true);
  if ('response' in access) return access.response;
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return NextResponse.json({ error: 'JSON content type is required' }, { status: 415 });
  }
  let input: ModelProfileRemapInput;
  try {
    input = await readBoundedJson(request) as ModelProfileRemapInput;
  } catch {
    return NextResponse.json({ error: 'A valid, bounded JSON object is required' }, { status: 400 });
  }
  const profileId = text(input.profileId, 80);
  const providerModelId = text(input.providerModelId, 256);
  if (!profileId || !uuidPattern.test(profileId) || !providerModelId) {
    return NextResponse.json({ error: 'A model profile and live Bifrost model ID are required' }, { status: 400 });
  }

  const db = inferenceDb();
  const existing = await db.query<{
    profile_id: string;
    public_alias: string;
    provider_model_id: string;
    provider_code: string;
    profile_status: string;
    connection_status: string;
    terms_review_status: string;
  }>(
    `SELECT m.profile_id, m.public_alias, m.provider_model_id, m.status AS profile_status,
            c.provider_code, c.status AS connection_status, c.terms_review_status
     FROM inference_relay.model_profiles m
     JOIN inference_relay.provider_connections c ON c.connection_id = m.connection_id
     WHERE m.profile_id = $1
     LIMIT 1`,
    [profileId],
  );
  const profile = existing.rows[0];
  if (!profile) return NextResponse.json({ error: 'Model profile was not found' }, { status: 404 });
  if (profile.profile_status !== 'active' || profile.connection_status !== 'active' || profile.terms_review_status !== 'approved') {
    return NextResponse.json({ error: 'Only an active profile with an approved provider connection can be remapped' }, { status: 400 });
  }

  const gateway = await getBifrostAdminSnapshot().catch(() => null);
  if (!gateway || gateway.status.status !== 'available' || gateway.status.data?.healthy !== true || gateway.providers.status !== 'available' || gateway.models.status !== 'available') {
    return NextResponse.json({ error: 'Bifrost is unavailable; the replacement model cannot be checked' }, { status: 503 });
  }
  if (!isBifrostModelAvailable(gateway, profile.provider_code, providerModelId)) {
    return NextResponse.json({ error: `Bifrost does not currently list ${providerModelId} for ${profile.provider_code}` }, { status: 400 });
  }

  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const lockedProfile = await client.query<{ profile_id: string }>(
      `SELECT m.profile_id
       FROM inference_relay.model_profiles m
       JOIN inference_relay.provider_connections c ON c.connection_id = m.connection_id
       WHERE m.profile_id = $1 AND m.status = 'active'
         AND c.status = 'active' AND c.terms_review_status = 'approved' AND c.provider_code = $2
       FOR UPDATE OF m`,
      [profileId, profile.provider_code],
    );
    if (lockedProfile.rowCount !== 1) {
      await client.query('ROLLBACK');
      return NextResponse.json({ error: 'The model profile changed while it was being repaired. Refresh the admin view and try again.' }, { status: 409 });
    }
    const activeKeys = await client.query<{ binding_id: string }>(
      `SELECT binding_id FROM inference_relay.internal_virtual_keys
       WHERE status = 'active' AND $1 = ANY(allowed_model_aliases)
       LIMIT 1`,
      [profile.public_alias],
    );
    if (activeKeys.rowCount) {
      await client.query('ROLLBACK');
      return NextResponse.json({ error: 'Revoke active project API keys using this alias before changing its provider model' }, { status: 409 });
    }
    const updated = await client.query<{ profile_id: string }>(
      `UPDATE inference_relay.model_profiles m
       SET provider_model_id = $2, updated_at = now()
       FROM inference_relay.provider_connections c
       WHERE m.profile_id = $1 AND m.connection_id = c.connection_id
         AND m.status = 'active' AND c.status = 'active' AND c.terms_review_status = 'approved'
         AND c.provider_code = $3
       RETURNING m.profile_id`,
      [profileId, providerModelId, profile.provider_code],
    );
    if (updated.rowCount !== 1) {
      await client.query('ROLLBACK');
      return NextResponse.json({ error: 'The model profile changed while it was being repaired. Refresh the admin view and try again.' }, { status: 409 });
    }
    const audit = await client.query(
      `INSERT INTO inference_relay.audit_events (actor_user_id, action, target_type, target_id, safe_metadata)
       SELECT u.user_id, 'model_profile.provider_model_changed', 'model_profile', $1,
              jsonb_build_object('alias', $2::text, 'provider_code', $3::text, 'provider_model_id', $4::text)
       FROM inference_relay.users u WHERE u.hashpass_user_id = $5 AND u.status = 'active'`,
      [profileId, profile.public_alias, profile.provider_code, providerModelId, access.session.userId],
    );
    if (audit.rowCount !== 1) throw new Error('Active admin record was not found');
    await client.query('COMMIT');
    return NextResponse.json({ id: profileId, alias: profile.public_alias, providerModelId, status: 'active' });
  } catch {
    await client.query('ROLLBACK').catch(() => undefined);
    return NextResponse.json({ error: 'Model profile could not be remapped' }, { status: 503 });
  } finally {
    client.release();
  }
}
