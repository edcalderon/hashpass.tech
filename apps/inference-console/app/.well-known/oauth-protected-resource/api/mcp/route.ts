import { NextResponse } from 'next/server';
import { inferenceMcpIssuerUrl, inferenceMcpResourceUrl } from '@/lib/server/config';
import { MCP_INFERENCE_SCOPES } from '@/lib/server/project-oauth';

export const runtime = 'nodejs';

export async function GET() {
  try {
    return NextResponse.json({
      resource: inferenceMcpResourceUrl(),
      authorization_servers: [inferenceMcpIssuerUrl()],
      scopes_supported: MCP_INFERENCE_SCOPES,
      resource_documentation: 'https://hashpass.club/documentation/developers/inference-api',
    }, { headers: { 'cache-control': 'public, max-age=300' } });
  } catch {
    return NextResponse.json({ error: 'Protected resource metadata is unavailable' }, { status: 503, headers: { 'cache-control': 'no-store' } });
  }
}
