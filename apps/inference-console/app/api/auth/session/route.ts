import { NextResponse } from 'next/server';
import { resolveInferenceSession, sessionCookieName, sessionCookieOptions } from '@/lib/server/auth';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  try {
    const session = await resolveInferenceSession(request);
    if (!session) {
      const response = NextResponse.json({ authenticated: false }, { headers: { 'cache-control': 'no-store' } });
      response.cookies.set(sessionCookieName(), '', sessionCookieOptions(0));
      return response;
    }
    return NextResponse.json({
      authenticated: true,
      user: {
        id: session.userId,
        email: session.email,
        emailVerified: session.emailVerified,
        globalAdmin: session.globalAdmin,
      },
      csrfToken: session.csrfToken,
    }, { headers: { 'cache-control': 'no-store' } });
  } catch {
    return NextResponse.json({ authenticated: false, error: 'Session validation is unavailable' }, { status: 503, headers: { 'cache-control': 'no-store' } });
  }
}
