import { NextResponse } from 'next/server';
import { readBoundedJson, requireAdminRequest } from '@/lib/server/admin-http';
import { partnerAccountProvisioningEnabled } from '@/lib/server/config';
import { inferenceDb } from '@/lib/server/database';
import { sendProjectPasswordResetLink } from '@/lib/server/project-password-reset';
import type { ProjectAccountResetLinkInput } from '../../types/AdminRoutes.types';

export const runtime = 'nodejs';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  const access = await requireAdminRequest(request, true);
  if ('response' in access) return access.response;
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return NextResponse.json({ error: 'JSON content type is required' }, { status: 415 });
  }
  let input: ProjectAccountResetLinkInput;
  try {
    input = await readBoundedJson(request, 4_096) as ProjectAccountResetLinkInput;
  } catch {
    return NextResponse.json({ error: 'A valid, bounded JSON object is required' }, { status: 400 });
  }
  if (typeof input.accountId !== 'string' || !uuidPattern.test(input.accountId)) {
    return NextResponse.json({ error: 'A valid project account is required' }, { status: 400 });
  }

  let projectSlug: string | null = null;
  try {
    const project = await inferenceDb().query<{ project_slug: string }>(
      `SELECT p.slug AS project_slug
       FROM inference_relay.project_accounts a
       JOIN inference_relay.projects p ON p.project_id = a.project_id
       WHERE a.account_id = $1 AND a.status = 'active' AND p.status = 'active'
         AND p.project_kind = 'partner' AND p.partner_approval_reference IS NOT NULL
         AND length(btrim(p.partner_approval_reference)) > 0
       LIMIT 1`,
      [input.accountId],
    );
    projectSlug = project.rows[0]?.project_slug ?? null;
  } catch {
    return NextResponse.json({ error: 'The account inventory is temporarily unavailable' }, { status: 503 });
  }
  if (!projectSlug) return NextResponse.json({ error: 'Active project account was not found' }, { status: 404 });
  if (!partnerAccountProvisioningEnabled(projectSlug)) {
    return NextResponse.json({ error: 'Partner account provisioning is disabled for this project' }, { status: 503 });
  }

  const result = await sendProjectPasswordResetLink(input.accountId, access.session.userId);
  if (result.status === 'missing_email') return NextResponse.json({ error: 'Add a recovery email before sending a reset link' }, { status: 409 });
  if (result.status === 'account_unavailable') return NextResponse.json({ error: 'Active project account was not found' }, { status: 404 });
  if (result.status === 'email_unavailable') return NextResponse.json({ error: 'The reset email could not be sent' }, { status: 503 });
  return NextResponse.json({ status: 'sent' }, { headers: { 'cache-control': 'no-store' } });
}
