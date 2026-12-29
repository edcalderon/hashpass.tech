import { NextResponse } from 'next/server';
import { inferenceMcpIssuerUrl } from '@/lib/server/config';
import { MCP_INFERENCE_SCOPES } from '@/lib/server/project-oauth';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const issuer = inferenceMcpIssuerUrl();
    return NextResponse.json({
      issuer,
      authorization_endpoint: `${issuer}/authorize`,
      token_endpoint: `${issuer}/token`,
      registration_endpoint: `${issuer}/register`,
      response_types_supported: ['code'],
      grant_types_supported: ['authorization_code'],
      token_endpoint_auth_methods_supported: ['none'],
      code_challenge_methods_supported: ['S256'],
      authorization_response_iss_parameter_supported: true,
      scopes_supported: MCP_INFERENCE_SCOPES,
    }, { headers: { 'cache-control': 'public, max-age=300' } });
  } catch {
    return NextResponse.json({ error: 'OAuth metadata is unavailable' }, { status: 503, headers: { 'cache-control': 'no-store' } });
  }
}
