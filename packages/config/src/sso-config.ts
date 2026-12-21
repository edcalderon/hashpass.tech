// SSO Configuration for HASHPASS using Directus
// This replaces the old Supabase configuration

// ===========================================
// Directus SSO Configuration
// ===========================================
export const SSO_CONFIG = {
  // Main SSO endpoint - Directus instance
  SSO_URL: 'https://sso.hashpass.co',

  // API endpoints
  endpoints: {
    login: '/auth/login',
    logout: '/auth/logout',
    refresh: '/auth/refresh',
    me: '/users/me',
    users: '/users',
  },

  // Token storage keys
  storage: {
    session: 'directus_session',
    accessToken: 'directus_access_token',
    refreshToken: 'directus_refresh_token',
  },

  // OAuth providers (if needed in future)
  oauth: {
    redirectUrl: 'https://sso.hashpass.co/auth/callback',
    providers: ['google', 'github'], // Future OAuth providers
  },

  // CORS settings
  cors: {
    origins: [
      'https://hashpass.tech',
      'https://www.hashpass.tech',
      'https://dev.hashpass.tech',
      'https://hashpass.co',
      'https://www.hashpass.co',
      'https://api.hashpass.tech',
      'https://api-dev.hashpass.tech',
      'https://companion.hashpass.tech',
      'https://companion-dev.hashpass.tech',
      'https://sso-dev.hashpass.co',
      'http://localhost:19006',
      'http://127.0.0.1:8081',
      'http://localhost:8081',
      'http://localhost:3000',
      'http://localhost:5173',
    ],
  },

  // Tenant Configuration Mappings
  tenants: {
    'core': {
      id: 'core',
      name: 'HASHPASS',
      domain: 'hashpass.tech',
      hostnames: ['dev.hashpass.tech', 'www.hashpass.tech', 'hashpass.co', 'www.hashpass.co'],
      slug: 'main',
      authProvider: 'better-auth',
      apiBaseUrl: 'https://api.hashpass.tech/api',
      developmentHostnames: ['dev.hashpass.tech'],
      developmentApiBaseUrl: 'https://api-dev.hashpass.tech/api',
    } as TenantConfig
  }
};

export type TenantAuthProvider = 'directus' | 'better-auth';

export interface TenantConfig {
  id: string;
  name: string;
  domain: string;
  slug: string;
  hostnames?: string[];
  authProvider?: TenantAuthProvider;
  apiBaseUrl?: string;
  developmentHostnames?: string[];
  developmentApiBaseUrl?: string;
  supabaseProfile?: 'core-development' | 'core-production';
  theme?: {
    primary: string;
    secondary: string;
  };
  /** Marks a tenant as a demo/proof-of-concept deployment for a prospective client. */
  isDemo?: boolean;
}

// ===========================================
// Environment Detection
// ===========================================
const normalizeHostname = (value?: string): string => {
  const raw = (value || '').trim().toLowerCase();
  if (!raw) return '';

  try {
    if (raw.includes('://')) {
      return new URL(raw).hostname.toLowerCase();
    }
  } catch {
    // Fall through to path/port cleanup below.
  }

  return raw.split('/')[0].split(':')[0];
};

const readWindowHostname = (): string => {
  if (typeof window === 'undefined' || !window.location?.hostname) {
    return '';
  }

  return window.location.hostname;
};

const readWindowOrigin = (): string => {
  if (typeof window === 'undefined' || !window.location?.origin) {
    return '';
  }

  return window.location.origin;
};

const isLocalHostname = (hostname: string): boolean => {
  return (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '0.0.0.0' ||
    hostname.endsWith('.local')
  );
};

const tenantMatchesHostname = (tenant: TenantConfig, hostname: string): boolean => {
  const normalizedHostname = normalizeHostname(hostname);
  if (!normalizedHostname) return false;

  const knownHosts = [tenant.domain, ...(tenant.hostnames || [])];
  return knownHosts.some((candidate) => normalizeHostname(candidate) === normalizedHostname);
};

export const resolveTenantByHostname = (hostname?: string): TenantConfig | null => {
  const normalizedHostname = normalizeHostname(hostname);
  if (!normalizedHostname || isLocalHostname(normalizedHostname)) {
    return SSO_CONFIG.tenants.core;
  }

  return (
    Object.values(SSO_CONFIG.tenants).find((tenant) => tenantMatchesHostname(tenant, normalizedHostname)) ||
    SSO_CONFIG.tenants.core
  );
};

export const resolveTenantApiBaseUrl = (hostname?: string): string | undefined => {
  const tenant = resolveTenantByHostname(hostname);
  const normalizedHostname = normalizeHostname(hostname);
  const isDevelopmentHostname = tenant?.developmentHostnames?.some(
    (candidate) => normalizeHostname(candidate) === normalizedHostname,
  );
  const apiBaseUrl = (isDevelopmentHostname ? tenant?.developmentApiBaseUrl : tenant?.apiBaseUrl)?.trim();
  return apiBaseUrl ? apiBaseUrl.replace(/\/$/, '') : undefined;
};

export const ENV_CONFIG = {
  isDevelopment: process.env.NODE_ENV === 'development',
  isProduction: process.env.NODE_ENV === 'production',

  // AWS Region
  REGION: process.env.AWS_REGION || 'us-east-1',

  // API URLs based on environment
  getApiUrl: (hostname?: string) => {
    const explicitApiBase =
      (typeof process !== 'undefined' && process.env.EXPO_PUBLIC_API_BASE_URL) ||
      (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_API_BASE_URL) ||
      '';

    if (typeof explicitApiBase === 'string' && explicitApiBase.trim().length > 0) {
      return explicitApiBase.trim().replace(/\/$/, '');
    }

    const resolvedHostname = hostname || readWindowHostname();
    const normalizedHostname = normalizeHostname(resolvedHostname);

    if (normalizedHostname && isLocalHostname(normalizedHostname)) {
      const origin = readWindowOrigin();
      return origin ? `${origin}/api` : 'http://localhost:8081/api';
    }

    const tenantApiBaseUrl = resolveTenantApiBaseUrl(normalizedHostname);
    if (tenantApiBaseUrl) {
      return tenantApiBaseUrl;
    }

    return process.env.NODE_ENV === 'production'
      ? 'https://api.hashpass.tech/api'
      : 'https://api-dev.hashpass.tech/api';
  },

  // SSO URL (always points to production SSO)
  getSSOUrl: () => SSO_CONFIG.SSO_URL,

  /**
   * Identifies the current tenant based on host
   */
  getTenant: (hostname?: string) => {
    const host = hostname || readWindowHostname();
    return resolveTenantByHostname(host) || SSO_CONFIG.tenants.core;
  },
};

// ===========================================
// Migration Status
// ===========================================
export const MIGRATION_STATUS = {
  // Database migration completed
  database: {
    completed: true,
    users_migrated: 72,
    functions_migrated: 43,
    target_db: 'fxgftanraszjjyeidvia',
    date: '2025-12-18',
  },

  // Authentication migration
  auth: {
    sso_ready: true,
    directus_url: 'https://sso.hashpass.co',
    admin_configured: true,
    migration_phase: 'in_progress', // in_progress -> complete
  },

  // Next steps
  todo: [
    'Update all authentication flows to use Directus',
    'Replace Supabase auth hooks with Directus auth hooks',
    'Update OAuth flows to use Directus OAuth (future)',
    'Test all authentication scenarios',
    'Remove Supabase dependencies',
  ],
};
