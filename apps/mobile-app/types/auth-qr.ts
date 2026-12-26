export interface AuthQrLoginRequest {
  clientId: string;
  displayName: string;
  origin: string;
  audience: string;
  scopes: string[];
  approvalText: string;
}

export interface AuthQrMetadataResponse {
  relyingParty: AuthQrLoginRequest;
}
