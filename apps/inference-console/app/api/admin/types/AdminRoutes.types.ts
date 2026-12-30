export type ProjectInput = {
  slug?: unknown;
  displayName?: unknown;
  appKey?: unknown;
  description?: unknown;
  projectKind?: unknown;
  partnerApprovalReference?: unknown;
};

export type ProjectPartnerApprovalInput = {
  projectId?: unknown;
  partnerApprovalReference?: unknown;
};

export type ProviderKeyLinkInput = {
  connectionName?: unknown;
  providerCode?: unknown;
  bifrostProviderKeyId?: unknown;
  termsReviewed?: unknown;
  termsReviewReference?: unknown;
};

export type ProviderInput = {
  name?: unknown;
  providerCode?: unknown;
  credentialClass?: unknown;
  credential?: unknown;
  termsReviewed?: unknown;
  termsReviewReference?: unknown;
};

export type ProfileInput = {
  alias?: unknown;
  displayName?: unknown;
  connectionId?: unknown;
  providerModelId?: unknown;
  capabilities?: unknown;
  maxContextTokens?: unknown;
  maxOutputTokens?: unknown;
};

export type ModelProfileRemapInput = { profileId?: unknown; providerModelId?: unknown };

export type ModelLimitsInput = {
  profileId?: unknown;
  projectId?: unknown;
  scope?: unknown;
  maxContextTokens?: unknown;
  maxOutputTokens?: unknown;
  requestsPerMinute?: unknown;
  concurrentRequests?: unknown;
  requestsPerDay?: unknown;
  tokensPerDay?: unknown;
  tokensPerMonth?: unknown;
  inputUsdPerMillion?: unknown;
  outputUsdPerMillion?: unknown;
};

export type NullableDatabaseNumber = number | string | null;

export type GrantInput = { projectId?: unknown; profileId?: unknown; profileIds?: unknown };

export type InternalKeyInput = {
  projectId?: unknown;
  name?: unknown;
  profileIds?: unknown;
  requestsPerMinute?: unknown;
  tokensPerMinute?: unknown;
};

export type ProjectAccountInput = {
  projectId?: unknown;
  username?: unknown;
  recoveryEmail?: unknown;
  passwordMode?: unknown;
  password?: unknown;
};

export type ProjectAccountResetInput = {
  accountId?: unknown;
};

export type ProjectAccountReactivateInput = {
  accountId?: unknown;
};

export type ProjectAccountRecoveryEmailInput = {
  accountId?: unknown;
  recoveryEmail?: unknown;
};

export type ProjectAccountResetLinkInput = {
  accountId?: unknown;
};
