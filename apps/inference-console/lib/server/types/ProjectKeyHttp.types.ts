import type { NextResponse } from 'next/server';
import type { ProjectAccountSession } from './ProjectAuth.types';

export type ProjectKeyAccess =
  | { kind: 'admin'; userId: string; projectId: null; projectSession: null }
  | { kind: 'project'; userId: null; projectId: string; accountId: string; projectSession: ProjectAccountSession | null }
  | { kind: 'mcp'; userId: null; projectId: string; accountId: string; scopes: string[]; projectSession: null };

export type ProjectKeyRequestResult = { access: ProjectKeyAccess } | { response: NextResponse };
