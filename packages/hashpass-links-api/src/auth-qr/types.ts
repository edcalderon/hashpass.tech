export interface AuthQrRelyingParty {
  clientId: string;
  displayName: string;
  origin: string;
  audience: string;
  scopes: string[];
  approvalText: string;
  confidential: boolean;
}

export interface ClientRegistration {
  clientId: string;
  displayName: string;
  defaultOrigin?: string;
  allowedOrigins: string[];
  audience: string;
  scopes: string[];
  approvalText: string;
  confidential: boolean;
}
