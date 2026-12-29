import { NextResponse } from 'next/server';
import { readBoundedJson } from '@/lib/server/admin-http';
import { partnerAccountProvisioningConfigured, partnerAccountProvisioningEnabled } from '@/lib/server/config';
import { inferenceDb } from '@/lib/server/database';
import {
  clearProjectLoginFailures,
  checkUnknownProjectPassword,
  createProjectAccountSession,
  projectAccountSessionCookieOptions,
  projectLoginLocked,
  projectLoginSourceHash,
  projectSessionCookieName,
  recordProjectLoginFailure,
  requestHasProjectOrigin,
  verifyProjectPassword,
} from '@/lib/server/project-auth';
import type { ProjectPasswordLoginInput } from '../../types/AuthRoutes.types';

export const runtime = 'nodejs';

function cleanIdentifier(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const identifier = value.trim().toLowerCase();
  if (identifier.length > 254) return null;
  if (/^[a-z0-9][a-z0-9._-]{2,63}$/.test(identifier)) return identifier;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)) return identifier;
  return null;
}

export async function POST(request: Request) {
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return NextResponse.json({ error: 'JSON content type is required' }, { status: 415, headers: { 'cache-control': 'no-store' } });
  }
  if (!requestHasProjectOrigin(request)) {
    return NextResponse.json({ error: 'Origin is not allowed' }, { status: 403, headers: { 'cache-control': 'no-store' } });
  }
  if (!partnerAccountProvisioningConfigured()) {
    return NextResponse.json({ error: 'Project account sign-in is not enabled' }, { status: 503, headers: { 'cache-control': 'no-store' } });
  }

  let input: ProjectPasswordLoginInput;
  try {
    input = await readBoundedJson(request, 4_096) as ProjectPasswordLoginInput;
  } catch {
    return NextResponse.json({ error: 'A valid, bounded JSON object is required' }, { status: 400, headers: { 'cache-control': 'no-store' } });
  }
  const identifier = cleanIdentifier(input.identifier ?? input.username);
  const password = typeof input.password === 'string' && input.password.length <= 256 ? input.password : '';
  if (!identifier || !password) {
    return NextResponse.json({ error: 'Username or password is incorrect' }, { status: 401, headers: { 'cache-control': 'no-store' } });
  }

  try {
    const sourceHash = projectLoginSourceHash(request);
    if (await projectLoginLocked(identifier, sourceHash)) {
      return NextResponse.json({ error: 'Too many sign-in attempts. Try again later.' }, { status: 429, headers: { 'cache-control': 'no-store', 'retry-after': '900' } });
    }
    const result = await inferenceDb().query<{ account_id: string; password_hash: string; project_slug: string }>(
      `SELECT a.account_id, a.password_hash, p.slug AS project_slug
       FROM inference_relay.project_accounts a
       JOIN inference_relay.projects p ON p.project_id = a.project_id
       WHERE (a.username = $1 OR lower(a.recovery_email) = $1)
         AND a.status = 'active' AND p.status = 'active'
         AND p.project_kind = 'partner' AND p.partner_approval_reference IS NOT NULL
         AND length(btrim(p.partner_approval_reference)) > 0
       LIMIT 1`,
      [identifier],
    );
    const account = result.rows[0];
    if (account && !partnerAccountProvisioningEnabled(account.project_slug)) {
      await checkUnknownProjectPassword(password);
      await recordProjectLoginFailure(identifier, sourceHash);
      return NextResponse.json({ error: 'Username or password is incorrect' }, { status: 401, headers: { 'cache-control': 'no-store' } });
    }
    const valid = account ? await verifyProjectPassword(password, account.password_hash) : await checkUnknownProjectPassword(password).then(() => false);
    if (!valid || !account) {
      await recordProjectLoginFailure(identifier, sourceHash);
      return NextResponse.json({ error: 'Username or password is incorrect' }, { status: 401, headers: { 'cache-control': 'no-store' } });
    }
    await clearProjectLoginFailures(identifier, sourceHash);
    const session = await createProjectAccountSession(account.account_id);
    if (!session) return NextResponse.json({ error: 'Project account is not active' }, { status: 403, headers: { 'cache-control': 'no-store' } });

    const response = NextResponse.json({
      authenticated: true,
      user: {
        id: session.accountId,
        username: session.username,
        project: { id: session.projectId, slug: session.projectSlug, name: session.projectName },
        globalAdmin: false,
        authMethod: 'project',
        mustChangePassword: session.mustChangePassword,
      },
      csrfToken: session.csrfToken,
    }, { headers: { 'cache-control': 'no-store' } });
    response.cookies.set(projectSessionCookieName(), session.sessionId, projectAccountSessionCookieOptions(8 * 60 * 60));
    return response;
  } catch {
    return NextResponse.json({ error: 'Project sign-in is temporarily unavailable' }, { status: 503, headers: { 'cache-control': 'no-store' } });
  }
}
