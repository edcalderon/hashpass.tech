import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'inference-console',
    version: process.env.INFERENCE_CONSOLE_VERSION ?? 'development',
  });
}
