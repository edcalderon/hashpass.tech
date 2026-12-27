import { SecretsManagerClient, GetSecretValueCommand } from '@aws-sdk/client-secrets-manager';

/**
 * Runtime fetch layer for the "less critical" secret tier of the hybrid
 * secrets policy: vital secrets (DB URLs, service-role keys, OAuth
 * secrets, ...) stay as raw Lambda environment variables as before; new,
 * non-critical secrets go into Infisical instead and get pulled in here at
 * runtime, so they never count against Lambda's 4KB environment variable
 * ceiling.
 *
 * The bootstrap credentials needed to reach Infisical itself (a Universal
 * Auth machine identity) hit the exact same ceiling -- both Lambdas were
 * already at/over the real 4KB limit before adding anything (confirmed via
 * RequestEntityTooLargeException on a sync of just 4 small keys), so those
 * live in AWS Secrets Manager instead (hashpass/expo-router-api-<env>/
 * infisical-bootstrap), fetched via the Lambda's own IAM execution role --
 * that data is entirely outside the env var budget. Locally, plain
 * INFISICAL_* env vars are used directly instead (no AWS credentials
 * needed for local dev).
 */

const SECRETS_MANAGER_REGION = (process.env.AWS_REGION || 'us-east-1').trim();

let secretsManagerClient: SecretsManagerClient | undefined;

function getSecretsManagerClient(): SecretsManagerClient {
  if (!secretsManagerClient) {
    secretsManagerClient = new SecretsManagerClient({
      region: SECRETS_MANAGER_REGION,
    });
  }
  return secretsManagerClient;
}

interface BootstrapCredentials {
  domain: string;
  projectId: string;
  clientId: string;
  clientSecret: string;
}

const APPROVED_INFISICAL_ORIGIN = 'https://secrets.hashpass.tech';
const LEGACY_CIG_INFISICAL_ORIGIN = 'https://secrets.cig.technology';

function resolveApprovedInfisicalOrigin(
  value: unknown,
  allowLegacyCig = false
): string | null {
  if (value === undefined || value === null || value === '') {
    return APPROVED_INFISICAL_ORIGIN;
  }
  if (typeof value !== 'string') return null;

  try {
    const parsed = new URL(value);
    const validBaseUrl = parsed.pathname === '/' && parsed.search === '' && parsed.hash === '';
    if (!validBaseUrl) return null;
    if (parsed.origin === APPROVED_INFISICAL_ORIGIN) return APPROVED_INFISICAL_ORIGIN;
    if (allowLegacyCig && parsed.origin === LEGACY_CIG_INFISICAL_ORIGIN) {
      return LEGACY_CIG_INFISICAL_ORIGIN;
    }
    return null;
  } catch {
    return null;
  }
}

function resolveEnvironmentSlug(): string {
  // Lambda bundles run with NODE_ENV=production in every stage. AWS provides
  // the function name at runtime, which is the authoritative stage signal
  // for the separately named dev/prod Secrets Manager records.
  const lambdaName = (process.env.AWS_LAMBDA_FUNCTION_NAME || '').trim();
  if (lambdaName) return lambdaName.includes('-dev-') ? 'dev' : 'prod';

  return process.env.NODE_ENV === 'production' ? 'prod' : 'dev';
}

function bootstrapSecretName(): string {
  return `hashpass/expo-router-api-${resolveEnvironmentSlug()}/infisical-bootstrap`;
}

function appleSignInSecretName(): string {
  return `hashpass/expo-router-api-${resolveEnvironmentSlug()}/apple-sign-in`;
}

let cachedBootstrap: BootstrapCredentials | null | undefined;
let cachedAppleSignInSecrets: Record<string, string> | null | undefined;

const hasLocalInfisicalBootstrap = (): boolean =>
  !process.env.AWS_LAMBDA_FUNCTION_NAME &&
  Boolean(process.env.INFISICAL_PROJECT_ID && process.env.INFISICAL_CLIENT_ID && process.env.INFISICAL_CLIENT_SECRET);

