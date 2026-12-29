import { randomBytes } from 'node:crypto';
import { NextResponse } from 'next/server';
import { readBoundedJson, requireAdminRequest } from '@/lib/server/admin-http';
import { partnerAccountProvisioningEnabled } from '@/lib/server/config';
import { inferenceDb } from '@/lib/server/database';
import { hashProjectPassword } from '@/lib/server/project-auth';
import type { ProjectAccountInput, ProjectAccountResetInput } from '../types/AdminRoutes.types';

export const runtime = 'nodejs';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function cleanUsername(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const normalized = value.trim().toLowerCase();
  return /^[a-z0-9][a-z0-9._-]{2,63}$/.test(normalized) ? normalized : null;
}

export async function GET(request: Request) {
  const access = await requireAdminRequest(request);
  if ('response' in access) return access.response;
  const projectId = new URL(request.url).searchParams.get('projectId');
  if (!projectId || !uuidPattern.test(projectId)) return NextResponse.json({ error: 'A valid partner project is required' }, { status: 400 });
  const result = await inferenceDb().query<{
    account_id: string;
    username: string;
    status: string;
    created_at: Date;
    updated_at: Date;
  }>(
    `SELECT a.account_id, a.username, a.status, a.created_at, a.updated_at
     FROM inference_relay.project_accounts a
     JOIN inference_relay.projects p ON p.project_id = a.project_id
     WHERE a.project_id = $1 AND p.project_kind = 'partner'
     ORDER BY a.created_at DESC`,
    [projectId],
  );
  return NextResponse.json({ accounts: result.rows.map((row) => ({
    id: row.account_id,
    username: row.username,
    status: row.status,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  })) }, { headers: { 'cache-control': 'no-store' } });
}

