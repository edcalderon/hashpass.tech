export type GithubOidcJwk = {
  kid: string;
  kty: string;
  use?: string;
  alg?: string;
  n: string;
  e: string;
};

export type VerifiedInferenceSmokeIdentity = {
  runId: string;
  runAttempt: number;
  workflowRef: string;
  ref: string;
};

export type GithubOidcClaims = {
  iss?: unknown;
  aud?: unknown;
  sub?: unknown;
  exp?: unknown;
  iat?: unknown;
  nbf?: unknown;
  repository?: unknown;
  repository_id?: unknown;
  repository_owner?: unknown;
  repository_owner_id?: unknown;
  environment?: unknown;
  event_name?: unknown;
  ref?: unknown;
  workflow_ref?: unknown;
  run_id?: unknown;
  run_attempt?: unknown;
};

export type GithubOidcHeader = {
  alg?: unknown;
  kid?: unknown;
  typ?: unknown;
};
