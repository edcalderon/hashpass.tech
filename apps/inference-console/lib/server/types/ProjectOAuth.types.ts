export type McpInferenceScope = 'inference:models:read' | 'inference:keys:read' | 'inference:keys:manage';

export interface ValidAuthorizationRequest {
  clientId: string;
  clientName: string;
  redirectUri: string;
  resource: string;
  codeChallenge: string;
  state: string;
  scopes: McpInferenceScope[];
}

export type JsonRpcRequest = { jsonrpc?: unknown; id?: unknown; method?: unknown; params?: unknown };
