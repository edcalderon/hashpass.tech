import { NextResponse } from 'next/server';
import {
  clearCookieHeader,
  requestHasAllowedOrigin,
  requestHasCsrf,
  revokeInferenceSession,
  resolveInferenceSession,
  sessionCookieName,
} from '@/lib/server/auth';
import { deleteInferenceQrFlow } from '@/lib/server/qr-flow';
import { readCookieValue } from '@/lib/server/request-security';
import {
  projectAccountSessionCookieOptions,
  projectSessionCookieName,
  requestHasProjectCsrf,
  requestHasProjectOrigin,
  resolveProjectAccountSession,
  revokeProjectAccountSession,
} from '@/lib/server/project-auth';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  if (!requestHasAllowedOrigin(request) && !requestHasProjectOrigin(request)) {
    return NextResponse.json({ error: 'Origin is not allowed' }, { status: 403 });
  }
  const session = await resolveInferenceSession(request).catch(() => null);
  const projectSession = await resolveProjectAccountSession(request).catch(() => null);
  const csrfValid = Boolean(
    session && requestHasCsrf(request, session) ||
    projectSession && requestHasProjectCsrf(request, projectSession),
  );
  if ((session || projectSession) && !csrfValid) {
    return NextResponse.json({ error: 'CSRF validation failed' }, { status: 403 });
  }

  const cookieHeader = request.headers.get('cookie');
  const flowId = readCookieValue(cookieHeader, '__Host-hashpass-inference-flow') ?? readCookieValue(cookieHeader, 'hashpass-inference-flow');
  if (flowId) await deleteInferenceQrFlow(flowId).catch(() => undefined);
  await revokeInferenceSession(request).catch(() => undefined);
  await revokeProjectAccountSession(request).catch(() => undefined);

  const response = NextResponse.json({ authenticated: false }, { headers: { 'cache-control': 'no-store' } });
  response.headers.append('set-cookie', clearCookieHeader(sessionCookieName()));
  response.cookies.set(projectSessionCookieName(), '', projectAccountSessionCookieOptions(0));
  response.headers.append('set-cookie', clearCookieHeader('__Host-hashpass-inference-flow'));
  response.headers.append('set-cookie', clearCookieHeader('hashpass-inference-flow'));
  return response;
}
