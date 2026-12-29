export type McpProtocolResolution =
  | { ok: true; protocolVersion: string }
  | { ok: false; kind: 'unsupported'; protocolVersion: string; requested: string }
  | { ok: false; kind: 'header_mismatch' | 'invalid_params'; protocolVersion: string };
