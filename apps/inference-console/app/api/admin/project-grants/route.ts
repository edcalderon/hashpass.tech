import { NextResponse } from 'next/server';
import { inferenceDb } from '@/lib/server/database';
import { readBoundedJson, requireAdminRequest } from '@/lib/server/admin-http';
import { getBifrostAdminSnapshot } from '@/lib/server/bifrost-admin';
import { isBifrostModelAvailable } from '@/lib/server/bifrost-model-availability';
import type { GrantInput } from '../types/AdminRoutes.types';

export const runtime = 'nodejs';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  const access = await requireAdminRequest(request, true);
  if ('response' in access) return access.response;
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return NextResponse.json({ error: 'JSON content type is required' }, { status: 415 });
  }
  let input: GrantInput;
  try {
    input = await readBoundedJson(request) as GrantInput;
  } catch {
    return NextResponse.json({ error: 'A valid, bounded JSON object is required' }, { status: 400 });
  }
  const profileIds = Array.isArray(input.profileIds)
    ? input.profileIds
    : typeof input.profileId === 'string' ? [input.profileId] : null;
  if (
    typeof input.projectId !== 'string' || !uuidPattern.test(input.projectId)
    || !profileIds || profileIds.length === 0 || profileIds.length > 50
    || profileIds.some((profileId) => typeof profileId !== 'string' || !uuidPattern.test(profileId))
    || new Set(profileIds).size !== profileIds.length
  ) {
    return NextResponse.json({ error: 'Choose one or more valid model profiles for an active project' }, { status: 400 });
  }

  const db = inferenceDb();
  const gateway = await getBifrostAdminSnapshot().catch(() => null);
  if (!gateway || gateway.status.status !== 'available' || gateway.status.data?.healthy !== true || gateway.providers.status !== 'available' || gateway.models.status !== 'available') {
    return NextResponse.json({ error: 'Bifrost model inventory is unavailable; refresh it before granting model access' }, { status: 503 });
  }
  const profiles = await db.query<{
    profile_id: string;
    public_alias: string;
    provider_model_id: string;
    provider_code: string;
  }>(
    `SELECT m.profile_id, m.public_alias, m.provider_model_id, c.provider_code
     FROM inference_relay.model_profiles m
     JOIN inference_relay.provider_connections c ON c.connection_id = m.connection_id
     WHERE m.profile_id = ANY($1::uuid[]) AND m.status = 'active'
       AND c.status = 'active' AND c.terms_review_status = 'approved'`,
    [profileIds],
  );
  if (profiles.rowCount !== profileIds.length) {
    return NextResponse.json({ error: 'Every selected profile must be active and connected to an approved provider' }, { status: 400 });
  }
  const unavailable = profiles.rows.find((profile) =>
    !isBifrostModelAvailable(gateway, profile.provider_code, profile.provider_model_id),
  );
  if (unavailable) {
    return NextResponse.json({
      error: `Profile ${unavailable.public_alias} maps to Bifrost model ${unavailable.provider_model_id}, which is unavailable. Repair the profile from the Models tab before granting it.`,
    }, { status: 409 });
  }

  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const accessCheck = await client.query<{ profile_id: string }>(
      `SELECT m.profile_id
       FROM inference_relay.projects p
       JOIN unnest($2::uuid[]) AS selected(profile_id) ON true
       JOIN inference_relay.model_profiles m ON m.profile_id = selected.profile_id AND m.status = 'active'
       JOIN inference_relay.provider_connections c ON c.connection_id = m.connection_id
       WHERE p.project_id = $1 AND p.status = 'active' AND c.status = 'active' AND c.terms_review_status = 'approved'
       FOR UPDATE OF p, m`,
      [input.projectId, profileIds],
    );
    if (accessCheck.rowCount !== profileIds.length) {
      await client.query('ROLLBACK');
      return NextResponse.json({ error: 'Grant requires an active project and approved active model profiles' }, { status: 400 });
    }
    const result = await client.query(
      `INSERT INTO inference_relay.project_model_grants (project_id, profile_id, status, granted_by_user_id, granted_at, revoked_at)
       SELECT $1, selected.profile_id, 'active', u.user_id, now(), NULL
       FROM unnest($2::uuid[]) AS selected(profile_id)
       JOIN inference_relay.users u ON u.hashpass_user_id = $3 AND u.status = 'active'
       ON CONFLICT (project_id, profile_id) DO UPDATE
       SET status = 'active', granted_by_user_id = EXCLUDED.granted_by_user_id, granted_at = now(), revoked_at = NULL`,
      [input.projectId, profileIds, access.session.userId],
    );
    if (result.rowCount !== profileIds.length) throw new Error('Active admin record was not found');
    const audit = await client.query(
      `INSERT INTO inference_relay.audit_events (actor_user_id, action, target_type, target_id, safe_metadata)
       SELECT u.user_id, 'model_profile.granted', 'internal_scope', $1,
              jsonb_build_object('profile_id', selected.profile_id::text)
       FROM unnest($2::uuid[]) AS selected(profile_id)
       JOIN inference_relay.users u ON u.hashpass_user_id = $3 AND u.status = 'active'`,
      [input.projectId, profileIds, access.session.userId],
    );
    if (audit.rowCount !== profileIds.length) throw new Error('Model grants could not be audited');
    await client.query('COMMIT');
    return NextResponse.json({ status: 'active', granted: profileIds.length }, { status: 201 });
  } catch {
    await client.query('ROLLBACK').catch(() => undefined);
    return NextResponse.json({ error: 'Model grant could not be saved' }, { status: 503 });
  } finally {
    client.release();
  }
}

