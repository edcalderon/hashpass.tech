function requiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Required runtime configuration is missing: ${name}`);
  return value;
}

function requireOrigin(name: string, allowLocalHttp: boolean): string {
  const value = requiredEnv(name);
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${name} must be an absolute origin`);
  }
  const localHttp = allowLocalHttp && url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname);
  if (url.origin !== value || (!localHttp && url.protocol !== 'https:')) {
    throw new Error(`${name} must be an exact HTTPS origin`);
  }
  return value;
}

export function consoleOrigin(): string {
  return requireOrigin('INFERENCE_CONSOLE_ORIGIN', process.env.NODE_ENV !== 'production');
}

export function linksApiBaseUrl(): string {
  const value = requiredEnv('HASH_PASS_LINKS_API_BASE_URL');
  const url = new URL(value);
  if (url.protocol !== 'https:' && !(process.env.NODE_ENV !== 'production' && url.hostname === 'localhost')) {
    throw new Error('HASH_PASS_LINKS_API_BASE_URL must use HTTPS outside local development');
  }
  if (url.username || url.password || url.search || url.hash) {
    throw new Error('HASH_PASS_LINKS_API_BASE_URL must not contain credentials or query data');
  }
  return value.endsWith('/') ? value : `${value}/`;
}

export function inferenceClientSecret(): string {
  return requiredEnv('HASHPASS_INFERENCE_AUTH_CLIENT_SECRET');
}

export function inferenceDatabaseUrl(): string {
  return requiredEnv('INFERENCE_DATABASE_URL');
}

export function supabaseConfig(): { url: string; anonKey: string; issuer: string; supabaseTokenAudience: string } {
  const url = requiredEnv('SUPABASE_URL').replace(/\/$/, '');
  const issuer = requiredEnv('HASHPASS_AUTH_ISSUER').replace(/\/$/, '');
  if (issuer !== `${url}/auth/v1`) {
    throw new Error('HASHPASS_AUTH_ISSUER does not match the configured HASHPASS Supabase issuer');
  }
  return {
    url,
    anonKey: requiredEnv('SUPABASE_ANON_KEY'),
    issuer,
    // This validates the Supabase access-token `aud` claim. The separate
    // HASHPASS Inference relying-party audience is bound to the QR challenge.
    supabaseTokenAudience: process.env.HASHPASS_AUTH_TOKEN_AUDIENCE?.trim() || 'authenticated',
  };
}

export function sessionEncryptionKey(): Buffer {
  const value = requiredEnv('INFERENCE_SESSION_ENCRYPTION_KEY');
  const key = Buffer.from(value, 'base64url');
  if (key.length !== 32) throw new Error('INFERENCE_SESSION_ENCRYPTION_KEY must encode exactly 32 bytes');
  return key;
}

export function isProduction(): boolean {
  return process.env.NODE_ENV === 'production';
}

export function partnerAccountProvisioningProjectSlugs(): string[] {
  return Array.from(new Set(
    (process.env.INFERENCE_PARTNER_ACCOUNT_PROJECT_SLUGS ?? '')
      .split(',')
      .map((slug) => slug.trim().toLowerCase())
      .filter(Boolean),
  ));
}

export function partnerAccountProvisioningEnabled(projectSlug?: string): boolean {
  if (process.env.INFERENCE_PARTNER_ACCOUNTS_ENABLED === 'true') return true;
  const normalizedSlug = projectSlug?.trim().toLowerCase();
  return Boolean(normalizedSlug && partnerAccountProvisioningProjectSlugs().includes(normalizedSlug));
}

export function partnerAccountProvisioningConfigured(): boolean {
  return partnerAccountProvisioningEnabled() || partnerAccountProvisioningProjectSlugs().length > 0;
}

export function inferenceMcpResourceUrl(): string {
  const value = process.env.INFERENCE_MCP_RESOURCE_URL?.trim() || `${consoleOrigin()}/api/mcp`;
  const url = new URL(value);
  if (url.protocol !== 'https:' && !(process.env.NODE_ENV !== 'production' && url.hostname === 'localhost')) {
    throw new Error('INFERENCE_MCP_RESOURCE_URL must use HTTPS outside local development');
  }
  if (url.username || url.password || url.search || url.hash) {
    throw new Error('INFERENCE_MCP_RESOURCE_URL must not contain credentials or query data');
  }
  return url.toString().replace(/\/$/, '');
}

export function inferenceMcpIssuerUrl(): string {
  const value = process.env.INFERENCE_MCP_ISSUER_URL?.trim() || `${consoleOrigin()}/api/oauth`;
  const url = new URL(value);
  if (url.protocol !== 'https:' && !(process.env.NODE_ENV !== 'production' && url.hostname === 'localhost')) {
    throw new Error('INFERENCE_MCP_ISSUER_URL must use HTTPS outside local development');
  }
  if (url.username || url.password || url.search || url.hash) {
    throw new Error('INFERENCE_MCP_ISSUER_URL must not contain credentials or query data');
  }
  return url.toString().replace(/\/$/, '');
}
