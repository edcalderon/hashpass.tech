import { NextResponse } from 'next/server';
import { flowCookieName, sessionCookieName, sessionCookieOptions, requestHasAllowedOrigin } from '@/lib/server/auth';
import { csrfTokenForSession, safeEqualText } from '@/lib/server/crypto';
import { createInferenceSession, InferenceAdminAccessDeniedError } from '@/lib/server/auth';
import { deleteInferenceQrFlow, pollInferenceQrFlow } from '@/lib/server/qr-flow';
import { readCookieValue } from '@/lib/server/request-security';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  if (!requestHasAllowedOrigin(request)) {
    return NextResponse.json({ error: 'Origin is not allowed' }, { status: 403 });
  }
  const flowId = readCookieValue(request.headers.get('cookie'), flowCookieName());
  const suppliedCsrf = request.headers.get('x-hashpass-flow-csrf');
  if (!flowId || !suppliedCsrf || !safeEqualText(suppliedCsrf, csrfTokenForSession(flowId))) {
    return NextResponse.json({ error: 'Sign-in flow is invalid or expired' }, { status: 401 });
  }

  try {
    const result = await pollInferenceQrFlow(flowId);
    if (result.status === 'pending') {
      return NextResponse.json({ status: 'pending', expiresAt: result.expiresAt, relyingParty: result.relyingParty }, {
        headers: { 'cache-control': 'no-store' },
      });
    }
    if (result.status === 'denied' || result.status === 'expired') {
      await deleteInferenceQrFlow(flowId);
      const response = NextResponse.json({ status: result.status }, { headers: { 'cache-control': 'no-store' } });
      response.cookies.set(flowCookieName(), '', sessionCookieOptions(0));
      return response;
    }
    if (!result.session) {
      return NextResponse.json({ error: 'Sign-in did not produce a session' }, { status: 502 });
    }

    const session = await createInferenceSession({
      access_token: result.session.tokens.accessToken,
      refresh_token: result.session.tokens.refreshToken,
    }, result.session.clientContext);
    const response = NextResponse.json({
      status: 'authenticated',
      user: {
        id: session.identity.userId,
        email: session.identity.email,
        emailVerified: session.identity.emailVerified,
        globalAdmin: session.globalAdmin,
      },
      csrfToken: session.csrfToken,
    }, { headers: { 'cache-control': 'no-store' } });
    response.cookies.set(sessionCookieName(), session.id, sessionCookieOptions(8 * 60 * 60));
    response.cookies.set(flowCookieName(), '', sessionCookieOptions(0));
    return response;
  } catch (error) {
    await deleteInferenceQrFlow(flowId).catch(() => undefined);
    if (error instanceof InferenceAdminAccessDeniedError) {
      const response = NextResponse.json(
        { status: 'denied', reason: 'internal_admin_only' },
        { status: 403, headers: { 'cache-control': 'no-store' } },
      );
      response.cookies.set(flowCookieName(), '', sessionCookieOptions(0));
      return response;
    }
    const response = NextResponse.json({ error: 'HASHPASS sign-in could not be completed' }, { status: 502 });
    response.cookies.set(flowCookieName(), '', sessionCookieOptions(0));
    return response;
  }
}
