export interface ProjectConsoleProps {
  csrfToken: string;
  project: { id: string; slug: string; name: string };
  username: string;
  mustChangePassword: boolean;
  continueTo?: string;
}

export interface ProjectConsoleModel {
  projectId: string;
  profileId: string;
  alias: string;
  displayName: string;
  provider: string;
  providerModelId: string;
  maxContextTokens: number;
  maxOutputTokens: number;
  limits: {
    requestsPerMinute: number;
    concurrentRequests: number;
    requestsPerDay: number;
    tokensPerDay: number;
    tokensPerMonth: number;
  } | null;
  pricing: {
    inputUsdPerMillion: number;
    outputUsdPerMillion: number;
    currency: 'USD';
    source: 'upstream_reference';
  } | null;
}

export interface ProjectConsoleModelDetailProps {
  label: string;
  value: string;
}

export interface ProjectConsoleKey {
  id: string;
  name: string;
  models: string[];
  status: string;
  createdAt: string;
  revokedAt: string | null;
}

export interface ProjectConsoleSnapshot {
  keys: ProjectConsoleKey[];
  models: ProjectConsoleModel[];
}

export interface ProjectKeyCreated {
  id: string;
  keyId: string;
  name: string;
  apiKey: string;
}
