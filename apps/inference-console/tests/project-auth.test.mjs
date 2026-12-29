import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { hashProjectPassword, verifyProjectPassword } from '../lib/server/project-password.ts';
import { pkceChallenge, pkceMatches, safeRedirectUri } from '../lib/server/project-oauth-crypto.ts';
import {
  partnerAccountProvisioningConfigured,
  partnerAccountProvisioningEnabled,
} from '../lib/server/config.ts';

const appRoot = fileURLToPath(new URL('../', import.meta.url));
const loginRoute = readFileSync(`${appRoot}/app/api/auth/password/login/route.ts`, 'utf8');
const accountRoute = readFileSync(`${appRoot}/app/api/admin/project-accounts/route.ts`, 'utf8');
const partnerApprovalRoute = readFileSync(`${appRoot}/app/api/admin/projects/partner-approval/route.ts`, 'utf8');
const reactivateAccountRoute = readFileSync(`${appRoot}/app/api/admin/project-accounts/[accountId]/reactivate/route.ts`, 'utf8');
const deleteAccountRoute = readFileSync(`${appRoot}/app/api/admin/project-accounts/[accountId]/route.ts`, 'utf8');
const adminConsole = readFileSync(`${appRoot}/components/AdminConsole.tsx`, 'utf8');
const passwordResetService = readFileSync(`${appRoot}/lib/server/project-password-reset.ts`, 'utf8');
const resetPasswordPanel = readFileSync(`${appRoot}/components/ResetPasswordPanel.tsx`, 'utf8');
const oauthAuthorize = readFileSync(`${appRoot}/app/api/oauth/authorize/route.ts`, 'utf8');
const oauthToken = readFileSync(`${appRoot}/app/api/oauth/token/route.ts`, 'utf8');
const mcpRoute = readFileSync(`${appRoot}/app/api/mcp/route.ts`, 'utf8');
const projectAuth = readFileSync(`${appRoot}/lib/server/project-auth.ts`, 'utf8');
const internalKeys = readFileSync(`${appRoot}/app/api/admin/internal-keys/route.ts`, 'utf8');
const oauthRegister = readFileSync(`${appRoot}/app/api/oauth/register/route.ts`, 'utf8');
const provisioningConfig = readFileSync(`${appRoot}/lib/server/config.ts`, 'utf8');
const deployWorkflow = readFileSync(fileURLToPath(new URL('../../../.github/workflows/deploy-inference-console.yml', import.meta.url)), 'utf8');
const consoleCompose = readFileSync(fileURLToPath(new URL('../../../ops/self-hosted/inference-relay/inference-console.compose.yaml', import.meta.url)), 'utf8');
const oauthAuthorizeRoute = readFileSync(`${appRoot}/app/api/oauth/authorize/route.ts`, 'utf8');
const oauthMetadata = readFileSync(`${appRoot}/app/.well-known/oauth-authorization-server/api/oauth/route.ts`, 'utf8');
const resourceMetadata = readFileSync(`${appRoot}/app/.well-known/oauth-protected-resource/api/mcp/route.ts`, 'utf8');
const mcpProtocol = readFileSync(`${appRoot}/lib/server/mcp-protocol.ts`, 'utf8');
const publicEdgeTemplate = readFileSync(fileURLToPath(new URL('../../../packages/infra/vm-baseline/ansible/templates/inference-dashboard-public.nginx.conf.j2', import.meta.url)), 'utf8');
const publicEdgeLimits = readFileSync(fileURLToPath(new URL('../../../packages/infra/vm-baseline/ansible/inference-dashboard-public.yml', import.meta.url)), 'utf8');
const projectMigration = readFileSync(fileURLToPath(new URL('../../../db/migrations/V195__inference_project_accounts.sql', import.meta.url)), 'utf8');
const registrationMigration = readFileSync(fileURLToPath(new URL('../../../db/migrations/V196__inference_mcp_client_registration_limits.sql', import.meta.url)), 'utf8');
const sessionCreation = projectAuth.slice(
  projectAuth.indexOf('export async function createProjectAccountSession'),
  projectAuth.indexOf('export function requestHasProjectCsrf'),
);

