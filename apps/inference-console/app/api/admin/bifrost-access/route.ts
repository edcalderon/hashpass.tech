import { NextResponse } from 'next/server';
import { requireAdminRequest } from '@/lib/server/admin-http';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  const access = await requireAdminRequest(request);
  if ('response' in access) return access.response;
  return new NextResponse(null, { status: 204, headers: { 'cache-control': 'no-store' } });
}
