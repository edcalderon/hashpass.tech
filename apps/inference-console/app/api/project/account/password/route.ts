import { NextResponse } from 'next/server';
import { readBoundedJson } from '@/lib/server/admin-http';
import { hashOpaqueId } from '@/lib/server/crypto';
import { inferenceDb } from '@/lib/server/database';
import {
  hashProjectPassword,
  requestHasProjectCsrf,
  requestHasProjectOrigin,
  resolveProjectAccountSession,
  verifyProjectPassword,
} from '@/lib/server/project-auth';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return NextResponse.json({ error: 'JSON content type is required' }, { status: 415, headers: { 'cache-control': 'no-store' } });
  }
  if (!requestHasProjectOrigin(request)) return NextResponse.json({ error: 'Origin is not allowed' }, { status: 403, headers: { 'cache-control': 'no-store' } });
  const session = await resolveProjectAccountSession(request).catch(() => null);
  if (!session) return NextResponse.json({ error: 'Project account access is required' }, { status: 401, headers: { 'cache-control': 'no-store' } });
  if (!requestHasProjectCsrf(request, session)) return NextResponse.json({ error: 'CSRF validation failed' }, { status: 403, headers: { 'cache-control': 'no-store' } });

  let input: { currentPassword?: unknown; newPassword?: unknown };
  try {
    input = await readBoundedJson(request, 4_096) as { currentPassword?: unknown; newPassword?: unknown };
  } catch {
    return NextResponse.json({ error: 'A valid, bounded JSON object is required' }, { status: 400, headers: { 'cache-control': 'no-store' } });
  }
  const currentPassword = typeof input.currentPassword === 'string' ? input.currentPassword : '';
  const newPassword = typeof input.newPassword === 'string' ? input.newPassword : '';
  if (newPassword.length < 12 || newPassword.length > 256 || newPassword === currentPassword) {
    return NextResponse.json({ error: 'Choose a new password between 12 and 256 characters' }, { status: 400, headers: { 'cache-control': 'no-store' } });
  }
  const client = await inferenceDb().connect();
  try {
    await client.query('BEGIN');
    const account = await client.query<{ password_hash: string }>(
      `SELECT password_hash FROM inference_relay.project_accounts
       WHERE account_id = $1 AND status = 'active' FOR UPDATE`,
      [session.accountId],
    );
    const row = account.rows[0];
    if (!row || !await verifyProjectPassword(currentPassword, row.password_hash)) {
      await client.query('ROLLBACK');
      return NextResponse.json({ error: 'Current password is incorrect' }, { status: 401, headers: { 'cache-control': 'no-store' } });
    }
    const newPasswordHash = await hashProjectPassword(newPassword);
    await client.query(
      `UPDATE inference_relay.project_accounts
       SET password_hash = $2, must_change_password = false, updated_at = now()
       WHERE account_id = $1 AND status = 'active'`,
      [session.accountId, newPasswordHash],
    );
    await client.query(
      `UPDATE inference_relay.project_account_sessions SET revoked_at = now()
       WHERE account_id = $1 AND session_id_hash <> $2 AND revoked_at IS NULL`,
      [session.accountId, hashOpaqueId(session.sessionId)],
    );
    await client.query(
      `UPDATE inference_relay.project_mcp_access_tokens SET revoked_at = now()
       WHERE account_id = $1 AND revoked_at IS NULL`,
      [session.accountId],
    );
    const audit = await client.query(
      `INSERT INTO inference_relay.audit_events (actor_project_account_id, action, target_type, target_id)
       VALUES ($1::uuid, 'project_account.password_changed', 'project_account', $2::text)`,
      [session.accountId, session.accountId],
    );
    if (audit.rowCount !== 1) throw new Error('Audit record failed');
    await client.query('COMMIT');
    return NextResponse.json({ status: 'password_changed' }, { headers: { 'cache-control': 'no-store' } });
  } catch {
    await client.query('ROLLBACK').catch(() => undefined);
    return NextResponse.json({ error: 'Password could not be changed' }, { status: 503, headers: { 'cache-control': 'no-store' } });
  } finally {
    client.release();
  }
}