test('project account password hashes use scrypt and verify without storing the original password', async () => {
  const password = 'sample-project-password-2026';
  const encoded = await hashProjectPassword(password);
  assert.match(encoded, /^scrypt\$16384\$8\$1\$/);
  assert.notEqual(encoded.includes(password), true);
  assert.equal(await verifyProjectPassword(password, encoded), true);
  assert.equal(await verifyProjectPassword(`${password}-wrong`, encoded), false);
  assert.equal(await verifyProjectPassword(password, 'invalid'), false);
});

test('MCP OAuth callbacks allow only HTTPS or loopback redirects and PKCE S256', () => {
  assert.equal(safeRedirectUri('https://client.example/callback?client=demo'), 'https://client.example/callback?client=demo');
  assert.equal(safeRedirectUri('http://127.0.0.1:4321/oauth/callback'), 'http://127.0.0.1:4321/oauth/callback');
  assert.equal(safeRedirectUri('http://example.com/callback'), null);
  assert.equal(safeRedirectUri('javascript:alert(1)'), null);
  assert.equal(safeRedirectUri('https://user:pass@client.example/callback'), null);
  const verifier = 'a'.repeat(43);
  assert.equal(pkceMatches(verifier, pkceChallenge(verifier)), true);
  assert.equal(pkceMatches(`${verifier}b`, pkceChallenge(verifier)), false);
});

test('project sign-in is partner-only, throttled, and scoped to enabled project slugs', () => {
  assert.match(loginRoute, /projectLoginLocked/);
  assert.match(loginRoute, /projectLoginSourceHash/);
  assert.match(loginRoute, /recordProjectLoginFailure/);
  assert.match(loginRoute, /verifyProjectPassword/);
  assert.match(loginRoute, /project_kind = 'partner'/);
  assert.match(loginRoute, /partnerAccountProvisioningEnabled\(account\.project_slug\)/);
  assert.match(loginRoute, /partnerAccountProvisioningConfigured/);
  assert.doesNotMatch(loginRoute, /console\.log|console\.error/);
  assert.match(accountRoute, /partnerAccountProvisioningEnabled/);
  assert.match(accountRoute, /randomBytes\(32\)\.toString\('base64url'\)/);
  assert.match(accountRoute, /bootstrapPassword/);
  assert.match(accountRoute, /passwordMode === 'permanent'/);
  assert.match(accountRoute, /permanentPassword\.length < 12/);
  assert.match(accountRoute, /must_change_password/);
  assert.match(accountRoute, /export async function PATCH/);
  assert.match(accountRoute, /project_account\.password_reset/);
  assert.match(accountRoute, /project_mcp_access_tokens SET revoked_at/);
  assert.match(accountRoute, /'project_account\.created'/);
});

test('global admin has a dedicated project-account workspace and explicit password modes', () => {
  assert.match(adminConsole, /id: 'accounts', label: 'Project accounts'/);
  assert.match(adminConsole, /tab === 'accounts'/);
  assert.match(adminConsole, /Temporary · change at first sign-in/);
  assert.match(adminConsole, /Set a permanent password/);
  assert.match(adminConsole, /Account inventory/);
  assert.match(adminConsole, /Last activity/);
  assert.match(adminConsole, /Send reset link/);
});

test('project-account creation explains each readiness check and reports server failures inline', () => {
  assert.match(adminConsole, /Approved partner project/);
  assert.match(adminConsole, /Use 3–64 letters, numbers, dots, underscores, or hyphens/);
  assert.match(adminConsole, /Enter a valid email address up to 254 characters/);
  assert.match(adminConsole, /Use at least 12 characters/);
  assert.match(adminConsole, /Passwords do not match/);
  assert.match(adminConsole, /Account provisioning is disabled for this project\./);
  assert.match(adminConsole, /Account is ready to create\./);
  assert.match(adminConsole, /CHECKING/);
  assert.match(adminConsole, /Account inventory unavailable:/);
  assert.doesNotMatch(adminConsole, /Could not verify the server controls\. Reload accounts and try again\./);
  assert.match(adminConsole, /accountFormError/);
  assert.match(adminConsole, /Account status unavailable/);
});

