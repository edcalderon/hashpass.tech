import { randomBytes } from 'node:crypto';
import { NextResponse } from 'next/server';
import { readBoundedJson, requireAdminRequest } from '@/lib/server/admin-http';
import { partnerAccountProvisioningEnabled } from '@/lib/server/config';
import { inferenceDb } from '@/lib/server/database';
import { hashProjectPassword } from '@/lib/server/project-auth';
import type { ProjectAccountReactivateInput } from '@/app/api/admin/types/AdminRoutes.types';
import type { ProjectAccountRouteContext } from '@/app/types/ProjectAccountRoute.types';

export const runtime = 'nodejs';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(request: Request, { params }: ProjectAccountRouteContext) {
  const access = await requireAdminRequest(request, true);
  if ('response' in access) return access.response;
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return NextResponse.json({ error: 'JSON content type is required' }, { status: 415 });
  }
  let input: ProjectAccountReactivateInput;
  try {
    input = await readBoundedJson(request, 4_096) as ProjectAccountReactivateInput;
  } catch {
    return NextResponse.json({ error: 'A valid, bounded JSON object is required' }, { status: 400 });
  }
  const { accountId } = await params;
  if (!uuidPattern.test(accountId) || input.accountId !== accountId) {
    return NextResponse.json({ error: 'A valid project account is required' }, { status: 400 });
  }

  try {
    const bootstrapPassword = randomBytes(32).toString('base64url');
    const passwordHash = await hashProjectPassword(bootstrapPassword);
    const client = await inferenceDb().connect();
    try {
      await client.query('BEGIN');
      const result = await client.query<{
        account_id: string;
        username: string;
        project_slug: string;
      }>(
        `UPDATE inference_relay.project_accounts a
         SET status = 'active', password_hash = $2, must_change_password = true, updated_at = now()
         FROM inference_relay.projects p
         WHERE a.account_id = $1 AND a.project_id = p.project_id
           AND a.status = 'suspended' AND p.status = 'active' AND p.project_kind = 'partner'
           AND p.partner_approval_reference IS NOT NULL
           AND length(btrim(p.partner_approval_reference)) > 0
         RETURNING a.account_id, a.username, p.slug AS project_slug`,
        [accountId, passwordHash],
      );
      const account = result.rows[0];
      if (!account) {
        await client.query('ROLLBACK');
        return NextResponse.json({ error: 'Suspended account for an active approved partner was not found' }, { status: 404 });
      }
      if (!partnerAccountProvisioningEnabled(account.project_slug)) {
        await client.query('ROLLBACK');
        return NextResponse.json({ error: 'Partner account provisioning is disabled for this project' }, { status: 503 });
      }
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
      await client.query(
        `UPDATE inference_relay.project_password_reset_tokens
         SET revoked_at = now()
         WHERE account_id = $1 AND consumed_at IS NULL AND revoked_at IS NULL`,
        [account.account_id],
      );
      const audit = await client.query(
        `INSERT INTO inference_relay.audit_events (actor_user_id, action, target_type, target_id, safe_metadata)
         SELECT u.user_id, 'project_account.reactivated', 'project_account', $1,
                jsonb_build_object('project_slug', $2::text, 'username', $3::text)
         FROM inference_relay.users u WHERE u.hashpass_user_id = $4 AND u.status = 'active'`,
        [account.account_id, account.project_slug, account.username, access.session.userId],
      );
      if (audit.rowCount !== 1) throw new Error('Audit record could not be written');
      await client.query('COMMIT');
      return NextResponse.json({
        account: { id: account.account_id, username: account.username, status: 'active', mustChangePassword: true },
        bootstrapPassword,
      }, { headers: { 'cache-control': 'no-store', pragma: 'no-cache' } });
    } catch {
      await client.query('ROLLBACK').catch(() => undefined);
      return NextResponse.json({ error: 'Project account could not be reactivated' }, { status: 503 });
    } finally {
      client.release();
    }
  } catch {
    return NextResponse.json({ error: 'Project account could not be reactivated' }, { status: 503 });
  }
}
