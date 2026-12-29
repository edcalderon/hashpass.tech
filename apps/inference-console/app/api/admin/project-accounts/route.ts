import { randomBytes } from 'node:crypto';
import { NextResponse } from 'next/server';
import { readBoundedJson, requireAdminRequest } from '@/lib/server/admin-http';
import { partnerAccountProvisioningEnabled } from '@/lib/server/config';
import { inferenceDb } from '@/lib/server/database';
import { hashProjectPassword } from '@/lib/server/project-auth';
import type {
  ProjectAccountInput,
  ProjectAccountRecoveryEmailInput,
  ProjectAccountResetInput,
} from '../types/AdminRoutes.types';

export const runtime = 'nodejs';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function cleanUsername(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const normalized = value.trim().toLowerCase();
  return /^[a-z0-9][a-z0-9._-]{2,63}$/.test(normalized) ? normalized : null;
}

function cleanRecoveryEmail(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const normalized = value.trim().toLowerCase();
  if (normalized.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) return null;
  return normalized;
}

export async function GET(request: Request) {
  const access = await requireAdminRequest(request);
  if ('response' in access) return access.response;
  const projectId = new URL(request.url).searchParams.get('projectId');
  if (!projectId || !uuidPattern.test(projectId)) {
    return NextResponse.json({ error: 'A valid partner project is required', provisioningEnabled: false }, { status: 400, headers: { 'cache-control': 'no-store' } });
  }
  let provisioningEnabled = false;
  try {
    const project = await inferenceDb().query<{ slug: string }>(
      `SELECT slug FROM inference_relay.projects
       WHERE project_id = $1 AND project_kind = 'partner' AND status = 'active'
         AND partner_approval_reference IS NOT NULL AND length(btrim(partner_approval_reference)) > 0
       LIMIT 1`,
      [projectId],
    );
    provisioningEnabled = project.rows[0]
      ? partnerAccountProvisioningEnabled(project.rows[0].slug)
      : false;
    const result = await inferenceDb().query<{
      account_id: string;
      username: string;
      recovery_email: string | null;
      status: string;
      must_change_password: boolean;
      last_seen_at: Date | null;
      created_at: Date;
      updated_at: Date;
    }>(
      `SELECT a.account_id, a.username, a.recovery_email, a.status, a.must_change_password,
              (SELECT max(s.last_seen_at)
               FROM inference_relay.project_account_sessions s
               WHERE s.account_id = a.account_id) AS last_seen_at,
              a.created_at, a.updated_at
       FROM inference_relay.project_accounts a
       JOIN inference_relay.projects p ON p.project_id = a.project_id
       WHERE a.project_id = $1 AND p.project_kind = 'partner'
       ORDER BY a.created_at DESC`,
      [projectId],
    );
    return NextResponse.json({ accounts: result.rows.map((row) => ({
      id: row.account_id,
      username: row.username,
      recoveryEmail: row.recovery_email,
      status: row.status,
      mustChangePassword: row.must_change_password,
      lastSeenAt: row.last_seen_at?.toISOString() ?? null,
      createdAt: row.created_at.toISOString(),
      updatedAt: row.updated_at.toISOString(),
    })), provisioningEnabled }, { headers: { 'cache-control': 'no-store' } });
  } catch {
    return NextResponse.json({
      error: 'The account inventory is temporarily unavailable.',
      provisioningEnabled,
    }, { status: 503, headers: { 'cache-control': 'no-store' } });
  }
}

