export type AdminTab = 'overview' | 'providers' | 'models' | 'internal-keys' | 'scopes' | 'accounts' | 'audit';
export type ConsoleUser = { email: string | null; globalAdmin: boolean };
export type ProjectKind = 'first_party' | 'partner';
export type ProjectAccountPasswordMode = 'temporary' | 'permanent';
export type ProjectAccountStatusFilter = 'all' | 'active' | 'suspended' | 'deleted';
export type BifrostProviderKeyOption = { id: string; name: string; models: string[] };
export type AdminConsoleProps = {
  initialSnapshot: AdminConsoleSnapshot;
  user: ConsoleUser;
  csrfToken: string;
};

export type InternalProject = {
  id: string;
  slug: string;
  displayName: string;
  appKey: string;
  projectKind: ProjectKind;
  partnerApprovalReference: string | null;
  description: string;
  status: string;
  createdAt: string;
};

export type ProviderConnection = {
  id: string;
  name: string;
  providerCode: string;
  bifrostProviderKeyId: string;
  credentialClass: string;
  termsReviewStatus: string;
  termsReviewReference: string;
  status: string;
  createdAt: string;
};

export type ModelProfile = {
  id: string;
  alias: string;
  displayName: string;
  providerName: string;
  providerModelId: string;
  capabilities: string[];
  status: string;
  connectionName: string;
};

export type InternalGrant = {
  projectId: string;
  projectSlug: string;
  profileId: string;
  alias: string;
  status: string;
  grantedAt: string;
};

export type InternalVirtualKey = {
  id: string;
  projectId: string;
  projectSlug: string;
  name: string;
  bifrostKeyId: string;
  allowedModelAliases: string[];
  status: string;
  createdAt: string;
};

export type CreatedInternalVirtualKey = {
  name: string;
  keyId: string;
  apiKey: string;
};

export type ProjectAccount = {
  id: string;
  username: string;
  recoveryEmail: string | null;
  status: string;
  mustChangePassword: boolean;
  lastSeenAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreatedProjectAccountBootstrap = {
  projectId: string;
  username: string;
  password: string;
  mustChangePassword: boolean;
};

export type AuditEvent = {
  id: string;
  actorEmail: string | null;
  action: string;
  targetType: string;
  targetId: string;
  occurredAt: string;
};

export type GatewayProvider = { id: string; name: string; enabled: boolean | null };
export type GatewayModel = { id: string; provider: string | null; displayName: string | null };
export type GatewayVirtualKey = {
  id: string;
  name: string;
  active: boolean;
  allowedProviders: string[];
  allowedModels: string[];
  createdAt: string | null;
  expiresAt: string | null;
};
export type GatewayUsage = {
  period: string;
  models: Array<{ model: string; requests: number; totalTokens: number }>;
};

export type AdminConsoleSnapshot = {
  gateway: {
    status: 'ok' | 'unavailable';
    version: string | null;
    providersAvailable: boolean;
    modelsAvailable: boolean;
    virtualKeysAvailable: boolean;
    virtualKeyCount: number;
    virtualKeysTruncated: boolean;
    usageAvailable: boolean;
    providers: GatewayProvider[];
    models: GatewayModel[];
    virtualKeys: GatewayVirtualKey[];
    usage: GatewayUsage | null;
  };
  projects: InternalProject[];
  connections: ProviderConnection[];
  profiles: ModelProfile[];
  grants: InternalGrant[];
  internalKeys: InternalVirtualKey[];
  audit: AuditEvent[];
  generatedAt: string;
};
