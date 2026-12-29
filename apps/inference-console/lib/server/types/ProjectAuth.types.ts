export interface ProjectAccountSession {
  sessionId: string;
  accountId: string;
  username: string;
  projectId: string;
  projectSlug: string;
  projectName: string;
  mustChangePassword: boolean;
  csrfToken: string;
}

export interface ProjectMcpTokenRecord {
  id: string;
  name: string;
  createdAt: string;
  lastUsedAt: string | null;
}
