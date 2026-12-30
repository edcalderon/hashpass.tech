import type { InternalProject, ModelProfile } from './AdminConsole.types';

export type ModelLimitScope = 'global' | 'project';

export type ModelQuotaPolicy = {
  maxContextTokens: number | null;
  maxOutputTokens: number | null;
  requestsPerMinute: number | null;
  concurrentRequests: number | null;
  requestsPerDay: number | null;
  tokensPerDay: number | null;
  tokensPerMonth: number | null;
  inputUsdPerMillion: number | null;
  outputUsdPerMillion: number | null;
};

export type ModelLimitSnapshot = {
  profile: {
    id: string;
    alias: string;
    displayName: string;
    status: string;
    maxContextTokens: number;
    maxOutputTokens: number;
  };
  global: Omit<ModelQuotaPolicy, 'maxContextTokens' | 'maxOutputTokens'> | null;
  projectOverride: ModelQuotaPolicy | null;
};

export type ModelLimitDraft = {
  maxContextTokens: string;
  maxOutputTokens: string;
  requestsPerMinute: string;
  concurrentRequests: string;
  requestsPerDay: string;
  tokensPerDay: string;
  tokensPerMonth: string;
  inputUsdPerMillion: string;
  outputUsdPerMillion: string;
};

export type ModelLimitEditorProps = {
  profiles: ModelProfile[];
  projects: InternalProject[];
  csrfToken: string;
};