test('account inventory errors preserve the production provisioning gate for the admin UI', () => {
  assert.match(accountRoute, /partnerAccountProvisioningEnabled\(project\.rows\[0\]\.slug\)/);
  assert.match(accountRoute, /error: 'The account inventory is temporarily unavailable\.'/);
  assert.match(accountRoute, /provisioningEnabled,[\s\S]*status: 503/);
  assert.match(adminConsole, /typeof result\?\.provisioningEnabled === 'boolean'/);
  assert.match(adminConsole, /The server did not report the production account-control status/);
});

test('first-party project accounts explain the partner requirement and can record an audited conversion', () => {
  assert.match(adminConsole, /External organizations must use Approved partner/);
  assert.match(adminConsole, /Your projects are registered as first-party/);
  assert.match(adminConsole, /Convert to approved partner/);
  assert.match(adminConsole, /Record approval and convert/);
  assert.match(adminConsole, /Continue with project-account setup below/);
  assert.match(partnerApprovalRoute, /requireAdminRequest\(request, true\)/);
  assert.match(partnerApprovalRoute, /partnerApprovalReference/);
  assert.match(partnerApprovalRoute, /p\.project_kind = 'first_party'/);
  assert.match(partnerApprovalRoute, /p\.status = 'active'/);
  assert.match(partnerApprovalRoute, /partner_approved_by_user_id = u\.user_id/);
  assert.match(partnerApprovalRoute, /'partner_project\.approved'/);
});

test('reactivating a suspended project account issues a new temporary password under admin and gate checks', () => {
  assert.match(reactivateAccountRoute, /requireAdminRequest\(request, true\)/);
  assert.match(reactivateAccountRoute, /partnerAccountProvisioningEnabled/);
  assert.match(reactivateAccountRoute, /status = 'active', password_hash = \$2, must_change_password = true/);
  assert.match(reactivateAccountRoute, /project_account\.reactivated/);
  assert.match(reactivateAccountRoute, /bootstrapPassword/);
  assert.match(deleteAccountRoute, /requireAdminRequest\(request, true\)/);
  assert.doesNotMatch(deleteAccountRoute, /partnerAccountProvisioningEnabled/);
  assert.match(deleteAccountRoute, /project_account\.deleted/);
});

test('admins can suspend or delete project accounts and revoke access while provisioning is disabled', () => {
  const suspendAccountHandler = accountRoute.slice(accountRoute.indexOf('export async function DELETE'));
  assert.match(suspendAccountHandler, /requireAdminRequest\(request, true\)/);
  assert.doesNotMatch(suspendAccountHandler, /partnerAccountProvisioningEnabled/);
  assert.match(suspendAccountHandler, /project_account\.suspended/);
  assert.match(suspendAccountHandler, /project_account_sessions SET revoked_at/);
  assert.match(suspendAccountHandler, /project_mcp_access_tokens SET revoked_at/);
  assert.match(deleteAccountRoute, /project_account_sessions SET revoked_at/);
  assert.match(deleteAccountRoute, /project_mcp_access_tokens SET revoked_at/);
  assert.match(deleteAccountRoute, /project_mcp_authorization_codes SET consumed_at/);
});

test('production partner account access can be enabled for a named project without opening every partner', () => {
  assert.match(provisioningConfig, /INFERENCE_PARTNER_ACCOUNT_PROJECT_SLUGS/);
  assert.match(provisioningConfig, /partnerAccountProvisioningEnabled\(projectSlug\?: string\)/);
  assert.match(provisioningConfig, /partnerAccountProvisioningConfigured/);
  assert.match(deployWorkflow, /INFERENCE_PARTNER_ACCOUNT_PROJECT_SLUGS: \$\{\{ vars\.INFERENCE_PARTNER_ACCOUNT_PROJECT_SLUGS \|\| 'a-quant' \}\}/);
  assert.match(consoleCompose, /INFERENCE_PARTNER_ACCOUNT_PROJECT_SLUGS: \$\{INFERENCE_PARTNER_ACCOUNT_PROJECT_SLUGS:-\}/);
  assert.match(projectAuth, /lower\(p\.slug\) = ANY\(\$4::text\[\]\)/);
});

