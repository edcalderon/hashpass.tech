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
      'https://hashpass.co',
      'https://www.hashpass.co', 
      'https://api.hashpass.tech',
      'https://api-dev.hashpass.tech',
      'https://companion.hashpass.tech',
      'https://companion-dev.hashpass.tech',
      'https://sso-dev.hashpass.co',
      'http://localhost:8081',
      'http://localhost:3000',
      'http://localhost:5173',
    ],
  },
};

// ===========================================
// Environment Detection
// ===========================================
export const ENV_CONFIG = {
  isDevelopment: process.env.NODE_ENV === 'development',
  isProduction: process.env.NODE_ENV === 'production',
  
  // API URLs based on environment
  getApiUrl: () => {
    if (typeof window !== 'undefined') {
      // Client-side: use current domain
      return window.location.origin;
    }
    
    // Server-side or default
    return process.env.NODE_ENV === 'production'
      ? 'https://api.hashpass.tech'
      : 'http://localhost:8081';
  },

  // SSO URL (always points to production SSO)
  getSSOUrl: () => SSO_CONFIG.SSO_URL,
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
