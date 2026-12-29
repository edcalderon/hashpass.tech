import { NextResponse } from 'next/server';
import { resolveInferenceSession, sessionCookieName, sessionCookieOptions } from '@/lib/server/auth';
import { projectAccountSessionCookieOptions, projectSessionCookieName, resolveProjectAccountSession } from '@/lib/server/project-auth';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  let adminCheckFailed = false;
  try {
    const session = await resolveInferenceSession(request);
    if (session) return NextResponse.json({
      authenticated: true,
      user: { id: session.userId, email: session.email, emailVerified: session.emailVerified, globalAdmin: session.globalAdmin, authMethod: 'hashpass' },
      csrfToken: session.csrfToken,
    }, { headers: { 'cache-control': 'no-store' } });
  } catch {
    adminCheckFailed = true;
  }

  try {
    const projectSession = await resolveProjectAccountSession(request);
    if (projectSession) return NextResponse.json({
      authenticated: true,
      user: {
        id: projectSession.accountId,
        username: projectSession.username,
        email: null,
        emailVerified: false,
        globalAdmin: false,
        authMethod: 'project',
        mustChangePassword: projectSession.mustChangePassword,
        project: { id: projectSession.projectId, slug: projectSession.projectSlug, name: projectSession.projectName },
      },
      csrfToken: projectSession.csrfToken,
    }, { headers: { 'cache-control': 'no-store' } });
  } catch {
    return NextResponse.json({ authenticated: false, error: 'Session validation is unavailable' }, { status: 503, headers: { 'cache-control': 'no-store' } });
  }

  if (adminCheckFailed) return NextResponse.json({ authenticated: false, error: 'Session validation is unavailable' }, { status: 503, headers: { 'cache-control': 'no-store' } });
  const response = NextResponse.json({ authenticated: false, ...(adminCheckFailed ? { error: 'Session validation is unavailable' } : {}) }, { headers: { 'cache-control': 'no-store' } });
  response.cookies.set(sessionCookieName(), '', sessionCookieOptions(0));
  response.cookies.set(projectSessionCookieName(), '', projectAccountSessionCookieOptions(0));
  return response;
}