const shouldReadAppleSecretsFromAws = (): boolean =>
  !hasLocalInfisicalBootstrap() || process.env.HASHPASS_USE_AWS_SECRETS === 'true';

async function getBootstrapCredentials(): Promise<BootstrapCredentials | null> {
  if (cachedBootstrap !== undefined) return cachedBootstrap;

  // Local dev: plain env vars, no AWS round trip needed.
  const envDomain = process.env.INFISICAL_DOMAIN;
  const envProjectId = process.env.INFISICAL_PROJECT_ID;
  const envClientId = process.env.INFISICAL_CLIENT_ID;
  const envClientSecret = process.env.INFISICAL_CLIENT_SECRET;
  if (envProjectId && envClientId && envClientSecret) {
    const domain = resolveApprovedInfisicalOrigin(envDomain);
    if (!domain) {
      console.error(
        '[infisical] Local bootstrap rejected: only the approved Hashpass Infisical origin is allowed.'
      );
      cachedBootstrap = null;
      return null;
    }
    cachedBootstrap = {
      domain,
      projectId: envProjectId,
      clientId: envClientId,
      clientSecret: envClientSecret,
    };
    return cachedBootstrap;
  }

  try {
    const response = await getSecretsManagerClient().send(
      new GetSecretValueCommand({ SecretId: bootstrapSecretName() })
    );
    if (!response.SecretString) {
      cachedBootstrap = null;
      return null;
    }
    const parsed = JSON.parse(response.SecretString);
    if (!parsed?.projectId || !parsed?.clientId || !parsed?.clientSecret) {
      cachedBootstrap = null;
      return null;
    }
    // Existing Lambda bootstrap records may keep their explicit CIG origin
    // temporarily, until each stage has a Hashpass identity and migrated
    // secret set. Local development never gets this compatibility path, and
    // an omitted domain defaults to the owned Hashpass instance.
    const domain = resolveApprovedInfisicalOrigin(
      parsed.domain,
      Boolean(
        process.env.AWS_LAMBDA_FUNCTION_NAME &&
          process.env.AWS_EXECUTION_ENV?.startsWith('AWS_Lambda_')
      )
    );
    if (!domain) {
      console.error(
        '[infisical] AWS bootstrap rejected: the configured Infisical origin is not approved.'
      );
      cachedBootstrap = null;
      return null;
    }
    if (domain === LEGACY_CIG_INFISICAL_ORIGIN) {
      console.warn(
        '[infisical] AWS bootstrap still uses the deprecated CIG origin; migrate this stage to Hashpass.'
      );
    }
    cachedBootstrap = {
      domain,
      projectId: parsed.projectId,
      clientId: parsed.clientId,
      clientSecret: parsed.clientSecret,
    };
    return cachedBootstrap;
  } catch (error) {
    console.error('[infisical] Secrets Manager fetch failed:', error instanceof Error ? error.message : String(error));
    cachedBootstrap = null;
    return null;
  }
}

let cachedToken: { token: string; expiresAt: number } | null = null;

