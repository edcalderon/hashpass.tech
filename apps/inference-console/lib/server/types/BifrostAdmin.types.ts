export type BifrostAdminFailureCode =
  | 'not_configured'
  | 'unauthorized'
  | 'upstream_unavailable'
  | 'not_found'
  | 'conflict'
  | 'invalid_request'
  | 'invalid_response';

export interface BifrostAdminSection<T> {
  status: 'available' | 'unavailable';
  data: T | null;
  failure: BifrostAdminFailureCode | null;
}

export interface BifrostHealthSummary {
  healthy: true;
}

export interface BifrostVersionSummary {
  version: string;
}

export interface BifrostProviderSummary {
  id: string;
  name: string;
  enabled: boolean | null;
}

export interface BifrostModelSummary {
  id: string;
  provider: string | null;
  displayName: string | null;
}

export interface BifrostVirtualKeyProviderGrant {
  provider: string;
  allowedModels: string[] | null;
  blockedModels: string[] | null;
}

export interface BifrostVirtualKeySummary {
  id: string;
  name: string;
  active: boolean;
  description: string | null;
  createdAt: string | null;
  expiresAt: string | null;
  providers: BifrostVirtualKeyProviderGrant[];
}

export interface BifrostUsageRankingSummary {
  model: string;
  provider: string | null;
  requestCount: number | null;
  totalTokens: number | null;
  totalCost: number | null;
  trendPercent: number | null;
}

export interface BifrostUsageSummary {
  period: '24h';
  rankings: BifrostUsageRankingSummary[];
  truncated: boolean;
}

export interface BifrostVirtualKeysSummary {
  keys: BifrostVirtualKeySummary[];
  totalCount: number;
  truncated: boolean;
}

export interface BifrostAdminSnapshot {
  checkedAt: string;
  status: BifrostAdminSection<BifrostHealthSummary>;
  version: BifrostAdminSection<BifrostVersionSummary>;
  providers: BifrostAdminSection<BifrostProviderSummary[]>;
  models: BifrostAdminSection<BifrostModelSummary[]>;
  virtualKeys: BifrostAdminSection<BifrostVirtualKeysSummary>;
  usage: BifrostAdminSection<BifrostUsageSummary>;
}

export type BifrostProviderKeyCreateInput = {
  provider: string;
  id: string;
  name: string;
  value: string;
  models: string[];
};

export type BifrostProviderKeyResult = {
  id: string;
  name: string;
  enabled: boolean;
  models: string[];
};

export type BifrostVirtualKeyProviderConfigInput = {
  provider: string;
  allowed_models: string[];
  key_ids: string[];
};

export type BifrostVirtualKeyCreateInput = {
  name: string;
  description: string;
  is_active: boolean;
  allow_all_providers: false;
  provider_configs: BifrostVirtualKeyProviderConfigInput[];
  rate_limit: {
    request_max_limit: number;
    request_reset_duration: string;
    token_max_limit: number;
    token_reset_duration: string;
  };
  disable_content_logging: true;
};

export type BifrostVirtualKeyCreateResult = {
  id: string;
  value: string;
  name: string;
  active: boolean;
};
