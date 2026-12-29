import { after, NextResponse } from 'next/server';
import { readBoundedJson } from '@/lib/server/admin-http';
import { partnerAccountProvisioningEnabled } from '@/lib/server/config';
import { inferenceDb } from '@/lib/server/database';
import {
  projectLoginSourceHash,
  requestHasProjectOrigin,
  reserveProjectPasswordResetRequest,
} from '@/lib/server/project-auth';
import { sendProjectPasswordResetLink } from '@/lib/server/project-password-reset';
import type { ProjectPasswordResetRequestInput } from '../../../types/AuthRoutes.types';

export const runtime = 'nodejs';

const genericResponse = {
  message: 'If an active project account matches, a password reset link will be sent.',
};

function cleanIdentifier(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const normalized = value.trim().toLowerCase();
  if (normalized.length > 254) return null;
  if (/^[a-z0-9][a-z0-9._-]{2,63}$/.test(normalized)) return normalized;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) return normalized;
  return null;
}

export async function POST(request: Request) {
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return NextResponse.json({ error: 'JSON content type is required' }, { status: 415, headers: { 'cache-control': 'no-store' } });
  }
  if (!requestHasProjectOrigin(request)) {
    return NextResponse.json({ error: 'Origin is not allowed' }, { status: 403, headers: { 'cache-control': 'no-store' } });
  }
  let input: ProjectPasswordResetRequestInput;
  try {
    input = await readBoundedJson(request, 4_096) as ProjectPasswordResetRequestInput;
  } catch {
    return NextResponse.json({ error: 'A valid, bounded JSON object is required' }, { status: 400, headers: { 'cache-control': 'no-store' } });
  }
  const identifier = cleanIdentifier(input.identifier);
  if (!identifier) {
    return NextResponse.json(genericResponse, { status: 202, headers: { 'cache-control': 'no-store' } });
  }

  try {
    const sourceHash = projectLoginSourceHash(request);
    const allowed = await reserveProjectPasswordResetRequest(identifier, sourceHash);
    if (allowed) {
      after(async () => {
        try {
          const result = await inferenceDb().query<{ account_id: string; project_slug: string }>(
            `SELECT a.account_id, p.slug AS project_slug
             FROM inference_relay.project_accounts a
             JOIN inference_relay.projects p ON p.project_id = a.project_id
             WHERE a.status = 'active' AND p.status = 'active'
               AND p.project_kind = 'partner'
               AND p.partner_approval_reference IS NOT NULL
               AND length(btrim(p.partner_approval_reference)) > 0
               AND (a.username = $1 OR lower(a.recovery_email) = $1)
             LIMIT 1`,
            [identifier],
          );
          const account = result.rows[0];
          if (account && partnerAccountProvisioningEnabled(account.project_slug)) {
            await sendProjectPasswordResetLink(account.account_id);
          }
        } catch {
          // Keep account lookup and delivery failures private from the requester.
        }
      });
    }
  } catch {
    // Keep the response indistinguishable when throttling storage is unavailable.
  }
  return NextResponse.json(genericResponse, { status: 202, headers: { 'cache-control': 'no-store' } });
}