export async function POST(request: Request) {
  const access = await requireAdminRequest(request, true);
  if ('response' in access) return access.response;
  if (!partnerAccountProvisioningEnabled()) {
    return NextResponse.json({ error: 'Partner account provisioning is disabled until the production security gates are cleared' }, { status: 503 });
  }
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return NextResponse.json({ error: 'JSON content type is required' }, { status: 415 });
  }
  let input: ProjectAccountInput;
  try {
    input = await readBoundedJson(request, 4_096) as ProjectAccountInput;
  } catch {
    return NextResponse.json({ error: 'A valid, bounded JSON object is required' }, { status: 400 });
  }
  const projectId = typeof input.projectId === 'string' ? input.projectId.trim() : '';
  const accountUsername = cleanUsername(input.username);
  if (!uuidPattern.test(projectId) || !accountUsername) {
    return NextResponse.json({ error: 'Choose an active approved partner project and a valid username' }, { status: 400 });
  }

  const project = await inferenceDb().query<{ project_id: string; slug: string }>(
    `SELECT project_id, slug
     FROM inference_relay.projects
     WHERE project_id = $1 AND project_kind = 'partner' AND status = 'active'
       AND partner_approval_reference IS NOT NULL AND length(btrim(partner_approval_reference)) > 0
     LIMIT 1`,
    [projectId],
  );
  const projectRow = project.rows[0];
  if (!projectRow) return NextResponse.json({ error: 'Approved partner project was not found' }, { status: 404 });

  try {
    const bootstrapPassword = randomBytes(32).toString('base64url');
    const passwordHash = await hashProjectPassword(bootstrapPassword);
    const client = await inferenceDb().connect();
    try {
      await client.query('BEGIN');
      const inserted = await client.query<{ account_id: string }>(
        `INSERT INTO inference_relay.project_accounts (project_id, username, password_hash, created_by_user_id)
         SELECT $1, $2, $3, u.user_id
         FROM inference_relay.users u
         WHERE u.hashpass_user_id = $4 AND u.status = 'active'
         RETURNING account_id`,
        [projectRow.project_id, accountUsername, passwordHash, access.session.userId],
      );
      if (inserted.rowCount !== 1) throw new Error('Admin identity is not active');
      const audit = await client.query(
        `INSERT INTO inference_relay.audit_events (actor_user_id, action, target_type, target_id, safe_metadata)
         SELECT u.user_id, 'project_account.created', 'project_account', $1,
                jsonb_build_object('project_slug', $2::text, 'username', $3::text)
         FROM inference_relay.users u WHERE u.hashpass_user_id = $4 AND u.status = 'active'`,
        [inserted.rows[0]!.account_id, projectRow.slug, accountUsername, access.session.userId],
      );
      if (audit.rowCount !== 1) throw new Error('Audit record could not be written');
      await client.query('COMMIT');
      return NextResponse.json({
        account: { id: inserted.rows[0]!.account_id, username: accountUsername, projectSlug: projectRow.slug, status: 'active' },
        bootstrapPassword,
      }, { status: 201, headers: { 'cache-control': 'no-store', pragma: 'no-cache' } });
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      if ((error as { code?: string }).code === '23505') return NextResponse.json({ error: 'That username already exists' }, { status: 409 });
      return NextResponse.json({ error: 'Project account could not be saved' }, { status: 503 });
    } finally {
      client.release();
    }
  } catch {
    return NextResponse.json({ error: 'Project account could not be saved' }, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  const access = await requireAdminRequest(request, true);
  if ('response' in access) return access.response;
  if (!partnerAccountProvisioningEnabled()) {
    return NextResponse.json({ error: 'Partner account provisioning is disabled until the production security gates are cleared' }, { status: 503 });
  }
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return NextResponse.json({ error: 'JSON content type is required' }, { status: 415 });
  }
  let input: ProjectAccountResetInput;
  try {
    input = await readBoundedJson(request, 4_096) as ProjectAccountResetInput;
  } catch {
    return NextResponse.json({ error: 'A valid, bounded JSON object is required' }, { status: 400 });
  }
  if (typeof input.accountId !== 'string' || !uuidPattern.test(input.accountId)) {
    return NextResponse.json({ error: 'A valid project account is required' }, { status: 400 });
  }

  try {
    const bootstrapPassword = randomBytes(32).toString('base64url');
    const passwordHash = await hashProjectPassword(bootstrapPassword);
    const client = await inferenceDb().connect();
    try {
      await client.query('BEGIN');
      const updated = await client.query<{ account_id: string; project_id: string; project_slug: string; username: string }>(
        `UPDATE inference_relay.project_accounts a
         SET password_hash = $2, must_change_password = true, updated_at = now()
         FROM inference_relay.projects p
         WHERE a.account_id = $1 AND a.project_id = p.project_id
           AND a.status = 'active' AND p.status = 'active' AND p.project_kind = 'partner'
         RETURNING a.account_id, a.project_id, p.slug AS project_slug, a.username`,
        [input.accountId, passwordHash],
      );
      const account = updated.rows[0];
      if (!account) {
        await client.query('ROLLBACK');
        return NextResponse.json({ error: 'Active project account was not found' }, { status: 404 });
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
      const audit = await client.query(
        `INSERT INTO inference_relay.audit_events (actor_user_id, action, target_type, target_id, safe_metadata)
         SELECT u.user_id, 'project_account.password_reset', 'project_account', $1,
                jsonb_build_object('project_slug', $2::text, 'username', $3::text)
         FROM inference_relay.users u WHERE u.hashpass_user_id = $4 AND u.status = 'active'`,
        [account.account_id, account.project_slug, account.username, access.session.userId],
      );
      if (audit.rowCount !== 1) throw new Error('Audit record could not be written');
      await client.query('COMMIT');
      return NextResponse.json({ account: { id: account.account_id, username: account.username, projectSlug: account.project_slug }, bootstrapPassword }, {
        headers: { 'cache-control': 'no-store', pragma: 'no-cache' },
      });
    } catch {
      await client.query('ROLLBACK').catch(() => undefined);
      return NextResponse.json({ error: 'Project account credentials could not be reset' }, { status: 503 });
    } finally {
      client.release();
    }
  } catch {
    return NextResponse.json({ error: 'Project account credentials could not be reset' }, { status: 503 });
  }
}

export async function DELETE(request: Request) {
  const access = await requireAdminRequest(request, true);
  if ('response' in access) return access.response;
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return NextResponse.json({ error: 'JSON content type is required' }, { status: 415 });
  }
  let input: { accountId?: unknown };
  try {
    input = await readBoundedJson(request, 4_096) as { accountId?: unknown };
  } catch {
    return NextResponse.json({ error: 'A valid, bounded JSON object is required' }, { status: 400 });
  }
  if (typeof input.accountId !== 'string' || !uuidPattern.test(input.accountId)) return NextResponse.json({ error: 'A valid project account is required' }, { status: 400 });
  const client = await inferenceDb().connect();
  try {
    await client.query('BEGIN');
    const result = await client.query<{ project_id: string }>(
      `UPDATE inference_relay.project_accounts a SET status = 'suspended', updated_at = now()
       WHERE a.account_id = $1 AND a.status = 'active' RETURNING a.project_id`,
      [input.accountId],
    );
    if (result.rowCount !== 1) {
      await client.query('ROLLBACK');
      return NextResponse.json({ error: 'Active project account was not found' }, { status: 404 });
    }
    await client.query(
      `UPDATE inference_relay.project_account_sessions SET revoked_at = now()
       WHERE account_id = $1 AND revoked_at IS NULL`,
      [input.accountId],
    );
    const audit = await client.query(
      `INSERT INTO inference_relay.audit_events (actor_user_id, action, target_type, target_id, safe_metadata)
       SELECT u.user_id, 'project_account.suspended', 'project_account', $1,
              jsonb_build_object('project_id', $2::uuid)
       FROM inference_relay.users u WHERE u.hashpass_user_id = $3 AND u.status = 'active'`,
      [input.accountId, result.rows[0]!.project_id, access.session.userId],
    );
    if (audit.rowCount !== 1) throw new Error('Audit record could not be written');
    await client.query('COMMIT');
    return NextResponse.json({ status: 'suspended' }, { headers: { 'cache-control': 'no-store' } });
  } catch {
    await client.query('ROLLBACK').catch(() => undefined);
    return NextResponse.json({ error: 'Project account could not be suspended' }, { status: 503 });
  } finally {
    client.release();
  }
}
