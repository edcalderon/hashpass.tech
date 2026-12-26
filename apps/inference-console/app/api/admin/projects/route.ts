import { NextResponse } from 'next/server';
import { inferenceDb } from '@/lib/server/database';
import { readBoundedJson, requireAdminRequest } from '@/lib/server/admin-http';
import type { ProjectInput } from '../types/AdminRoutes.types';

export const runtime = 'nodejs';

function cleanText(value: unknown, maximum: number): string | null {
  if (typeof value !== 'string') return null;
  const result = value.trim();
  return result.length > 0 && result.length <= maximum ? result : null;
}

export async function POST(request: Request) {
  const access = await requireAdminRequest(request, true);
  if ('response' in access) return access.response;
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return NextResponse.json({ error: 'JSON content type is required' }, { status: 415 });
  }

  let input: ProjectInput;
  try {
    input = await readBoundedJson(request) as ProjectInput;
  } catch {
    return NextResponse.json({ error: 'A valid, bounded JSON object is required' }, { status: 400 });
  }

  const slug = cleanText(input.slug, 64)?.toLowerCase();
  const displayName = cleanText(input.displayName, 120);
  const appKey = cleanText(input.appKey, 120)?.toLowerCase();
  const description = typeof input.description === 'string' ? input.description.trim().slice(0, 1000) : '';
  if (!slug || !/^[a-z0-9][a-z0-9-]{1,62}$/.test(slug)) {
    return NextResponse.json({ error: 'Scope slug must use 2–63 lowercase letters, digits, or hyphens' }, { status: 400 });
  }
  if (!displayName || !appKey || !/^[a-z0-9][a-z0-9._-]{1,119}$/.test(appKey)) {
    return NextResponse.json({ error: 'A display name and valid internal application key are required' }, { status: 400 });
  }

  const client = await inferenceDb().connect();
  try {
    await client.query('BEGIN');
    const project = await client.query<{ project_id: string; slug: string; display_name: string; app_key: string; status: string; created_at: Date }>(
      `INSERT INTO inference_relay.projects (slug, display_name, app_key, description, created_by_user_id)
       SELECT $1, $2, $3, $4, u.user_id
       FROM inference_relay.users u
       WHERE u.hashpass_user_id = $5 AND u.status = 'active'
       RETURNING project_id, slug, display_name, app_key, status, created_at`,
      [slug, displayName, appKey, description, access.session.userId],
    );
    if (project.rowCount !== 1) throw new Error('Active admin record was not found');
    await client.query(
      `INSERT INTO inference_relay.audit_events (actor_user_id, action, target_type, target_id, safe_metadata)
       SELECT u.user_id, 'scope.created', 'internal_scope', $1,
              jsonb_build_object('slug', $2::text, 'app_key', $3::text)
       FROM inference_relay.users u WHERE u.hashpass_user_id = $4 AND u.status = 'active'`,
      [project.rows[0]!.project_id, slug, appKey, access.session.userId],
    );
    await client.query('COMMIT');
    return NextResponse.json({
      project: {
        id: project.rows[0]!.project_id,
        slug: project.rows[0]!.slug,
        displayName: project.rows[0]!.display_name,
        appKey: project.rows[0]!.app_key,
        status: project.rows[0]!.status,
        createdAt: project.rows[0]!.created_at.toISOString(),
      },
    }, { status: 201, headers: { 'cache-control': 'no-store' } });
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined);
    const code = (error as { code?: string }).code;
    if (code === '23505') return NextResponse.json({ error: 'That scope slug or application key already exists' }, { status: 409 });
    if (code === '23514') return NextResponse.json({ error: 'The scope values did not satisfy a database constraint' }, { status: 400 });
    return NextResponse.json({ error: 'The internal scope could not be saved' }, { status: 503 });
  } finally {
    client.release();
  }
}
