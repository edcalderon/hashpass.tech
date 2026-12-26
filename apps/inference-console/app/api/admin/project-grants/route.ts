import { NextResponse } from 'next/server';
import { inferenceDb } from '@/lib/server/database';
import { readBoundedJson, requireAdminRequest } from '@/lib/server/admin-http';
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
  if (typeof input.projectId !== 'string' || !uuidPattern.test(input.projectId) || typeof input.profileId !== 'string' || !uuidPattern.test(input.profileId)) {
    return NextResponse.json({ error: 'Internal scope and model profile are required' }, { status: 400 });
  }

  const client = await inferenceDb().connect();
  try {
    await client.query('BEGIN');
    const accessCheck = await client.query(
      `SELECT 1
       FROM inference_relay.projects p
       JOIN inference_relay.model_profiles m ON m.profile_id = $2 AND m.status = 'active'
       JOIN inference_relay.provider_connections c ON c.connection_id = m.connection_id
       WHERE p.project_id = $1 AND p.status = 'active' AND c.status = 'active' AND c.terms_review_status = 'approved'
       LIMIT 1`,
      [input.projectId, input.profileId],
    );
    if (accessCheck.rowCount !== 1) {
      await client.query('ROLLBACK');
      return NextResponse.json({ error: 'Grant requires an active internal scope and an approved active model profile' }, { status: 400 });
    }
    const result = await client.query(
      `INSERT INTO inference_relay.project_model_grants (project_id, profile_id, status, granted_by_user_id, granted_at, revoked_at)
       SELECT $1, $2, 'active', u.user_id, now(), NULL
       FROM inference_relay.users u WHERE u.hashpass_user_id = $3 AND u.status = 'active'
       ON CONFLICT (project_id, profile_id) DO UPDATE
       SET status = 'active', granted_by_user_id = EXCLUDED.granted_by_user_id, granted_at = now(), revoked_at = NULL`,
      [input.projectId, input.profileId, access.session.userId],
    );
    if (result.rowCount !== 1) throw new Error('Active admin record was not found');
    await client.query(
      `INSERT INTO inference_relay.audit_events (actor_user_id, action, target_type, target_id, safe_metadata)
       SELECT u.user_id, 'model_profile.granted', 'internal_scope', $1,
              jsonb_build_object('profile_id', $2::text)
       FROM inference_relay.users u WHERE u.hashpass_user_id = $3 AND u.status = 'active'`,
      [input.projectId, input.profileId, access.session.userId],
    );
    await client.query('COMMIT');
    return NextResponse.json({ status: 'active' }, { status: 201 });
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