async function getAccessToken(bootstrap: BootstrapCredentials): Promise<string | null> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 30_000) {
    return cachedToken.token;
  }

  try {
    const body = new URLSearchParams({
      clientId: bootstrap.clientId,
      clientSecret: bootstrap.clientSecret,
    });
    const response = await fetch(`${bootstrap.domain}/api/v1/auth/universal-auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
      redirect: 'error',
    });
    if (!response.ok) {
      console.error('[infisical] universal-auth login failed:', response.status);
      return null;
    }
    const data = await response.json();
    if (!data?.accessToken) return null;
    cachedToken = {
      token: data.accessToken,
      expiresAt: Date.now() + (Number(data.expiresIn) || 7_200) * 1000,
    };
    return cachedToken.token;
  } catch (error) {
    console.error('[infisical] universal-auth login error:', error instanceof Error ? error.message : String(error));
    return null;
  }
}

interface CachedSecrets {
  values: Record<string, string>;
  fetchedAt: number;
  ttlMs: number;
}

// Cached per Lambda execution context (reused across warm invocations) with
// a short TTL so a secret rotated in Infisical still propagates without
// requiring a redeploy.
const secretsCacheByEnvironment = new Map<string, CachedSecrets>();
const CACHE_TTL_MS = 5 * 60 * 1000;
// A bad local Universal Auth credential must not trigger one failed login for
// every secret lookup during a render. Keep the failure window short so a
// corrected credential is picked up promptly without restarting the runtime.
const FAILED_FETCH_TTL_MS = 60 * 1000;

function cacheSecrets(environment: string, values: Record<string, string>, ttlMs: number): Record<string, string> {
  secretsCacheByEnvironment.set(environment, { values, fetchedAt: Date.now(), ttlMs });
  return values;
}

async function fetchAllSecrets(): Promise<Record<string, string>> {
  const environment = resolveEnvironmentSlug();
  const cached = secretsCacheByEnvironment.get(environment);
  if (cached && Date.now() - cached.fetchedAt < cached.ttlMs) {
    return cached.values;
  }

  const bootstrap = await getBootstrapCredentials();
  if (!bootstrap) {
    return cacheSecrets(environment, cached?.values || {}, cached ? CACHE_TTL_MS : FAILED_FETCH_TTL_MS);
  }

  const token = await getAccessToken(bootstrap);
  if (!token) {
    return cacheSecrets(environment, cached?.values || {}, cached ? CACHE_TTL_MS : FAILED_FETCH_TTL_MS);
  }

  try {
    const url = `${bootstrap.domain}/api/v4/secrets?projectId=${encodeURIComponent(bootstrap.projectId)}&environment=${encodeURIComponent(environment)}`;
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      redirect: 'error',
    });
    if (!response.ok) {
      console.error('[infisical] secrets fetch failed:', response.status);
      return cached?.values || {};
    }
    const data = await response.json();
    const values: Record<string, string> = {};
    for (const secret of data?.secrets || []) {
      if (secret?.secretKey) values[secret.secretKey] = secret.secretValue ?? '';
    }
    return cacheSecrets(environment, values, CACHE_TTL_MS);
  } catch (error) {
    console.error('[infisical] secrets fetch error:', error instanceof Error ? error.message : String(error));
    return cacheSecrets(environment, cached?.values || {}, cached ? CACHE_TTL_MS : FAILED_FETCH_TTL_MS);
  }
}

/** Returns undefined (never throws) if Infisical isn't configured or the key isn't found. */
export async function getInfisicalSecret(key: string): Promise<string | undefined> {
  const secrets = await fetchAllSecrets();
  return secrets[key];
}

/**
 * Retrieves Sign in with Apple provider fields from a dedicated AWS Secrets
 * Manager record. This keeps the P8 key out of Lambda environment variables
 * and preserves Apple sign-in while an Infisical machine identity is rotated.
 */
export async function getAppleSignInSecret(key: string): Promise<string | undefined> {
  if (cachedAppleSignInSecrets === undefined) {
    // Local Expo server processes have Infisical credentials but no Lambda IAM
    // role. Avoid waiting on the AWS SDK credential/metadata chain during
    // Better Auth startup; a missing local Apple secret is handled by the
    // provider's disabled fallback. Set HASHPASS_USE_AWS_SECRETS=true only
    // when intentionally testing the AWS-backed path locally.
    if (!shouldReadAppleSecretsFromAws()) {
      cachedAppleSignInSecrets = null;
      return undefined;
    }

    try {
      const response = await getSecretsManagerClient().send(
        new GetSecretValueCommand({ SecretId: appleSignInSecretName() })
      );
      const parsed = response.SecretString ? JSON.parse(response.SecretString) : null;
      cachedAppleSignInSecrets = Object.fromEntries(
        Object.entries(parsed || {}).filter((entry): entry is [string, string] =>
          typeof entry[1] === 'string' && entry[1].trim().length > 0
        )
      );
    } catch (error) {
      console.error('[apple-sign-in] Secrets Manager fetch failed:', error instanceof Error ? error.message : String(error));
      cachedAppleSignInSecrets = null;
    }
  }

  return cachedAppleSignInSecrets?.[key];
}