export async function POST(request: Request) {
  const access = await requireAdminRequest(request, true);
  if ('response' in access) return access.response;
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
  const recoveryEmail = cleanRecoveryEmail(input.recoveryEmail);
  const passwordMode = input.passwordMode ?? 'temporary';
  const permanentPassword = typeof input.password === 'string' ? input.password : '';
  if (!uuidPattern.test(projectId) || !accountUsername || !recoveryEmail) {
    return NextResponse.json({ error: 'Choose an active approved partner project and enter a valid username and email' }, { status: 400 });
  }
  if (passwordMode !== 'temporary' && passwordMode !== 'permanent') {
    return NextResponse.json({ error: 'Choose a supported account password setup' }, { status: 400 });
  }
  if (passwordMode === 'permanent' && (permanentPassword.length < 12 || permanentPassword.length > 256)) {
    return NextResponse.json({ error: 'A permanent password must be between 12 and 256 characters' }, { status: 400 });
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
  if (!partnerAccountProvisioningEnabled(projectRow.slug)) {
    return NextResponse.json({ error: 'Partner account provisioning is disabled for this project' }, { status: 503 });
  }

  try {
    const bootstrapPassword = passwordMode === 'temporary' ? randomBytes(32).toString('base64url') : null;
    const passwordHash = await hashProjectPassword(bootstrapPassword ?? permanentPassword);
    const client = await inferenceDb().connect();
    try {
      await client.query('BEGIN');
      const inserted = await client.query<{ account_id: string }>(
        `INSERT INTO inference_relay.project_accounts
           (project_id, username, recovery_email, password_hash, must_change_password, created_by_user_id)
         SELECT $1, $2, $3, $4, $5, u.user_id
         FROM inference_relay.users u
         WHERE u.hashpass_user_id = $6 AND u.status = 'active'
         RETURNING account_id`,
        [projectRow.project_id, accountUsername, recoveryEmail, passwordHash, passwordMode === 'temporary', access.session.userId],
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
        account: {
          id: inserted.rows[0]!.account_id,
          username: accountUsername,
          recoveryEmail,
          projectSlug: projectRow.slug,
          status: 'active',
          mustChangePassword: passwordMode === 'temporary',
        },
        ...(bootstrapPassword ? { bootstrapPassword } : {}),
      }, { status: 201, headers: { 'cache-control': 'no-store', pragma: 'no-cache' } });
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      if ((error as { code?: string }).code === '23505') return NextResponse.json({ error: 'That username or recovery email is already assigned' }, { status: 409 });
      return NextResponse.json({ error: 'Project account could not be saved' }, { status: 503 });
    } finally {
      client.release();
    }
  } catch {
    return NextResponse.json({ error: 'Project account could not be saved' }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  const access = await requireAdminRequest(request, true);
  if ('response' in access) return access.response;
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return NextResponse.json({ error: 'JSON content type is required' }, { status: 415 });
  }
  let input: ProjectAccountRecoveryEmailInput;
  try {
    input = await readBoundedJson(request, 4_096) as ProjectAccountRecoveryEmailInput;
  } catch {
    return NextResponse.json({ error: 'A valid, bounded JSON object is required' }, { status: 400 });
  }
  const recoveryEmail = cleanRecoveryEmail(input.recoveryEmail);
  if (typeof input.accountId !== 'string' || !uuidPattern.test(input.accountId) || !recoveryEmail) {
    return NextResponse.json({ error: 'A valid project account and email are required' }, { status: 400 });
  }
  const client = await inferenceDb().connect();
  try {
    await client.query('BEGIN');
    const result = await client.query<{ account_id: string; username: string; project_slug: string }>(
      `UPDATE inference_relay.project_accounts a
       SET recovery_email = $2, updated_at = now()
       FROM inference_relay.projects p
       WHERE a.account_id = $1 AND a.project_id = p.project_id
         AND a.status IN ('active', 'suspended') AND p.status = 'active' AND p.project_kind = 'partner'
         AND p.partner_approval_reference IS NOT NULL AND length(btrim(p.partner_approval_reference)) > 0
       RETURNING a.account_id, a.username, p.slug AS project_slug`,
      [input.accountId, recoveryEmail],
    );
    const account = result.rows[0];
    if (!account) {
      await client.query('ROLLBACK');
      return NextResponse.json({ error: 'Active project account was not found' }, { status: 404 });
    }
    if (!partnerAccountProvisioningEnabled(account.project_slug)) {
      await client.query('ROLLBACK');
      return NextResponse.json({ error: 'Partner account provisioning is disabled for this project' }, { status: 503 });
    }
    await client.query(
      `UPDATE inference_relay.project_password_reset_tokens
       SET revoked_at = now()
       WHERE account_id = $1 AND consumed_at IS NULL AND revoked_at IS NULL`,
      [account.account_id],
    );
    const audit = await client.query(
      `INSERT INTO inference_relay.audit_events (actor_user_id, action, target_type, target_id, safe_metadata)
       SELECT u.user_id, 'project_account.recovery_email_updated', 'project_account', $1,
              jsonb_build_object('project_slug', $2::text, 'username', $3::text)
       FROM inference_relay.users u WHERE u.hashpass_user_id = $4 AND u.status = 'active'`,
      [account.account_id, account.project_slug, account.username, access.session.userId],
    );
    if (audit.rowCount !== 1) throw new Error('Audit record could not be written');
    await client.query('COMMIT');
    return NextResponse.json({ account: { id: account.account_id, username: account.username, recoveryEmail } }, { headers: { 'cache-control': 'no-store' } });
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined);
    if ((error as { code?: string }).code === '23505') {
      return NextResponse.json({ error: 'That email is already assigned to another project account' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Project account email could not be saved' }, { status: 503 });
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
           AND p.partner_approval_reference IS NOT NULL AND length(btrim(p.partner_approval_reference)) > 0
         RETURNING a.account_id, a.project_id, p.slug AS project_slug, a.username`,
        [input.accountId, passwordHash],
      );
      const account = updated.rows[0];
      if (!account) {
        await client.query('ROLLBACK');
        return NextResponse.json({ error: 'Active project account was not found' }, { status: 404 });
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
        `UPDATE inference_relay.project_password_reset_tokens SET revoked_at = now()
         WHERE account_id = $1 AND consumed_at IS NULL AND revoked_at IS NULL`,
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
    const result = await client.query<{ project_id: string; project_slug: string }>(
      `UPDATE inference_relay.project_accounts a SET status = 'suspended', updated_at = now()
       FROM inference_relay.projects p
       WHERE a.account_id = $1 AND a.project_id = p.project_id AND a.status = 'active'
         AND p.status = 'active' AND p.project_kind = 'partner'
         AND p.partner_approval_reference IS NOT NULL AND length(btrim(p.partner_approval_reference)) > 0
       RETURNING a.project_id, p.slug AS project_slug`,
      [input.accountId],
    );
    if (result.rowCount !== 1) {
      await client.query('ROLLBACK');
      return NextResponse.json({ error: 'Active project account was not found' }, { status: 404 });
    }
    if (!partnerAccountProvisioningEnabled(result.rows[0]!.project_slug)) {
      await client.query('ROLLBACK');
      return NextResponse.json({ error: 'Partner account provisioning is disabled for this project' }, { status: 503 });
    }
    await client.query(
      `UPDATE inference_relay.project_account_sessions SET revoked_at = now()
       WHERE account_id = $1 AND revoked_at IS NULL`,
      [input.accountId],
    );
    await client.query(
      `UPDATE inference_relay.project_mcp_access_tokens SET revoked_at = now()
       WHERE account_id = $1 AND revoked_at IS NULL`,
      [input.accountId],
    );
    await client.query(
      `UPDATE inference_relay.project_mcp_authorization_codes SET consumed_at = now()
       WHERE account_id = $1 AND consumed_at IS NULL`,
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