export async function DELETE(request: Request) {
  const access = await requireAdminRequest(request, true);
  if ('response' in access) return access.response;
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return NextResponse.json({ error: 'JSON content type is required' }, { status: 415 });
  }
  let input: GrantInput;
  try {
    input = await readBoundedJson(request) as GrantInput;
  } catch {
    return NextResponse.json({ error: 'A valid, bounded JSON object is required' }, { status: 400 });
  }
  if (typeof input.projectId !== 'string' || !uuidPattern.test(input.projectId) || typeof input.profileId !== 'string' || !uuidPattern.test(input.profileId)) {
    return NextResponse.json({ error: 'Internal scope and model profile are required' }, { status: 400 });
  }
  const client = await inferenceDb().connect();
  try {
    await client.query('BEGIN');
    const grant = await client.query<{ public_alias: string; status: string }>(
      `SELECT m.public_alias, g.status
       FROM inference_relay.project_model_grants g
       JOIN inference_relay.model_profiles m ON m.profile_id = g.profile_id
       WHERE g.project_id = $1 AND g.profile_id = $2
       FOR UPDATE OF g`,
      [input.projectId, input.profileId],
    );
    const currentGrant = grant.rows[0];
    if (!currentGrant || currentGrant.status !== 'active') {
      await client.query('ROLLBACK');
      return NextResponse.json({ error: 'Active model grant was not found' }, { status: 404 });
    }
    const activeKeys = await client.query<{ binding_id: string }>(
      `SELECT binding_id FROM inference_relay.internal_virtual_keys
       WHERE project_id = $1 AND status = 'active' AND $2 = ANY(allowed_model_aliases)
       LIMIT 1`,
      [input.projectId, currentGrant.public_alias],
    );
    if (activeKeys.rowCount) {
      await client.query('ROLLBACK');
      return NextResponse.json({ error: 'Revoke active internal Bifrost keys that include this model before revoking its project grant' }, { status: 409 });
    }
    const result = await client.query(
      `UPDATE inference_relay.project_model_grants
       SET status = 'revoked', revoked_at = now()
       WHERE project_id = $1 AND profile_id = $2 AND status = 'active'`,
      [input.projectId, input.profileId],
    );
    if (result.rowCount !== 1) {
      await client.query('ROLLBACK');
      return NextResponse.json({ error: 'Active model grant was not found' }, { status: 404 });
    }
    await client.query(
      `INSERT INTO inference_relay.audit_events (actor_user_id, action, target_type, target_id, safe_metadata)
       SELECT u.user_id, 'model_profile.revoked', 'internal_scope', $1,
              jsonb_build_object('profile_id', $2::text)
       FROM inference_relay.users u WHERE u.hashpass_user_id = $3 AND u.status = 'active'`,
      [input.projectId, input.profileId, access.session.userId],
    );
    await client.query('COMMIT');
    return NextResponse.json({ status: 'revoked' });
  } catch {
    await client.query('ROLLBACK').catch(() => undefined);
    return NextResponse.json({ error: 'Model grant could not be revoked' }, { status: 503 });
  } finally {
    client.release();
  }
}
