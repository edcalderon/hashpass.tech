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

export const runtime = 'nodejs';

function cookieValue(request: Request, name: string): string | null {
  const raw = request.headers.get('cookie');
  if (!raw) return null;
  for (const part of raw.split(';')) {
    const index = part.indexOf('=');
    if (index < 0 || part.slice(0, index).trim() !== name) continue;
    return decodeURIComponent(part.slice(index + 1).trim());
  }
  return null;
}

export async function POST(request: Request) {
  if (!requestHasAllowedOrigin(request)) {
    return NextResponse.json({ error: 'Origin is not allowed' }, { status: 403 });
  }
  const session = await resolveInferenceSession(request).catch(() => null);
  if (session && !requestHasCsrf(request, session)) {
    return NextResponse.json({ error: 'CSRF validation failed' }, { status: 403 });
  }

  const flowId = cookieValue(request, '__Host-hashpass-inference-flow') ?? cookieValue(request, 'hashpass-inference-flow');
  if (flowId) await deleteInferenceQrFlow(flowId).catch(() => undefined);
  await revokeInferenceSession(request).catch(() => undefined);

  const response = NextResponse.json({ authenticated: false }, { headers: { 'cache-control': 'no-store' } });
  response.headers.append('set-cookie', clearCookieHeader(sessionCookieName()));
  response.headers.append('set-cookie', clearCookieHeader('__Host-hashpass-inference-flow'));
  response.headers.append('set-cookie', clearCookieHeader('hashpass-inference-flow'));
  return response;
}
