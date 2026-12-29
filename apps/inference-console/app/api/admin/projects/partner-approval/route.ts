import { NextResponse } from 'next/server';
import { inferenceDb } from '@/lib/server/database';
import { readBoundedJson, requireAdminRequest } from '@/lib/server/admin-http';
import type { ProjectPartnerApprovalInput } from '../../types/AdminRoutes.types';

export const runtime = 'nodejs';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function cleanApprovalReference(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const reference = value.trim();
  return reference.length > 0 && reference.length <= 500 && !/[\r\n\u0000]/.test(reference)
    ? reference
    : null;
}

export async function POST(request: Request) {
  const access = await requireAdminRequest(request, true);
  if ('response' in access) return access.response;
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return NextResponse.json({ error: 'JSON content type is required' }, { status: 415 });
  }

  let input: ProjectPartnerApprovalInput;
  try {
    input = await readBoundedJson(request, 4_096) as ProjectPartnerApprovalInput;
  } catch {
    return NextResponse.json({ error: 'A valid, bounded JSON object is required' }, { status: 400 });
  }

  const projectId = typeof input.projectId === 'string' ? input.projectId.trim() : '';
  const partnerApprovalReference = cleanApprovalReference(input.partnerApprovalReference);
  if (!uuidPattern.test(projectId)) {
    return NextResponse.json({ error: 'A valid project is required' }, { status: 400 });
  }
  if (!partnerApprovalReference) {
    return NextResponse.json({ error: 'Enter a valid partner approval reference' }, { status: 400 });
  }

  const client = await inferenceDb().connect();
  try {
    await client.query('BEGIN');
    const converted = await client.query<{
      project_id: string;
      slug: string;
      display_name: string;
      project_kind: string;
      partner_approval_reference: string;
      status: string;
    }>(
      `UPDATE inference_relay.projects p
       SET project_kind = 'partner',
           partner_approval_reference = $2,
           partner_approved_by_user_id = u.user_id,
           partner_approved_at = now()
       FROM inference_relay.users u
       WHERE p.project_id = $1
         AND p.project_kind = 'first_party'
         AND p.status = 'active'
         AND u.hashpass_user_id = $3
         AND u.status = 'active'
       RETURNING p.project_id, p.slug, p.display_name, p.project_kind,
                 p.partner_approval_reference, p.status`,
      [projectId, partnerApprovalReference, access.session.userId],
    );
    const project = converted.rows[0];
    if (!project) {
      await client.query('ROLLBACK');
      return NextResponse.json({
        error: 'Only an active first-party project can be converted to an approved partner',
      }, { status: 409 });
    }

    const audit = await client.query(
      `INSERT INTO inference_relay.audit_events (actor_user_id, action, target_type, target_id, safe_metadata)
       SELECT u.user_id, 'partner_project.approved', 'inference_project', $1,
              jsonb_build_object(
                'project_slug', $2::text,
                'previous_project_kind', 'first_party',
                'approval_reference', $3::text
              )
       FROM inference_relay.users u
       WHERE u.hashpass_user_id = $4 AND u.status = 'active'`,
      [project.project_id, project.slug, partnerApprovalReference, access.session.userId],
    );
    if (audit.rowCount !== 1) throw new Error('Partner approval audit record could not be written');

    await client.query('COMMIT');
    return NextResponse.json({
      project: {
        id: project.project_id,
        slug: project.slug,
        displayName: project.display_name,
        projectKind: project.project_kind,
        partnerApprovalReference: project.partner_approval_reference,
        status: project.status,
      },
    }, { headers: { 'cache-control': 'no-store' } });
  } catch {
    await client.query('ROLLBACK').catch(() => undefined);
    return NextResponse.json({ error: 'The project could not be converted to an approved partner' }, { status: 503 });
  } finally {
    client.release();
  }
}
