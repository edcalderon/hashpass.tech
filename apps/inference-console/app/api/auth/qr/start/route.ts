import { NextResponse } from 'next/server';
import { flowCookieName, requestHasAllowedOrigin, sessionCookieOptions } from '@/lib/server/auth';
import { beginInferenceQrLogin } from '@/lib/server/qr-flow';
import { csrfTokenForSession } from '@/lib/server/crypto';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  if (!requestHasAllowedOrigin(request)) {
    return NextResponse.json({ error: 'Origin is not allowed' }, { status: 403 });
  }

  try {
    const { flowId, challenge } = await beginInferenceQrLogin();
    const response = NextResponse.json({
      status: 'pending',
      challengeId: challenge.id,
      qrUrl: challenge.qrUrl,
      expiresAt: challenge.expiresAt,
      relyingParty: challenge.relyingParty,
      flowCsrfToken: csrfTokenForSession(flowId),
    }, { headers: { 'cache-control': 'no-store' } });
    response.cookies.set(flowCookieName(), flowId, sessionCookieOptions(180));
    return response;
  } catch {
    return NextResponse.json({ error: 'HASHPASS sign-in could not start' }, { status: 503 });
  }
}