test('project allowlist enables only the named partner when global provisioning is off', () => {
  const previousGlobal = process.env.INFERENCE_PARTNER_ACCOUNTS_ENABLED;
  const previousProjects = process.env.INFERENCE_PARTNER_ACCOUNT_PROJECT_SLUGS;
  try {
    process.env.INFERENCE_PARTNER_ACCOUNTS_ENABLED = 'false';
    process.env.INFERENCE_PARTNER_ACCOUNT_PROJECT_SLUGS = ' a-quant, A-QUANT, other-project ';
    assert.equal(partnerAccountProvisioningEnabled(), false);
    assert.equal(partnerAccountProvisioningEnabled('A-QUANT'), true);
    assert.equal(partnerAccountProvisioningEnabled('not-allowed'), false);
    assert.equal(partnerAccountProvisioningConfigured(), true);
    process.env.INFERENCE_PARTNER_ACCOUNT_PROJECT_SLUGS = '';
    assert.equal(partnerAccountProvisioningConfigured(), false);
  } finally {
    if (previousGlobal === undefined) delete process.env.INFERENCE_PARTNER_ACCOUNTS_ENABLED;
    else process.env.INFERENCE_PARTNER_ACCOUNTS_ENABLED = previousGlobal;
    if (previousProjects === undefined) delete process.env.INFERENCE_PARTNER_ACCOUNT_PROJECT_SLUGS;
    else process.env.INFERENCE_PARTNER_ACCOUNT_PROJECT_SLUGS = previousProjects;
  }
});

test('administrator password reset records the inference relay user as token requester and audit actor', () => {
  assert.match(passwordResetService, /SELECT user_id FROM inference_relay\.users[\s\S]*WHERE hashpass_user_id = \$1 AND status = 'active'/);
  assert.match(passwordResetService, /requestedByRelayUserId = actor\.rows\[0\]\?\.user_id \?\? null/);
  assert.match(passwordResetService, /\[tokenHash, account\.account_id, requestedByRelayUserId\]/);
  assert.match(passwordResetService, /\[requestedByRelayUserId, account\.account_id, account\.project_slug, account\.username\]/);
});

test('reset link capture keeps the token when Strict Mode repeats the mount effect', () => {
  assert.match(resetPasswordPanel, /if \(tokenFromLink !== null\) setToken\(tokenFromLink\)/);
  assert.match(resetPasswordPanel, /window\.history\.replaceState\(null, '', `\$\{window\.location\.pathname\}\$\{window\.location\.search\}`\)/);
});

