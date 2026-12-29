import { NextResponse } from 'next/server';
import { readBoundedJson } from '@/lib/server/admin-http';
import { hashOpaqueId } from '@/lib/server/crypto';
import { inferenceDb } from '@/lib/server/database';
import { hashProjectPassword, requestHasProjectOrigin } from '@/lib/server/project-auth';
import type { ProjectPasswordResetCompleteInput } from '../../../types/AuthRoutes.types';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return NextResponse.json({ error: 'JSON content type is required' }, { status: 415, headers: { 'cache-control': 'no-store' } });
  }
  if (!requestHasProjectOrigin(request)) {
    return NextResponse.json({ error: 'Origin is not allowed' }, { status: 403, headers: { 'cache-control': 'no-store' } });
  }
  let input: ProjectPasswordResetCompleteInput;
  try {
    input = await readBoundedJson(request, 4_096) as ProjectPasswordResetCompleteInput;
  } catch {
    return NextResponse.json({ error: 'A valid, bounded JSON object is required' }, { status: 400, headers: { 'cache-control': 'no-store' } });
  }
  const token = typeof input.token === 'string' ? input.token : '';
  const password = typeof input.password === 'string' ? input.password : '';
  if (!/^[A-Za-z0-9_-]{43}$/.test(token) || password.length < 12 || password.length > 256) {
    return NextResponse.json({ error: 'The reset link is invalid or expired, or the password does not meet the length requirement' }, { status: 400, headers: { 'cache-control': 'no-store' } });
  }

  const client = await inferenceDb().connect();
  try {
    await client.query('BEGIN');
    const tokenResult = await client.query<{
      account_id: string;
      username: string;
      project_slug: string;
    }>(
      `SELECT a.account_id, a.username, p.slug AS project_slug
       FROM inference_relay.project_password_reset_tokens t
       JOIN inference_relay.project_accounts a ON a.account_id = t.account_id
       JOIN inference_relay.projects p ON p.project_id = a.project_id
       WHERE t.token_hash = $1 AND t.consumed_at IS NULL AND t.revoked_at IS NULL
         AND t.expires_at > now() AND a.status = 'active' AND p.status = 'active'
         AND p.project_kind = 'partner' AND p.partner_approval_reference IS NOT NULL
       FOR UPDATE OF t, a`,
      [hashOpaqueId(token)],
    );
    const account = tokenResult.rows[0];
    if (!account) {
      await client.query('ROLLBACK');
      return NextResponse.json({ error: 'The reset link is invalid or expired' }, { status: 400, headers: { 'cache-control': 'no-store' } });
    }

    const passwordHash = await hashProjectPassword(password);
    await client.query(
      `UPDATE inference_relay.project_accounts
       SET password_hash = $2, must_change_password = false, updated_at = now()
       WHERE account_id = $1 AND status = 'active'`,
      [account.account_id, passwordHash],
    );
    await client.query(
      `UPDATE inference_relay.project_password_reset_tokens
       SET consumed_at = now()
       WHERE token_hash = $1 AND consumed_at IS NULL AND revoked_at IS NULL`,
      [hashOpaqueId(token)],
    );
    await client.query(
      `UPDATE inference_relay.project_password_reset_tokens
       SET revoked_at = now()
       WHERE account_id = $1 AND token_hash <> $2 AND consumed_at IS NULL AND revoked_at IS NULL`,
      [account.account_id, hashOpaqueId(token)],
    );
    await client.query(
      `UPDATE inference_relay.project_account_sessions SET revoked_at = now()
       WHERE account_id = $1 AND revoked_at IS NULL`,
      [account.account_id],
    );
    await client.query(
      `UPDATE inference_relay.project_mcp_access_tokens SET revoked_at = now()
       WHERE account_id = $1 AND revoked_at IS NULL`,
      [account.account_id],
    );
    await client.query(
      `UPDATE inference_relay.project_mcp_authorization_codes SET consumed_at = now()
       WHERE account_id = $1 AND consumed_at IS NULL`,
      [account.account_id],
    );
    const audit = await client.query(
      `INSERT INTO inference_relay.audit_events (actor_project_account_id, action, target_type, target_id, safe_metadata)
       VALUES ($1::uuid, 'project_account.password_reset_completed', 'project_account', $1::text,
               jsonb_build_object('project_slug', $2::text, 'username', $3::text))`,
      [account.account_id, account.project_slug, account.username],
    );
    if (audit.rowCount !== 1) throw new Error('Audit record could not be written');
    await client.query('COMMIT');
    return NextResponse.json({ status: 'password_reset' }, { headers: { 'cache-control': 'no-store' } });
  } catch {
    await client.query('ROLLBACK').catch(() => undefined);
    return NextResponse.json({ error: 'The password could not be reset' }, { status: 503, headers: { 'cache-control': 'no-store' } });
  } finally {
    client.release();
  }
}
