const readEnv = (name: string): string | undefined => {
  const value = process.env[name]?.trim();
  return value || undefined;
};

const isTruthyEnv = (value?: string): boolean =>
  ["1", "true", "yes", "on"].includes((value || "").toLowerCase());

const isDatabaseSslDisabled = (): boolean =>
  (
    readEnv("BETTER_AUTH_DATABASE_SSL") ||
    readEnv("DB_SSL") ||
    ""
  ).toLowerCase() === "false";

const shouldRejectUnauthorizedDatabaseSsl = (): boolean =>
  isTruthyEnv(
    readEnv("BETTER_AUTH_DATABASE_SSL_REJECT_UNAUTHORIZED") ||
      readEnv("DB_SSL_REJECT_UNAUTHORIZED"),
  );

const isProductionRuntime = (): boolean =>
  (readEnv("EXPO_PUBLIC_ENV") || readEnv("NODE_ENV") || "").toLowerCase() ===
  "production";

const getPreferredSupabasePoolerHost = (): string =>
  isProductionRuntime()
    ? "aws-1-us-west-2.pooler.supabase.com"
    : "aws-0-us-east-2.pooler.supabase.com";

const isSupabasePoolerHost = (hostname: string): boolean =>
  hostname === "pooler.supabase.com" ||
  hostname.endsWith(".pooler.supabase.com");

const normalizeSupabasePoolerMode = (connectionString: string): string => {
  if (
    (readEnv("BETTER_AUTH_DATABASE_POOLER_MODE") || "").toLowerCase() !==
    "transaction"
  ) {
    return connectionString;
  }

  try {
    const url = new URL(connectionString);
    if (!isSupabasePoolerHost(url.hostname.toLowerCase())) {
      return connectionString;
    }

    // Supabase shared pooler uses port 5432 for session mode and 6543 for
    // transaction mode. Lambda handlers are short-lived and should not hold a
    // dedicated Postgres session for every warm execution environment.
    if (!url.port || url.port === "5432") {
      url.port = "6543";
    }

    return url.toString();
  } catch {
    return connectionString;
  }
};

const convertDirectSupabaseUrlToPooler = (connectionString: string): string => {
  try {
    const url = new URL(connectionString);
    const hostname = url.hostname.toLowerCase();

    if (isSupabasePoolerHost(hostname)) {
      // Pooler hostnames are project/region-specific. Preserve an explicit
      // pooler URL instead of guessing a region from NODE_ENV; otherwise a
      // valid shared-dev tenant can be routed to a different pooler and fail
      // with "tenant/user ... not found".
      return connectionString;
    }

    const match = hostname.match(/^db\.([^.]+)\.supabase\.co$/);
    if (!match) {
      return connectionString;
    }

    const projectRef = match[1];
    const password = url.password;
    const database = url.pathname.replace(/^\//, "") || "postgres";
    const port = url.port || "5432";
    const search = url.search || "";
    const poolerUsername = `postgres.${projectRef}`;

    return `postgresql://${encodeURIComponent(poolerUsername)}:${encodeURIComponent(password)}@${getPreferredSupabasePoolerHost()}:${port}/${encodeURIComponent(database)}${search}`;
  } catch {
    return connectionString;
  }
};

const normalizeSupabaseDatabaseUrl = (
  connectionString?: string,
): string | undefined => {
  if (!connectionString) {
    return undefined;
  }

  return convertDirectSupabaseUrlToPooler(connectionString);
};

const readNormalizedDatabaseUrl = (name: string): string | undefined =>
  normalizeSupabaseDatabaseUrl(readEnv(name));

const buildDatabaseConnectionStringFromDbEnv = (): string | undefined => {
  const host = readEnv("DB_HOST");
  const database = readEnv("DB_NAME");
  const user = readEnv("DB_USER");
  const password = readEnv("DB_PASSWORD")?.replace(/^"|"$/g, "");

  if (!host || !database || !user || !password) {
    return undefined;
  }

  const port = readEnv("DB_PORT") || "5432";
  return `postgresql://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${port}/${encodeURIComponent(database)}`;
};

const normalizeDatabaseConnectionString = (
  connectionString: string,
): string => {
  if (isDatabaseSslDisabled() || shouldRejectUnauthorizedDatabaseSsl()) {
    return connectionString;
  }

  try {
    const url = new URL(connectionString);
    const sslMode = url.searchParams.get("sslmode")?.toLowerCase();

    if (
      !sslMode ||
      ["prefer", "require", "verify-ca", "verify-full"].includes(sslMode)
    ) {
      url.searchParams.set("sslmode", "no-verify");
    }

    return url.toString();
  } catch {
    return connectionString;
  }
};

export const getDatabaseConnectionString = (): string | undefined => {
  const devSupabaseConnectionString =
    normalizeSupabaseDatabaseUrl(readEnv("SUPABASE_DB_URL_DEV")) ||
    normalizeSupabaseDatabaseUrl(readEnv("DATABASE_URL_DEV")) ||
    normalizeSupabaseDatabaseUrl(readEnv("DEV_DB_URL"));

  const prodSupabaseConnectionString =
    normalizeSupabaseDatabaseUrl(readEnv("SUPABASE_DB_URL_PROD")) ||
    normalizeSupabaseDatabaseUrl(readEnv("DATABASE_URL_PROD")) ||
    normalizeSupabaseDatabaseUrl(readEnv("PROD_DB_URL"));

  const dbConnectionString = buildDatabaseConnectionStringFromDbEnv();

  return (
    readNormalizedDatabaseUrl("BETTER_AUTH_DATABASE_URL") ||
    readNormalizedDatabaseUrl("BSL_BETTER_AUTH_DATABASE_URL") ||
    readNormalizedDatabaseUrl("BSL_DATABASE_URL") ||
    readNormalizedDatabaseUrl("DATABASE_URL") ||
    (isProductionRuntime()
      ? prodSupabaseConnectionString ||
        normalizeSupabaseDatabaseUrl(readEnv("SUPABASE_DB_URL"))
      : devSupabaseConnectionString ||
        normalizeSupabaseDatabaseUrl(readEnv("SUPABASE_DB_URL")) ||
        prodSupabaseConnectionString) ||
    dbConnectionString
  );
};

export const getRawDatabaseConnectionString = getDatabaseConnectionString;

export const hasDatabaseConnectionString = (): boolean =>
  Boolean(getDatabaseConnectionString());

export const getNormalizedDatabaseConnectionString = (
  connectionString: string,
): string =>
  normalizeDatabaseConnectionString(
    normalizeSupabasePoolerMode(connectionString),
  );
