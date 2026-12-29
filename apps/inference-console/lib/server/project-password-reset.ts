import { randomBytes } from 'node:crypto';
import type { PoolClient } from 'pg';
import { inferenceDb } from './database';
import { hashOpaqueId } from './crypto';
import { sendProjectPasswordResetEmail } from './project-password-reset-email';
import type { ProjectPasswordResetDelivery } from './types/ProjectPasswordReset.types';

export async function sendProjectPasswordResetLink(
  accountId: string,
  requestedByHashpassUserId?: string,
): Promise<ProjectPasswordResetDelivery> {
  const token = randomBytes(32).toString('base64url');
  const tokenHash = hashOpaqueId(token);
  let client: PoolClient | null = null;
  let account: { account_id: string; username: string; recovery_email: string | null; project_slug: string } | undefined;

  try {
    client = await inferenceDb().connect();
    await client.query('BEGIN');
    const accountResult = await client.query<{
      account_id: string;
      username: string;
      recovery_email: string | null;
      project_slug: string;
    }>(
      `SELECT a.account_id, a.username, a.recovery_email, p.slug AS project_slug
       FROM inference_relay.project_accounts a
       JOIN inference_relay.projects p ON p.project_id = a.project_id
       WHERE a.account_id = $1 AND a.status = 'active' AND p.status = 'active'
         AND p.project_kind = 'partner' AND p.partner_approval_reference IS NOT NULL
         AND length(btrim(p.partner_approval_reference)) > 0
       FOR UPDATE OF a`,
      [accountId],
    );
    account = accountResult.rows[0];
    if (!account) {
      await client.query('ROLLBACK');
      return { status: 'account_unavailable' };
    }
    if (!account.recovery_email) {
      await client.query('ROLLBACK');
      return { status: 'missing_email' };
    }

    let requestedByRelayUserId: string | null = null;
    if (requestedByHashpassUserId) {
      const actor = await client.query<{ user_id: string }>(
        `SELECT user_id FROM inference_relay.users
         WHERE hashpass_user_id = $1 AND status = 'active'`,
        [requestedByHashpassUserId],
      );
      requestedByRelayUserId = actor.rows[0]?.user_id ?? null;
      if (!requestedByRelayUserId) throw new Error('Active relay administrator could not be resolved');
    }

    await client.query(
      `UPDATE inference_relay.project_password_reset_tokens
       SET revoked_at = now()
       WHERE account_id = $1 AND consumed_at IS NULL AND revoked_at IS NULL`,
      [account.account_id],
    );
    await client.query(
      `INSERT INTO inference_relay.project_password_reset_tokens
         (token_hash, account_id, requested_by_user_id, expires_at)
       VALUES ($1, $2, $3, now() + interval '30 minutes')`,
      [tokenHash, account.account_id, requestedByRelayUserId],
    );
    if (requestedByRelayUserId) {
      const audit = await client.query(
        `INSERT INTO inference_relay.audit_events (actor_user_id, action, target_type, target_id, safe_metadata)
         VALUES ($1, 'project_account.password_reset_link_sent', 'project_account', $2,
                 jsonb_build_object('project_slug', $3::text, 'username', $4::text))`,
        [requestedByRelayUserId, account.account_id, account.project_slug, account.username],
      );
      if (audit.rowCount !== 1) throw new Error('Audit record could not be written');
    } else {
      await client.query(
        `INSERT INTO inference_relay.audit_events (action, target_type, target_id, safe_metadata)
         VALUES ('project_account.password_reset_requested', 'project_account', $1,
                 jsonb_build_object('project_slug', $2::text))`,
        [account.account_id, account.project_slug],
      );
    }
    await client.query('COMMIT');
  } catch {
    if (client) await client.query('ROLLBACK').catch(() => undefined);
    return { status: 'email_unavailable' };
  } finally {
    client?.release();
  }

  if (!account?.recovery_email) return { status: 'account_unavailable' };
  let delivered = false;
  try {
    delivered = await sendProjectPasswordResetEmail(account.recovery_email, token);
  } catch {
    delivered = false;
  }
  if (!delivered) {
    await inferenceDb().query(
      `UPDATE inference_relay.project_password_reset_tokens
       SET revoked_at = now()
       WHERE token_hash = $1 AND consumed_at IS NULL AND revoked_at IS NULL`,
      [tokenHash],
    ).catch(() => undefined);
    return { status: 'email_unavailable' };
  }
  return { status: 'sent' };
}
