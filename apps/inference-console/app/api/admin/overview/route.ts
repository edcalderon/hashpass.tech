import { NextResponse } from 'next/server';
import { loadAdminConsoleSnapshot } from '@/lib/server/admin-console';
import { requireAdminRequest } from '@/lib/server/admin-http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const access = await requireAdminRequest(request);
  if ('response' in access) return access.response;
  try {
    const snapshot = await loadAdminConsoleSnapshot();
    return NextResponse.json(snapshot, { headers: { 'cache-control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Internal admin state is temporarily unavailable' }, { status: 503 });
  }
}
