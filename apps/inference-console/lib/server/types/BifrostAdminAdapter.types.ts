export type JsonRecord = Record<string, unknown>;

export interface BifrostAdminConfig {
  baseUrl: URL;
  authorization: string;
}
