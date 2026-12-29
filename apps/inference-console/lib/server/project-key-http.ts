import { NextResponse } from 'next/server';
import { partnerAccountProvisioningEnabled } from './config';
import { requireAdminRequest } from './admin-http';
import {
  requestHasProjectCsrf,
  requestHasProjectOrigin,
  resolveProjectMcpIdentity,
  resolveProjectAccountSession,
} from './project-auth';
import type { ProjectKeyRequestResult } from './types/ProjectKeyHttp.types';

export async function requireProjectKeyRequest(request: Request, mutation = false): Promise<ProjectKeyRequestResult> {
  let adminResult: Awaited<ReturnType<typeof requireAdminRequest>> | null = null;
  try {
    adminResult = await requireAdminRequest(request, mutation);
  } catch {
    adminResult = null;
  }
  if (adminResult && 'session' in adminResult) {
    return { access: { kind: 'admin', userId: adminResult.session.userId, projectId: null, projectSession: null } };
  }

  const projectSession = await resolveProjectAccountSession(request).catch(() => null);
  if (projectSession) {
    if (!partnerAccountProvisioningEnabled(projectSession.projectSlug)) {
      return { response: NextResponse.json({ error: 'Project account access is disabled until the security gates are cleared' }, { status: 503 }) };
    }
    if (projectSession.mustChangePassword) {
      return { response: NextResponse.json({ error: 'Change the initial project password before managing keys' }, { status: 403 }) };
    }
    if (mutation && (!requestHasProjectOrigin(request) || !requestHasProjectCsrf(request, projectSession))) {
      return { response: NextResponse.json({ error: 'Origin or CSRF validation failed' }, { status: 403 }) };
    }
    return { access: { kind: 'project', userId: null, projectId: projectSession.projectId, accountId: projectSession.accountId, projectSession } };
  }

  const mcpIdentity = await resolveProjectMcpIdentity(request).catch(() => null);
  if (mcpIdentity) {
    if (!partnerAccountProvisioningEnabled(mcpIdentity.projectSlug)) {
      return { response: NextResponse.json({ error: 'Project account access is disabled until the security gates are cleared' }, { status: 503 }) };
    }
    const hasRequiredScope = mutation
      ? mcpIdentity.scopes.includes('inference:keys:manage')
      : mcpIdentity.scopes.includes('inference:keys:read') || mcpIdentity.scopes.includes('inference:keys:manage');
    if (!hasRequiredScope) return { response: NextResponse.json({ error: 'The MCP access token has insufficient scope' }, { status: 403 }) };
    return { access: { kind: 'mcp', userId: null, projectId: mcpIdentity.projectId, accountId: mcpIdentity.accountId, scopes: mcpIdentity.scopes, projectSession: null } };
  }

  return {
    response: adminResult && 'response' in adminResult
      ? adminResult.response
      : NextResponse.json({ error: 'Project account access is required' }, { status: 401 }),
  };
}