test('public MCP client registration is feature-gated and receives a dedicated edge limit', () => {
  assert.match(oauthRegister, /partnerAccountProvisioningConfigured/);
  assert.match(oauthRegister, /MAX_MCP_CLIENT_REGISTRATIONS_PER_24_HOURS = 500/);
  assert.match(oauthRegister, /pg_advisory_xact_lock/);
  assert.match(oauthRegister, /registration_limit_exceeded/);
  assert.match(oauthRegister, /retry-after/);
  assert.match(oauthRegister, /interval '180 days'/);
  assert.match(oauthRegister, /code\.consumed_at IS NULL AND code\.expires_at > now\(\)/);
  assert.match(oauthRegister, /token\.revoked_at IS NULL AND token\.expires_at > now\(\)/);
  assert.match(oauthRegister, /project_mcp_access_tokens/);
  assert.match(registrationMigration, /ADD COLUMN IF NOT EXISTS last_used_at timestamptz/);
  assert.match(registrationMigration, /inference_project_mcp_clients_created_idx/);
  assert.match(registrationMigration, /inference_project_mcp_clients_activity_idx/);
  assert.match(registrationMigration, /GRANT DELETE ON inference_relay\.project_mcp_clients TO inference_relay_console/);
  assert.match(projectAuth, /UPDATE inference_relay\.project_mcp_access_tokens t SET last_used_at = now\(\)/);
  assert.match(projectAuth, /UPDATE inference_relay\.project_mcp_clients c SET last_used_at = now\(\)/);
  assert.match(oauthAuthorize, /UPDATE inference_relay\.project_mcp_clients SET last_used_at = now\(\)/);
  assert.match(oauthToken, /UPDATE inference_relay\.project_mcp_clients SET last_used_at = now\(\)/);
  assert.match(publicEdgeLimits, /zone=inference_console_oauth_register:10m rate=5r\/m/);
  assert.match(publicEdgeTemplate, /location = \/api\/oauth\/register \{[\s\S]*?limit_req zone=inference_console_oauth_register burst=2 nodelay;/);
  assert.match(publicEdgeLimits, /zone=inference_console_project_login:10m rate=10r\/m/);
  assert.match(publicEdgeTemplate, /location = \/api\/auth\/password\/login \{[\s\S]*?limit_req zone=inference_console_project_login burst=2 nodelay;/);
  assert.match(projectMigration, /PRIMARY KEY \(username_hash, source_hash\)/);
  assert.match(projectAuth, /WHERE username_hash = \$1 AND source_hash = \$2/);
  assert.match(resourceMetadata, /hashpass\.club\/developers\/inference-api/);
  assert.match(oauthMetadata, /authorization_response_iss_parameter_supported: true/);
  assert.match(oauthAuthorizeRoute, /searchParams\.set\('iss', inferenceMcpIssuerUrl\(\)\)/);
});

test('OAuth codes are one use and MCP keys remain limited to scoped project tools', () => {
  assert.match(oauthAuthorize, /hashOpaqueId\(code\)/);
  assert.match(oauthAuthorize, /project_mcp_authorization_codes/);
  assert.match(oauthToken, /consumed_at IS NULL/);
  assert.match(oauthToken, /c\.expires_at > now\(\)/);
  assert.match(oauthToken, /partnerAccountProvisioningEnabled/);
  assert.doesNotMatch(oauthToken, /Date\.now\(\)/);
  assert.match(oauthToken, /pkceMatches/);
  assert.match(oauthToken, /hashOpaqueId\(token\)/);
  assert.match(mcpRoute, /server\/discover/);
  assert.match(mcpRoute, /-32022/);
  assert.match(mcpRoute, /-32020/);
  assert.ok(mcpRoute.includes("resultType: typeof responseResult.resultType === 'string' ? responseResult.resultType : 'complete'"));
  assert.match(mcpRoute, /cacheScope: 'private'/);
  assert.doesNotMatch(mcpRoute, /cacheScope: 'public'/);
  assert.match(mcpRoute, /initialize' && protocolVersion !== '2026-07-28'/);
  assert.match(mcpRoute, /insufficient_scope/);
  assert.match(mcpRoute, /resolveMcpProtocol/);
  assert.match(mcpRoute, /MCP_SUPPORTED_PROTOCOLS/);
  assert.match(mcpRoute, /inference\.keys\.create/);
  assert.match(mcpRoute, /inference\.keys\.revoke/);
  assert.match(mcpRoute, /trusted MCP client that keeps tool output out of model transcripts and logs/);
  assert.match(mcpRoute, /inference\.models\.list/);
  assert.match(mcpRoute, /resolveProjectMcpIdentity/);
  assert.match(mcpRoute, /return response\.ok \? \{ keys: Array\.isArray\(inventory\?\.keys\)/);
  assert.match(mcpRoute, /Unsupported key revocation field/);
});

test('MCP sessions use valid SQL and enforce Streamable HTTP origin, media, and version rules', () => {
  assert.match(sessionCreation, /WITH eligible AS MATERIALIZED[\s\S]*JOIN inserted USING \(account_id\)/);
  assert.doesNotMatch(sessionCreation, /RETURNING a\.account_id/);
  assert.match(mcpRoute, /requestOrigin && !requestHasProjectOrigin\(request\)/);
  assert.match(mcpRoute, /acceptsMcpResponses\(request\.headers\.get\('accept'\)\)/);
  assert.match(mcpProtocol, /'2026-07-28',\s*'2025-11-25',\s*'2025-06-18',\s*'2025-03-26'/);
  assert.doesNotMatch(mcpRoute, /'2024-11-05'/);
});

test('project API key audit records have one actor and a valid six-column value list', () => {
  const start = internalKeys.indexOf("'internal_virtual_key.created', 'internal_virtual_key', $1");
  assert.notEqual(start, -1);
  const end = internalKeys.indexOf('jsonb_build_object(', start);
  assert.notEqual(end, -1);
  const auditValues = internalKeys.slice(start, end);
  assert.equal((auditValues.match(/'internal_virtual_key\.created'/g) ?? []).length, 1);
  assert.ok(internalKeys.includes('!partnerAccountProvisioningEnabled(selected.rows[0]?.project_slug)'));
  assert.doesNotMatch(internalKeys.slice(internalKeys.indexOf('export async function DELETE')), /partnerAccountProvisioningEnabled/);
});
