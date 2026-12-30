'use client';

import { useState } from 'react';
import { ActionButton, Badge, FilterChip, FormField, SegmentedTabs, Surface } from '@hashpass/ui/primitives';
import { uiPalette, uiTokens } from '@hashpass/ui/tokens';
import { ScrollView, Text, View } from 'react-native';
import { ModelLimitEditor } from './ModelLimitEditor';
import type {
  AdminConsoleProps,
  AdminConsoleSnapshot,
  AdminTab,
  BifrostProviderKeyOption,
  CreatedInternalVirtualKey,
  CreatedProjectAccountBootstrap,
  GatewayModel,
  InternalProject,
  ModelProfile,
  ProjectAccount,
  ProjectAccountPasswordMode,
  ProjectAccountStatusFilter,
  ProjectKind,
} from './types/AdminConsole.types';

const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'providers', label: 'Providers' },
  { id: 'models', label: 'Models' },
  { id: 'internal-keys', label: 'Project API keys' },
  { id: 'scopes', label: 'Projects' },
  { id: 'accounts', label: 'Project accounts' },
  { id: 'audit', label: 'Audit' },
] as const;

function statusTone(status: string): 'accent' | 'neutral' {
  return ['ok', 'active', 'approved', 'enabled'].includes(status.toLowerCase()) ? 'accent' : 'neutral';
}

function KeyValue({ label, value }: { label: string; value: string }) {
  const palette = uiPalette('light');
  return (
    <View style={{ gap: uiTokens.space.xs, minWidth: 160, flexGrow: 1 }}>
      <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>{label}</Text>
      <Text style={{ color: palette.text, fontSize: uiTokens.type.label, fontWeight: '600' }}>{value}</Text>
    </View>
  );
}

function EmptyState({ title, body }: { title: string; body: string }) {
  const palette = uiPalette('light');
  return (
    <View style={{ paddingVertical: uiTokens.space.lg, gap: uiTokens.space.xs }}>
      <Text style={{ color: palette.text, fontSize: uiTokens.type.label, fontWeight: '700' }}>{title}</Text>
      <Text style={{ color: palette.muted, fontSize: uiTokens.type.body, lineHeight: 24 }}>{body}</Text>
    </View>
  );
}

function profileIsAvailable(profile: ModelProfile, models: GatewayModel[]): boolean {
  const provider = profile.providerName.toLowerCase();
  const providerPrefix = `${provider}/`;
  const qualifiedModelId = profile.providerModelId.toLowerCase().startsWith(providerPrefix)
    ? `${providerPrefix}${profile.providerModelId.slice(providerPrefix.length)}`
    : `${providerPrefix}${profile.providerModelId}`;
  return models.some((model) =>
    (model.id === profile.providerModelId || model.id === qualifiedModelId)
    && (!model.provider || model.provider.toLowerCase() === provider),
  );
}

export function AdminConsole({ initialSnapshot, user, csrfToken }: AdminConsoleProps) {
  const palette = uiPalette('light');
  const [snapshot, setSnapshot] = useState(initialSnapshot);
  const [tab, setTab] = useState<AdminTab>('overview');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [slug, setSlug] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [appKey, setAppKey] = useState('');
  const [description, setDescription] = useState('');
  const [projectKind, setProjectKind] = useState<ProjectKind>('first_party');
  const [partnerApprovalReference, setPartnerApprovalReference] = useState('');
  const [partnerConversionProjectId, setPartnerConversionProjectId] = useState<string | null>(null);
  const [partnerConversionReference, setPartnerConversionReference] = useState('');
  const [connectionName, setConnectionName] = useState('');
  const [providerCode, setProviderCode] = useState('');
  const [providerCredential, setProviderCredential] = useState('');
  const [termsReviewed, setTermsReviewed] = useState(false);
  const [termsReference, setTermsReference] = useState('');
  const [linkedConnectionName, setLinkedConnectionName] = useState('');
  const [linkedProviderCode, setLinkedProviderCode] = useState('');
  const [linkedProviderKeyId, setLinkedProviderKeyId] = useState('');
  const [linkedProviderKeys, setLinkedProviderKeys] = useState<BifrostProviderKeyOption[]>([]);
  const [linkedTermsReviewed, setLinkedTermsReviewed] = useState(false);
  const [linkedTermsReference, setLinkedTermsReference] = useState('');
  const [profileAlias, setProfileAlias] = useState('');
  const [profileName, setProfileName] = useState('');
  const [profileConnectionId, setProfileConnectionId] = useState('');
  const [profileModelId, setProfileModelId] = useState('');
  const [profileCapabilities, setProfileCapabilities] = useState('');
  const [profileContextLimit, setProfileContextLimit] = useState('');
  const [profileOutputLimit, setProfileOutputLimit] = useState('');
  const [grantProjectId, setGrantProjectId] = useState('');
  const [grantProfileIds, setGrantProfileIds] = useState<string[]>([]);
  const [repairProfileId, setRepairProfileId] = useState('');
  const [repairModelId, setRepairModelId] = useState('');
  const [keyProjectId, setKeyProjectId] = useState('');
  const [keyName, setKeyName] = useState('');
  const [keyProfileIds, setKeyProfileIds] = useState<string[]>([]);
  const [keyRequestsPerMinute, setKeyRequestsPerMinute] = useState('60');
  const [keyTokensPerMinute, setKeyTokensPerMinute] = useState('100000');
  const [oneTimeKey, setOneTimeKey] = useState<CreatedInternalVirtualKey | null>(null);
  const [accountProjectId, setAccountProjectId] = useState('');
  const [accountUsername, setAccountUsername] = useState('');
  const [accountRecoveryEmail, setAccountRecoveryEmail] = useState('');
  const [accountPasswordMode, setAccountPasswordMode] = useState<ProjectAccountPasswordMode>('temporary');
  const [accountPassword, setAccountPassword] = useState('');
  const [accountPasswordConfirmation, setAccountPasswordConfirmation] = useState('');
  const [accountFormError, setAccountFormError] = useState<string | null>(null);
  const [accountProvisioningEnabled, setAccountProvisioningEnabled] = useState<boolean | null>(null);
  const [accountControlsLoading, setAccountControlsLoading] = useState(false);
  const [accountLoadError, setAccountLoadError] = useState<string | null>(null);
  const [accountStatusFilter, setAccountStatusFilter] = useState<ProjectAccountStatusFilter>('all');
  const [accountSearch, setAccountSearch] = useState('');
  const [recoveryEmailAccountId, setRecoveryEmailAccountId] = useState<string | null>(null);
  const [recoveryEmailDraft, setRecoveryEmailDraft] = useState('');
  const [oneTimeProjectAccount, setOneTimeProjectAccount] = useState<CreatedProjectAccountBootstrap | null>(null);
  const [projectAccounts, setProjectAccounts] = useState<ProjectAccount[]>([]);
  const repairProfile = snapshot.profiles.find((profile) => profile.id === repairProfileId);

  async function refresh() {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch('/api/admin/overview', { cache: 'no-store' });
      if (!response.ok) throw new Error('Workspace status could not be refreshed');
      setSnapshot(await response.json() as AdminConsoleSnapshot);
    } catch {
      setMessage('Workspace data could not be refreshed. Check the service status and try again.');
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        cache: 'no-store',
        headers: { 'x-hashpass-csrf': csrfToken },
      });
      if (!response.ok) throw new Error('Sign-out failed');
      window.location.assign('/');
    } catch {
      setMessage('Sign-out could not be completed. Try again.');
    } finally {
      setBusy(false);
    }
  }

  async function createScope() {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch('/api/admin/projects', {
        method: 'POST',
        cache: 'no-store',
        headers: { 'content-type': 'application/json', 'x-hashpass-csrf': csrfToken },
        body: JSON.stringify({
          slug,
          displayName,
          appKey,
          description,
          projectKind,
          partnerApprovalReference: projectKind === 'partner' ? partnerApprovalReference : undefined,
        }),
      });
      const result = await response.json() as { error?: string; project?: { id: string; displayName: string } };
      if (!response.ok) throw new Error(result.error ?? 'Project could not be saved');
      setSlug('');
      setDisplayName('');
      setAppKey('');
      setDescription('');
      setProjectKind('first_party');
      setPartnerApprovalReference('');
      await refresh();
      if (projectKind === 'partner' && result.project?.id) {
        setTab('accounts');
        await loadProjectAccounts(result.project.id);
        setMessage(`${result.project.displayName} is registered as an approved partner. Continue with project-account setup below.`);
      } else {
        setTab('scopes');
        setMessage('HASHPASS first-party project created and recorded in the audit log.');
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Project could not be saved');
    } finally {
      setBusy(false);
    }
  }

  async function convertProjectToPartner(project: InternalProject) {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch('/api/admin/projects/partner-approval', {
        method: 'POST',
        cache: 'no-store',
        headers: { 'content-type': 'application/json', 'x-hashpass-csrf': csrfToken },
        body: JSON.stringify({
          projectId: project.id,
          partnerApprovalReference: partnerConversionReference,
        }),
      });
      const result = await response.json() as { error?: string; project?: { id: string; displayName: string } };
      if (!response.ok) throw new Error(result.error ?? 'Project could not be converted to an approved partner');
      setPartnerConversionProjectId(null);
      setPartnerConversionReference('');
      await refresh();
      setTab('accounts');
      await loadProjectAccounts(project.id);
      setMessage(`${project.displayName} is now registered as an approved partner. Project accounts are available below.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Project could not be converted to an approved partner');
    } finally {
      setBusy(false);
    }
  }

  async function loadProjectAccounts(projectId: string) {
    setAccountProjectId(projectId);
    setAccountFormError(null);
    setAccountLoadError(null);
    setAccountProvisioningEnabled(null);
    setOneTimeProjectAccount(null);
    setProjectAccounts([]);
    if (!projectId) return;
    setAccountControlsLoading(true);
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch(`/api/admin/project-accounts?projectId=${encodeURIComponent(projectId)}`, { cache: 'no-store' });
      const result = await response.json().catch(() => null) as { error?: string; accounts?: ProjectAccount[]; provisioningEnabled?: boolean } | null;
      if (typeof result?.provisioningEnabled === 'boolean') {
        setAccountProvisioningEnabled(result.provisioningEnabled);
      }
      if (!response.ok) {
        throw new Error(result?.error ?? `Account status request failed (HTTP ${response.status}).`);
      }
      if (!Array.isArray(result?.accounts)) {
        throw new Error(`Account status response was incomplete (HTTP ${response.status}).`);
      }
      if (typeof result.provisioningEnabled !== 'boolean') {
        throw new Error('The server did not report the production account-control status.');
      }
      setProjectAccounts(result.accounts);
    } catch (error) {
      setAccountLoadError(error instanceof Error ? error.message : 'Project accounts could not be loaded.');
    } finally {
      setAccountControlsLoading(false);
      setBusy(false);
    }
  }

  async function createProjectAccount() {
    setBusy(true);
    setMessage(null);
    setAccountFormError(null);
    const passwordMode = accountPasswordMode;
    const chosenPassword = accountPassword;
    try {
      const response = await fetch('/api/admin/project-accounts', {
        method: 'POST',
        cache: 'no-store',
        headers: { 'content-type': 'application/json', 'x-hashpass-csrf': csrfToken },
        body: JSON.stringify({
          projectId: accountProjectId,
          username: accountUsername,
          recoveryEmail: accountRecoveryEmail,
          passwordMode,
          ...(passwordMode === 'permanent' ? { password: chosenPassword } : {}),
        }),
      });
      const result = await response.json() as { error?: string; account?: { username: string; mustChangePassword?: boolean }; bootstrapPassword?: string };
      if (!response.ok) throw new Error(result.error ?? 'Project account could not be created');
      const oneTimePassword = result.bootstrapPassword ?? (passwordMode === 'permanent' ? chosenPassword : '');
      if (!result.account?.username || !oneTimePassword) throw new Error('Project account was created, but the credential could not be displayed. Reset the account before sharing access.');
      setAccountUsername('');
      setAccountRecoveryEmail('');
      setAccountPasswordMode('temporary');
      setAccountPassword('');
      setAccountPasswordConfirmation('');
      await loadProjectAccounts(accountProjectId);
      const mustChangePassword = result.account.mustChangePassword ?? passwordMode === 'temporary';
      setOneTimeProjectAccount({ projectId: accountProjectId, username: result.account.username, password: oneTimePassword, mustChangePassword });
      setMessage(mustChangePassword
        ? `Project account ${result.account.username} created. Share its temporary password through an approved private channel.`
        : `Project account ${result.account.username} created with the assigned password. Share it through an approved private channel.`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Project account could not be created';
      setAccountFormError(errorMessage);
    } finally {
      setBusy(false);
    }
  }

  async function resetProjectAccountPassword(account: ProjectAccount) {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch('/api/admin/project-accounts', {
        method: 'PATCH',
        cache: 'no-store',
        headers: { 'content-type': 'application/json', 'x-hashpass-csrf': csrfToken },
        body: JSON.stringify({ accountId: account.id }),
      });
      const result = await response.json() as { error?: string; account?: { username: string }; bootstrapPassword?: string };
      if (!response.ok) throw new Error(result.error ?? 'Project account password could not be reset');
      if (!result.account?.username || !result.bootstrapPassword) throw new Error('Password reset completed, but the one-time credential could not be displayed. Reset it again before sharing access.');
      await loadProjectAccounts(accountProjectId);
      setOneTimeProjectAccount({ projectId: accountProjectId, username: result.account.username, password: result.bootstrapPassword, mustChangePassword: true });
      setMessage(`A new temporary password was created for ${result.account.username}. Its earlier sessions and MCP tokens were revoked.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Project account password could not be reset');
    } finally {
      setBusy(false);
    }
  }

  async function sendProjectPasswordResetLink(account: ProjectAccount) {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch('/api/admin/project-accounts/reset-link', {
        method: 'POST',
        cache: 'no-store',
        headers: { 'content-type': 'application/json', 'x-hashpass-csrf': csrfToken },
        body: JSON.stringify({ accountId: account.id }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? 'Password reset link could not be sent');
      setMessage(`A password reset link was sent to ${account.recoveryEmail}.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Password reset link could not be sent');
    } finally {
      setBusy(false);
    }
  }

  async function saveProjectRecoveryEmail(account: ProjectAccount) {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch('/api/admin/project-accounts', {
        method: 'PUT',
        cache: 'no-store',
        headers: { 'content-type': 'application/json', 'x-hashpass-csrf': csrfToken },
        body: JSON.stringify({ accountId: account.id, recoveryEmail: recoveryEmailDraft }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? 'Recovery email could not be saved');
      setRecoveryEmailAccountId(null);
      setRecoveryEmailDraft('');
      await loadProjectAccounts(accountProjectId);
      setMessage(`Recovery email saved for ${account.username}.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Recovery email could not be saved');
    } finally {
      setBusy(false);
    }
  }

  async function copyProjectAccountCredentials() {
    if (!oneTimeProjectAccount) return;
    try {
      await navigator.clipboard.writeText(`Username: ${oneTimeProjectAccount.username}\nPassword: ${oneTimeProjectAccount.password}`);
      setMessage(oneTimeProjectAccount.mustChangePassword
        ? 'One-time credentials copied. Deliver them privately, then ask the user to change the password.'
        : 'One-time credentials copied. Deliver them through your approved private channel.');
    } catch {
      setMessage('Clipboard access is unavailable. Select and copy the one-time credentials directly.');
    }
  }

  async function suspendProjectAccount(account: ProjectAccount) {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch('/api/admin/project-accounts', {
        method: 'DELETE',
        cache: 'no-store',
        headers: { 'content-type': 'application/json', 'x-hashpass-csrf': csrfToken },
        body: JSON.stringify({ accountId: account.id }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? 'Project account could not be suspended');
      if (oneTimeProjectAccount?.username === account.username) setOneTimeProjectAccount(null);
      await loadProjectAccounts(accountProjectId);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Project account could not be suspended');
    } finally {
      setBusy(false);
    }
  }

  async function reactivateProjectAccount(account: ProjectAccount) {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch(`/api/admin/project-accounts/${encodeURIComponent(account.id)}/reactivate`, {
        method: 'POST',
        cache: 'no-store',
        headers: { 'content-type': 'application/json', 'x-hashpass-csrf': csrfToken },
        body: JSON.stringify({ accountId: account.id }),
      });
      const result = await response.json() as { error?: string; account?: { username: string; mustChangePassword?: boolean }; bootstrapPassword?: string };
      if (!response.ok) throw new Error(result.error ?? 'Project account could not be reactivated');
      if (!result.account?.username || !result.bootstrapPassword) throw new Error('Account reactivated, but its temporary password could not be displayed. Reset the password before sharing access.');
      await loadProjectAccounts(accountProjectId);
      setOneTimeProjectAccount({
        projectId: accountProjectId,
        username: result.account.username,
        password: result.bootstrapPassword,
        mustChangePassword: result.account.mustChangePassword ?? true,
      });
      setMessage(`Project account ${result.account.username} was reactivated with a temporary password. Share it privately and ask the user to change it.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Project account could not be reactivated');
    } finally {
      setBusy(false);
    }
  }

  async function deleteProjectAccount(account: ProjectAccount) {
    if (!window.confirm(`Delete the project account “${account.username}”? This blocks sign-in and revokes its dashboard and MCP sessions. Project API keys stay active.`)) return;
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch(`/api/admin/project-accounts/${encodeURIComponent(account.id)}`, {
        method: 'DELETE',
        cache: 'no-store',
        headers: { 'content-type': 'application/json', 'x-hashpass-csrf': csrfToken },
        body: JSON.stringify({ accountId: account.id }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? 'Project account could not be deleted');
      if (oneTimeProjectAccount?.username === account.username) setOneTimeProjectAccount(null);
      setMessage(`Project account ${account.username} was deleted. Its project API keys remain separately managed.`);
      await loadProjectAccounts(accountProjectId);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Project account could not be deleted');
    } finally {
      setBusy(false);
    }
  }

  async function loadExistingProviderKeys() {
    setBusy(true);
    setMessage(null);
    setLinkedProviderKeys([]);
    setLinkedProviderKeyId('');
    try {
      const response = await fetch(`/api/admin/provider-connections/link?providerCode=${encodeURIComponent(linkedProviderCode)}`, { cache: 'no-store' });
      const result = await response.json() as { error?: string; keys?: BifrostProviderKeyOption[] };
      if (!response.ok) throw new Error(result.error ?? 'Bifrost provider keys could not be loaded');
      const keys = Array.isArray(result.keys) ? result.keys : [];
      setLinkedProviderKeys(keys);
      setMessage(keys.length ? 'Select an enabled, unlinked provider key from Bifrost.' : 'Bifrost has no enabled unlinked provider keys for this provider.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Bifrost provider keys could not be loaded');
    } finally {
      setBusy(false);
    }
  }

  async function linkExistingProviderKey() {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch('/api/admin/provider-connections/link', {
        method: 'POST',
        cache: 'no-store',
        headers: { 'content-type': 'application/json', 'x-hashpass-csrf': csrfToken },
        body: JSON.stringify({
          connectionName: linkedConnectionName,
          providerCode: linkedProviderCode,
          bifrostProviderKeyId: linkedProviderKeyId,
          termsReviewed: linkedTermsReviewed,
          termsReviewReference: linkedTermsReference,
        }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? 'Existing Bifrost provider key could not be linked');
      setLinkedConnectionName('');
      setLinkedProviderCode('');
      setLinkedProviderKeyId('');
      setLinkedProviderKeys([]);
      setLinkedTermsReviewed(false);
      setLinkedTermsReference('');
      await refresh();
      setMessage('Existing Bifrost provider key linked. Its credential stayed in Bifrost.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Existing Bifrost provider key could not be linked');
    } finally {
      setBusy(false);
    }
  }

  async function createProviderConnection() {
    const credential = providerCredential;
    setProviderCredential('');
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch('/api/admin/provider-connections', {
        method: 'POST', cache: 'no-store',
        headers: { 'content-type': 'application/json', 'x-hashpass-csrf': csrfToken },
        body: JSON.stringify({
          name: connectionName, providerCode, credential, credentialClass: 'provider_api_key',
          termsReviewed, termsReviewReference: termsReference,
        }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? 'Provider connection could not be saved');
      setConnectionName(''); setProviderCode(''); setTermsReference(''); setTermsReviewed(false);
      await refresh();
      setMessage('Bifrost accepted the provider API key. HASHPASS stored only safe connection metadata.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Provider connection could not be saved');
    } finally {
      setBusy(false);
    }
  }

  async function revokeProviderConnection(connectionId: string) {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch('/api/admin/provider-connections', {
        method: 'DELETE',
        cache: 'no-store',
        headers: { 'content-type': 'application/json', 'x-hashpass-csrf': csrfToken },
        body: JSON.stringify({ connectionId }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? 'Provider key could not be revoked');
      await refresh();
      setMessage('Provider key removed from Bifrost and its HASHPASS connection disabled.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Provider key could not be revoked');
    } finally {
      setBusy(false);
    }
  }

  async function createModelProfile() {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch('/api/admin/model-profiles', {
        method: 'POST', cache: 'no-store',
        headers: { 'content-type': 'application/json', 'x-hashpass-csrf': csrfToken },
        body: JSON.stringify({
          alias: profileAlias, displayName: profileName, connectionId: profileConnectionId,
          providerModelId: profileModelId,
          capabilities: profileCapabilities.split(',').map((value) => value.trim()).filter(Boolean),
          maxContextTokens: Number(profileContextLimit), maxOutputTokens: Number(profileOutputLimit),
        }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? 'Model profile could not be saved');
      setProfileAlias(''); setProfileName(''); setProfileModelId(''); setProfileCapabilities(''); setProfileContextLimit(''); setProfileOutputLimit('');
      await refresh();
      setMessage('Model profile recorded.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Model profile could not be saved');
    } finally {
      setBusy(false);
    }
  }

  async function remapModelProfile() {
    const profile = snapshot.profiles.find((item) => item.id === repairProfileId);
    if (!profile || !repairModelId) return;
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch('/api/admin/model-profiles', {
        method: 'PATCH', cache: 'no-store',
        headers: { 'content-type': 'application/json', 'x-hashpass-csrf': csrfToken },
        body: JSON.stringify({ profileId: profile.id, providerModelId: repairModelId }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? 'Model profile could not be repaired');
      setRepairProfileId('');
      setRepairModelId('');
      await refresh();
      setMessage(`Profile ${profile.alias} now uses ${repairModelId}. Existing project grants remain in place.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Model profile could not be repaired');
    } finally {
      setBusy(false);
    }
  }

  async function grantSelectedProfiles() {
    if (!grantProjectId || grantProfileIds.length === 0) return;
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch('/api/admin/project-grants', {
        method: 'POST', cache: 'no-store',
        headers: { 'content-type': 'application/json', 'x-hashpass-csrf': csrfToken },
        body: JSON.stringify({ projectId: grantProjectId, profileIds: grantProfileIds }),
      });
      const result = await response.json() as { error?: string; granted?: number };
      if (!response.ok) throw new Error(result.error ?? 'Model access grant could not be saved');
      const granted = result.granted ?? grantProfileIds.length;
      setGrantProfileIds([]);
      await refresh();
      setMessage(`${granted} model ${granted === 1 ? 'profile was' : 'profiles were'} granted to the selected project.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Model access grant could not be saved');
    } finally {
      setBusy(false);
    }
  }

  async function revokeGrant(projectId: string, profileId: string) {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch('/api/admin/project-grants', {
        method: 'DELETE', cache: 'no-store',
        headers: { 'content-type': 'application/json', 'x-hashpass-csrf': csrfToken },
        body: JSON.stringify({ projectId, profileId }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? 'Model access grant could not be revoked');
      await refresh();
      setMessage('Project model access revoked and recorded in the audit log.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Model access grant could not be revoked');
    } finally {
      setBusy(false);
    }
  }

  async function createInternalKey() {
    setBusy(true);
    setMessage(null);
    setOneTimeKey(null);
    try {
      const response = await fetch('/api/admin/internal-keys', {
        method: 'POST',
        cache: 'no-store',
        headers: { 'content-type': 'application/json', 'x-hashpass-csrf': csrfToken },
        body: JSON.stringify({
          projectId: keyProjectId,
          name: keyName,
          profileIds: keyProfileIds,
          requestsPerMinute: Number(keyRequestsPerMinute),
          tokensPerMinute: Number(keyTokensPerMinute),
        }),
      });
      const result = await response.json() as { error?: string; apiKey?: string; keyId?: string; name?: string };
      if (!response.ok) throw new Error(result.error ?? 'Project API key could not be created');
      if (!result.apiKey || !result.keyId || !result.name) throw new Error('Bifrost created a key without returning its one-time credential. Check the Bifrost inventory before retrying.');
      setOneTimeKey({ name: result.name, keyId: result.keyId, apiKey: result.apiKey });
      setKeyName('');
      setKeyProfileIds([]);
      await refresh();
      setTab('internal-keys');
      setMessage('Project API key created. Save the credential in that project’s secret store now; it will not be shown again.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Project API key could not be created');
    } finally {
      setBusy(false);
    }
  }

  async function revokeInternalKey(id: string) {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch('/api/admin/internal-keys', {
        method: 'DELETE',
        cache: 'no-store',
        headers: { 'content-type': 'application/json', 'x-hashpass-csrf': csrfToken },
        body: JSON.stringify({ id }),
      });
      const result = await response.json() as { error?: string; status?: string; cleanup?: string };
      if (!response.ok && result.status !== 'disabled') throw new Error(result.error ?? 'Project API key could not be revoked');
      await refresh();
      setMessage(result.status === 'disabled' ? result.error ?? 'Project API key is disabled; retry revocation to finish cleanup.' : 'Project API key revoked and recorded in the audit log.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Project API key could not be revoked');
    } finally {
      setBusy(false);
    }
  }

  const sectionTitle = {
    overview: 'Gateway overview',
    providers: 'Provider connections',
    models: 'Model profiles',
    'internal-keys': 'Project API keys',
    scopes: 'Projects and access',
    accounts: 'Project accounts',
    audit: 'Recent activity',
  }[tab];
  const partnerProjects = snapshot.projects.filter((project) => project.status === 'active' && project.projectKind === 'partner');
  const activeFirstPartyProjects = snapshot.projects.filter((project) => project.status === 'active' && project.projectKind === 'first_party');
  const visibleProjectAccounts = projectAccounts.filter((account) => {
    const matchesStatus = accountStatusFilter === 'all' || account.status === accountStatusFilter;
    const query = accountSearch.trim().toLowerCase();
    const matchesSearch = !query || account.username.toLowerCase().includes(query) || (account.recoveryEmail ?? '').toLowerCase().includes(query);
    return matchesStatus && matchesSearch;
  });
  const accountCounts: Record<ProjectAccountStatusFilter, number> = {
    all: projectAccounts.length,
    active: projectAccounts.filter((account) => account.status === 'active').length,
    suspended: projectAccounts.filter((account) => account.status === 'suspended').length,
    deleted: projectAccounts.filter((account) => account.status === 'deleted').length,
  };
  const selectedAccountProject = partnerProjects.find((project) => project.id === accountProjectId);
  const normalizedAccountUsername = accountUsername.trim().toLowerCase();
  const validAccountUsername = /^[a-z0-9][a-z0-9._-]{2,63}$/.test(normalizedAccountUsername);
  const normalizedRecoveryEmail = accountRecoveryEmail.trim().toLowerCase();
  const validRecoveryEmail = normalizedRecoveryEmail.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedRecoveryEmail);
  const permanentPasswordLengthValid = accountPassword.length >= 12 && accountPassword.length <= 256;
  const permanentPasswordConfirmationValid = accountPassword === accountPasswordConfirmation && accountPasswordConfirmation.length > 0;
  const accountCreationChecks = [
    {
      id: 'project',
      label: 'Approved partner project',
      ready: Boolean(selectedAccountProject),
      detail: selectedAccountProject
        ? `${selectedAccountProject.displayName} is active and approved.`
        : 'Select an active approved partner project.',
    },
    {
      id: 'username',
      label: 'Username',
      ready: validAccountUsername,
      detail: !normalizedAccountUsername
        ? 'Enter a username.'
        : validAccountUsername
          ? 'Username format is valid.'
          : 'Use 3–64 letters, numbers, dots, underscores, or hyphens; start with a letter or number.',
    },
    {
      id: 'email',
      label: 'Recovery email',
      ready: validRecoveryEmail,
      detail: !normalizedRecoveryEmail
        ? 'Enter a recovery email.'
        : validRecoveryEmail
          ? 'Email format is valid.'
          : 'Enter a valid email address up to 254 characters.',
    },
    {
      id: 'password',
      label: accountPasswordMode === 'temporary' ? 'Temporary password' : 'Permanent password',
      ready: accountPasswordMode === 'temporary' || permanentPasswordLengthValid,
      detail: accountPasswordMode === 'temporary'
        ? 'The Console will generate a one-time password.'
        : accountPassword.length < 12
          ? 'Use at least 12 characters.'
          : accountPassword.length > 256
            ? 'Use no more than 256 characters.'
            : 'Password length is valid.',
    },
    {
      id: 'confirmation',
      label: 'Password confirmation',
      ready: accountPasswordMode === 'temporary' || permanentPasswordConfirmationValid,
      detail: accountPasswordMode === 'temporary'
        ? 'Not needed for a temporary password.'
        : !accountPasswordConfirmation
          ? 'Re-enter the permanent password.'
          : permanentPasswordConfirmationValid
            ? 'Passwords match.'
            : 'Passwords do not match.',
    },
    {
      id: 'gate',
      label: 'Production account controls',
      ready: accountProvisioningEnabled === true,
      detail: accountProvisioningEnabled === true
        ? 'Enabled.'
        : accountProvisioningEnabled === false
          ? 'This project is not enabled for account provisioning.'
          : busy
            ? 'Checking server controls…'
            : 'Server account-control status is unavailable.',
    },
  ];
  const canCreateProjectAccount = !busy && accountCreationChecks.every((check) => check.ready);
  const accountCheckStatus = canCreateProjectAccount
    ? 'READY'
    : accountProvisioningEnabled === false
      ? 'GATED'
      : accountControlsLoading
        ? 'CHECKING'
        : accountLoadError
          ? 'UNAVAILABLE'
          : 'NEEDS INPUT';
  const accountCheckSummary = canCreateProjectAccount
    ? 'Account is ready to create.'
    : accountProvisioningEnabled === false
      ? 'Account provisioning is disabled for this project.'
      : accountControlsLoading
        ? 'Checking production account controls…'
        : accountLoadError
          ? 'Account controls could not be checked. See inventory for the request error.'
          : accountCreationChecks.filter((check) => !check.ready).slice(0, 2).map((check) => check.detail).join(' · ')
            || 'Complete the required account fields.';

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, backgroundColor: palette.canvas, padding: uiTokens.space.lg }}>
      <View style={{ width: '100%', maxWidth: 1180, alignSelf: 'center', gap: uiTokens.space.lg }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: uiTokens.space.md }}>
          <View style={{ gap: uiTokens.space.xs }}>
            <Text style={{ color: palette.accent, fontSize: uiTokens.type.caption, fontWeight: '700', letterSpacing: 1.2 }}>HASHPASS · OPERATIONS</Text>
            <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.heading, fontWeight: '800' }}>Inference Console</Text>
            <Text style={{ color: palette.muted, fontSize: uiTokens.type.body }}>{user.email ?? 'Verified HASHPASS account'}</Text>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.sm }}>
            <ActionButton label="Refresh status" variant="secondary" loading={busy} onPress={refresh} />
            <ActionButton label="Sign out" variant="ghost" disabled={busy} onPress={signOut} />
          </View>
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.sm }}>
          <Badge mode="light" tone={snapshot.gateway.status === 'ok' ? 'accent' : 'neutral'}>
            BIFROST {snapshot.gateway.status === 'ok' ? 'CONNECTED' : 'UNAVAILABLE'}
          </Badge>
        </View>

        {message ? (
          <Surface mode="light" style={{ padding: uiTokens.space.md }}>
            <Text accessibilityRole="alert" style={{ color: palette.text, fontSize: uiTokens.type.label }}>{message}</Text>
          </Surface>
        ) : null}

        <SegmentedTabs<AdminTab>
          mode="light"
          tabs={tabs}
          value={tab}
          onChange={(nextTab) => {
            setTab(nextTab);
            if (nextTab === 'accounts' && !accountProjectId && partnerProjects[0]) {
              void loadProjectAccounts(partnerProjects[0].id);
            }
          }}
          fullWidth
          scrollable
          accessibilityLabel="Inference Console sections"
        />

        {tab === 'overview' ? (
          <View style={{ gap: uiTokens.space.md }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.md }}>
              <Surface mode="light" style={{ flexGrow: 1, flexBasis: 220, padding: uiTokens.space.lg, gap: uiTokens.space.sm }}>
                <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>BIFROST OSS</Text>
                <Text style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>{snapshot.gateway.version ?? 'Status unavailable'}</Text>
                <Text style={{ color: palette.muted, fontSize: uiTokens.type.body }}>Single private gateway node</Text>
              </Surface>
              <Surface mode="light" style={{ flexGrow: 1, flexBasis: 220, padding: uiTokens.space.lg, gap: uiTokens.space.sm }}>
                <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>PROVIDERS</Text>
                <Text style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>{snapshot.gateway.providers.length}</Text>
                <Text style={{ color: palette.muted, fontSize: uiTokens.type.body }}>Visible in Bifrost</Text>
              </Surface>
              <Surface mode="light" style={{ flexGrow: 1, flexBasis: 220, padding: uiTokens.space.lg, gap: uiTokens.space.sm }}>
                <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>MODEL ALIASES</Text>
                <Text style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>{snapshot.profiles.length}</Text>
                <Text style={{ color: palette.muted, fontSize: uiTokens.type.body }}>Profiles available by project grant</Text>
              </Surface>
              <Surface mode="light" style={{ flexGrow: 1, flexBasis: 220, padding: uiTokens.space.lg, gap: uiTokens.space.sm }}>
                <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>PROJECTS</Text>
                <Text style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>{snapshot.projects.length}</Text>
                <Text style={{ color: palette.muted, fontSize: uiTokens.type.body }}>First-party apps and approved partners</Text>
              </Surface>
              <Surface mode="light" style={{ flexGrow: 1, flexBasis: 220, padding: uiTokens.space.lg, gap: uiTokens.space.sm }}>
                <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>BIFROST VIRTUAL KEYS</Text>
                <Text style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>{snapshot.gateway.virtualKeysAvailable ? snapshot.gateway.virtualKeyCount : '—'}</Text>
                <Text style={{ color: palette.muted, fontSize: uiTokens.type.body }}>Metadata only · no raw values</Text>
              </Surface>
            </View>
            <Surface mode="light" style={{ padding: uiTokens.space.lg, gap: uiTokens.space.md }}>
              <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>Operations boundary</Text>
              <Text style={{ color: palette.muted, fontSize: uiTokens.type.body, lineHeight: 24 }}>
                HASHPASS records first-party projects and individually approved partners, model grants and safe provider metadata. Bifrost owns provider credentials, routing, virtual keys and gateway limits. Project API keys can call only the aliases granted here and are shown once at creation.
              </Text>
              <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>
                BYOK connections must use provider-approved credentials and authorization flows. Do not pool consumer subscription quotas.
              </Text>
            </Surface>
            <Surface mode="light" style={{ padding: uiTokens.space.lg, gap: uiTokens.space.md }}>
              <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>Recent project usage</Text>
              {snapshot.gateway.usageAvailable && snapshot.gateway.usage?.models.length ? snapshot.gateway.usage.models.map((item) => (
                <View key={item.model} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.md, paddingVertical: uiTokens.space.sm, borderBottomColor: palette.border, borderBottomWidth: 1 }}>
                  <KeyValue label="Model" value={item.model} />
                  <KeyValue label="Requests" value={String(item.requests)} />
                  <KeyValue label="Tokens" value={String(item.totalTokens)} />
                </View>
              )) : <EmptyState title="No usage summary available" body={snapshot.gateway.usageAvailable ? 'Bifrost has not returned model usage for the current reporting window.' : 'The private Bifrost usage endpoint is unavailable or not configured.'} />}
            </Surface>
          </View>
        ) : null}

        {tab === 'providers' ? (
          <Surface mode="light" style={{ padding: uiTokens.space.lg, gap: uiTokens.space.md }}>
            <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>{sectionTitle}</Text>
            <Text style={{ color: palette.muted, fontSize: uiTokens.type.body, lineHeight: 24 }}>
              Add a provider API key through the private Bifrost management API. The credential is submitted once, forwarded server-to-server, and never stored or returned by HASHPASS. Consumer subscription tokens are not supported.
            </Text>
            <View style={{ padding: uiTokens.space.md, backgroundColor: palette.raised, borderColor: palette.border, borderWidth: 1, borderRadius: uiTokens.radius.media, gap: uiTokens.space.xs }}>
              <Text style={{ color: palette.text, fontSize: uiTokens.type.label, fontWeight: '700' }}>Bifrost dashboard</Text>
              <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>Open the dashboard on hash.technology. Your HASHPASS workspace session and Bifrost sign-in are both required.</Text>
              <ActionButton label="Open Bifrost dashboard" variant="secondary" onPress={() => window.open('/bifrost/', '_blank', 'noopener,noreferrer')} />
            </View>
            {snapshot.gateway.status !== 'ok' ? <EmptyState title="Bifrost is not reachable" body="Check the private Bifrost service and its server-only management credentials." /> : null}
            {snapshot.gateway.providers.map((provider) => (
              <View key={provider.id} style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: uiTokens.space.md, paddingVertical: uiTokens.space.md, borderBottomColor: palette.border, borderBottomWidth: 1 }}>
                <KeyValue label="Provider" value={provider.name} />
                <KeyValue label="Provider ID" value={provider.id} />
                <Badge mode="light" tone={provider.enabled === true ? 'accent' : 'neutral'}>{provider.enabled === null ? 'STATUS UNKNOWN' : provider.enabled ? 'ENABLED' : 'DISABLED'}</Badge>
              </View>
            ))}
            {snapshot.gateway.providersAvailable && snapshot.gateway.providers.length === 0 ? <EmptyState title="No provider configured" body="Add an approved provider-issued API key through this workspace, then return here to review model profiles." /> : null}
            {!snapshot.gateway.providersAvailable ? <EmptyState title="Provider inventory unavailable" body="Bifrost is reachable, but provider inventory could not be read through its management API." /> : null}
            <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>HASHPASS tracks connection names, provider identifiers, credential class and terms-review references only. It does not store provider keys.</Text>
            <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>Terms approval is a manual service-owner attestation. HASHPASS does not automatically verify the provider terms or whether a Bifrost key ID is configured.</Text>
            <View style={{ height: 1, backgroundColor: palette.border, marginVertical: uiTokens.space.sm }} />
            <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>Register safe connection metadata</Text>
            <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>This adds a new provider credential to Bifrost. If the credential is already in Bifrost, use the link form below so it does not need to be entered again.</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.md }}>
              <View style={{ minWidth: 220, flexGrow: 1 }}><FormField mode="light" label="Connection name" value={connectionName} onChangeText={setConnectionName} placeholder="Primary OpenAI key" maxLength={120} /></View>
              <View style={{ minWidth: 220, flexGrow: 1 }}><FormField mode="light" label="Bifrost provider code" value={providerCode} onChangeText={setProviderCode} autoCapitalize="none" placeholder="openai" maxLength={64} /></View>
              <View style={{ minWidth: 220, flexGrow: 1 }}><FormField mode="light" label="Provider API key" value={providerCredential} onChangeText={setProviderCredential} secureTextEntry autoCapitalize="none" autoCorrect={false} placeholder="Enter a provider-issued API key" maxLength={4096} /></View>
            </View>
            <FilterChip mode="light" label="I reviewed that this provider permits this credential method and internal gateway use" selected={termsReviewed} onPress={() => setTermsReviewed((value) => !value)} />
            {termsReviewed ? <FormField mode="light" label="Terms review reference" value={termsReference} onChangeText={setTermsReference} placeholder="Provider terms URL or internal review reference" maxLength={500} /> : null}
            <ActionButton label="Add provider key to Bifrost" loading={busy} disabled={!snapshot.gateway.providers.length || !providerCredential || !termsReviewed || !termsReference.trim()} onPress={createProviderConnection} />
            <View style={{ height: 1, backgroundColor: palette.border, marginVertical: uiTokens.space.sm }} />
            <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>Link a provider key already in Bifrost</Text>
            <Text style={{ color: palette.muted, fontSize: uiTokens.type.body, lineHeight: 24 }}>This reads key IDs and model metadata from Bifrost. Provider secret values stay in Bifrost.</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.md }}>
              <View style={{ minWidth: 220, flexGrow: 1 }}><FormField mode="light" label="Connection name" value={linkedConnectionName} onChangeText={setLinkedConnectionName} placeholder="Primary OpenAI connection" maxLength={120} /></View>
              <View style={{ minWidth: 220, flexGrow: 1 }}><FormField mode="light" label="Bifrost provider code" value={linkedProviderCode} onChangeText={(value) => { setLinkedProviderCode(value); setLinkedProviderKeys([]); setLinkedProviderKeyId(''); }} autoCapitalize="none" placeholder="openai" maxLength={64} /></View>
            </View>
            {snapshot.gateway.providers.length ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.xs }}>
                {snapshot.gateway.providers.filter((provider) => provider.enabled !== false).map((provider) => (
                  <FilterChip key={provider.id} mode="light" label={provider.id} selected={linkedProviderCode.toLowerCase() === provider.id.toLowerCase()} onPress={() => { setLinkedProviderCode(provider.id); setLinkedProviderKeys([]); setLinkedProviderKeyId(''); }} />
                ))}
              </View>
            ) : null}
            <ActionButton label="Load unlinked Bifrost keys" variant="secondary" loading={busy} disabled={!linkedProviderCode.trim()} onPress={loadExistingProviderKeys} />
            {linkedProviderKeys.length ? (
              <View style={{ gap: uiTokens.space.sm }}>
                <Text style={{ color: palette.text, fontSize: uiTokens.type.label, fontWeight: '600' }}>Enabled keys available to link</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.xs }}>
                  {linkedProviderKeys.map((key) => (
                    <FilterChip key={key.id} mode="light" label={`${key.name} · ${key.id.slice(0, 8)}`} selected={linkedProviderKeyId === key.id} onPress={() => setLinkedProviderKeyId(key.id)} />
                  ))}
                </View>
                {linkedProviderKeyId ? (
                  <KeyValue
                    label="Selected Bifrost key"
                    value={`${linkedProviderKeyId} · ${(linkedProviderKeys.find((key) => key.id === linkedProviderKeyId)?.models ?? []).join(', ') || 'No model restriction listed'}`}
                  />
                ) : null}
              </View>
            ) : null}
            <FilterChip mode="light" label="I reviewed that this provider permits this credential method and gateway use" selected={linkedTermsReviewed} onPress={() => setLinkedTermsReviewed((value) => !value)} />
            {linkedTermsReviewed ? <FormField mode="light" label="Terms review reference" value={linkedTermsReference} onChangeText={setLinkedTermsReference} placeholder="Provider terms URL or internal review reference" maxLength={500} /> : null}
            <ActionButton label="Link selected Bifrost key" loading={busy} disabled={!linkedConnectionName.trim() || !linkedProviderCode.trim() || !linkedProviderKeyId || !linkedTermsReviewed || !linkedTermsReference.trim()} onPress={linkExistingProviderKey} />
            {snapshot.connections.length ? snapshot.connections.map((connection) => (
              <View key={connection.id} style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: uiTokens.space.md, paddingVertical: uiTokens.space.sm, borderBottomColor: palette.border, borderBottomWidth: 1 }}>
                <KeyValue label="Connection" value={connection.name} />
                <KeyValue label="Provider" value={`${connection.providerCode} · ${connection.bifrostProviderKeyId}`} />
                <KeyValue label="Credential class" value={connection.credentialClass.replaceAll('_', ' ')} />
                <Badge mode="light" tone={statusTone(connection.status)}>{connection.status.toUpperCase()}</Badge>
                <Badge mode="light" tone={statusTone(connection.termsReviewStatus)}>{connection.termsReviewStatus.toUpperCase()} · MANUAL REVIEW</Badge>
                {connection.status !== 'disabled' ? <ActionButton label="Revoke provider key" variant="secondary" disabled={busy} onPress={() => revokeProviderConnection(connection.id)} /> : null}
              </View>
            )) : <EmptyState title="No provider keys registered" body="Add an approved provider API key through the protected Bifrost management API." />}
            <View style={{ height: 1, backgroundColor: palette.border, marginVertical: uiTokens.space.sm }} />
            <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>Bifrost virtual-key inventory</Text>
              <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>Existing Bifrost key metadata only. Newly created project API keys are shown once in the Project API keys section.</Text>
            {snapshot.gateway.virtualKeysAvailable ? snapshot.gateway.virtualKeys.map((key) => (
              <View key={key.id} style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: uiTokens.space.md, paddingVertical: uiTokens.space.sm, borderBottomColor: palette.border, borderBottomWidth: 1 }}>
                <KeyValue label="Name" value={key.name} />
                <KeyValue label="Bifrost key ID" value={key.id} />
                <KeyValue label="Providers" value={key.allowedProviders.join(', ') || 'No provider allowlist'} />
                <KeyValue label="Allowed models" value={key.allowedModels.slice(0, 8).join(', ') || 'No model allowlist'} />
                <Badge mode="light" tone={key.active ? 'accent' : 'neutral'}>{key.active ? 'ACTIVE' : 'INACTIVE'}</Badge>
                {key.expiresAt ? <KeyValue label="Expires" value={new Date(key.expiresAt).toLocaleString()} /> : null}
              </View>
            )) : <EmptyState title="Virtual-key inventory unavailable" body="Bifrost did not return safe virtual-key metadata for this workspace." />}
            {snapshot.gateway.virtualKeysTruncated ? <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>Showing the first 100 entries of {snapshot.gateway.virtualKeyCount} virtual keys.</Text> : null}
          </Surface>
        ) : null}

        {tab === 'models' ? (
          <View style={{ gap: uiTokens.space.md }}>
            <Surface mode="light" style={{ padding: uiTokens.space.lg, gap: uiTokens.space.md }}>
              <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>Create a model profile</Text>
              <Text style={{ color: palette.muted, fontSize: uiTokens.type.body, lineHeight: 24 }}>Profiles expose a stable HASHPASS model alias for a model currently visible in Bifrost. Project API keys use this alias and can access only the provider model granted to their project.</Text>
              {snapshot.connections.length ? (
                <>
                  <Text style={{ color: palette.text, fontSize: uiTokens.type.label, fontWeight: '600' }}>Select an approved provider connection</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.xs }}>
                    {snapshot.connections.filter((connection) => connection.status === 'active' && connection.termsReviewStatus === 'approved').map((connection) => (
                      <FilterChip key={connection.id} mode="light" label={`${connection.name} · ${connection.providerCode}`} selected={profileConnectionId === connection.id} onPress={() => setProfileConnectionId(connection.id)} />
                    ))}
                  </View>
                </>
              ) : <EmptyState title="Register a provider first" body="An approved active provider connection is required before a model profile can be created." />}
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.md }}>
                <View style={{ minWidth: 220, flexGrow: 1 }}><FormField mode="light" label="API model alias" value={profileAlias} onChangeText={setProfileAlias} autoCapitalize="none" placeholder="general-reasoning" maxLength={120} /></View>
                <View style={{ minWidth: 220, flexGrow: 1 }}><FormField mode="light" label="Display name" value={profileName} onChangeText={setProfileName} placeholder="General reasoning" maxLength={120} /></View>
                <View style={{ minWidth: 220, flexGrow: 1 }}><FormField mode="light" label="Bifrost model ID" value={profileModelId} onChangeText={setProfileModelId} autoCapitalize="none" placeholder="provider model ID" maxLength={256} /></View>
                <View style={{ minWidth: 220, flexGrow: 1 }}><FormField mode="light" label="Maximum context tokens" value={profileContextLimit} onChangeText={setProfileContextLimit} keyboardType="number-pad" placeholder="Set from provider model docs" maxLength={7} /></View>
                <View style={{ minWidth: 220, flexGrow: 1 }}><FormField mode="light" label="Maximum output tokens" value={profileOutputLimit} onChangeText={setProfileOutputLimit} keyboardType="number-pad" placeholder="Set from provider model docs" maxLength={7} /></View>
                <View style={{ minWidth: 220, flexGrow: 1 }}><FormField mode="light" label="Capabilities (comma separated)" value={profileCapabilities} onChangeText={setProfileCapabilities} placeholder="chat,tools,vision" maxLength={400} /></View>
              </View>
              <ActionButton label="Save model profile" loading={busy} disabled={!snapshot.connections.length || !snapshot.gateway.modelsAvailable} onPress={createModelProfile} />
              <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>Context and output limits should come from the selected provider model documentation. HASHPASS does not infer commercial pricing; each project sees only its granted aliases.</Text>
            </Surface>

            <Surface mode="light" style={{ padding: uiTokens.space.lg, gap: uiTokens.space.md }}>
              <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>Model profiles</Text>
              {snapshot.profiles.length ? snapshot.profiles.map((profile) => {
                const available = snapshot.gateway.modelsAvailable && profileIsAvailable(profile, snapshot.gateway.models);
                return (
                <View key={profile.id} style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: uiTokens.space.md, paddingVertical: uiTokens.space.md, borderBottomColor: palette.border, borderBottomWidth: 1 }}>
                  <KeyValue label="Alias" value={profile.alias} />
                  <KeyValue label="Bifrost model" value={`${profile.providerName}/${profile.providerModelId}`} />
                  <KeyValue label="Connection" value={profile.connectionName} />
                  <Badge mode="light" tone={available ? statusTone(profile.status) : 'neutral'}>{!snapshot.gateway.modelsAvailable ? 'INVENTORY UNAVAILABLE' : available ? profile.status.toUpperCase() : 'MODEL UNAVAILABLE'}</Badge>
                  {snapshot.gateway.modelsAvailable && !available && profile.status === 'active' ? (
                    <ActionButton label={repairProfileId === profile.id ? 'Selected' : 'Repair model'} variant="secondary" disabled={busy || !snapshot.gateway.modelsAvailable} onPress={() => { setRepairProfileId(profile.id); setRepairModelId(''); }} />
                  ) : null}
                </View>
                );
              }) : <EmptyState title="No model profiles" body="Profiles are created after a provider connection and its permitted models are reviewed." />}
            </Surface>
            {repairProfile && snapshot.gateway.modelsAvailable ? (
              <Surface mode="light" style={{ padding: uiTokens.space.md, gap: uiTokens.space.sm }}>
                <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.label, fontWeight: '700' }}>Repair {repairProfile.alias}</Text>
                <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption, lineHeight: 20 }}>
                  This profile points to {repairProfile.providerModelId}, which Bifrost no longer lists. Choose a live {repairProfile.providerName} model. Its public alias and project grants will stay the same.
                </Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.xs }}>
                  {snapshot.gateway.models.filter((model) => !model.provider || model.provider.toLowerCase() === repairProfile.providerName.toLowerCase()).slice(0, 50).map((model) => (
                    <FilterChip key={`${model.provider ?? 'provider'}:${model.id}`} mode="light" label={model.displayName ? `${model.displayName} · ${model.id}` : model.id} selected={repairModelId === model.id} onPress={() => setRepairModelId(model.id)} />
                  ))}
                </View>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.xs }}>
                  <ActionButton label="Update model mapping" loading={busy} disabled={!repairModelId} onPress={remapModelProfile} />
                  <ActionButton label="Cancel" variant="secondary" disabled={busy} onPress={() => { setRepairProfileId(''); setRepairModelId(''); }} />
                </View>
              </Surface>
            ) : null}
            <ModelLimitEditor profiles={snapshot.profiles} projects={snapshot.projects} csrfToken={csrfToken} />
            <Surface mode="light" style={{ padding: uiTokens.space.lg, gap: uiTokens.space.md }}>
              <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>Models visible in Bifrost</Text>
              {snapshot.gateway.modelsAvailable ? snapshot.gateway.models.slice(0, 100).map((model) => (
                <FilterChip key={`${model.provider ?? 'provider'}:${model.id}`} mode="light" label={`${model.provider ?? 'provider'} · ${model.id}`} selected={repairProfile ? repairModelId === model.id : profileModelId === model.id} onPress={() => {
                  if (repairProfile) {
                    if (!model.provider || model.provider.toLowerCase() === repairProfile.providerName.toLowerCase()) setRepairModelId(model.id);
                    return;
                  }
                  setProfileModelId(model.id);
                  const match = snapshot.connections.find((connection) => connection.providerCode.toLowerCase() === (model.provider ?? '').toLowerCase());
                  if (match) setProfileConnectionId(match.id);
                }} />
              )) : null}
              {snapshot.gateway.modelsAvailable && snapshot.gateway.models.length === 0 ? <EmptyState title="No models visible" body="Configure a provider and model in Bifrost before adding a HASHPASS alias." /> : null}
              {!snapshot.gateway.modelsAvailable ? <EmptyState title="Model inventory unavailable" body="The private Bifrost model-list endpoint is unavailable or not configured." /> : null}
            </Surface>
          </View>
        ) : null}

        {tab === 'internal-keys' ? (
          <View style={{ gap: uiTokens.space.md }}>
            <Surface mode="light" style={{ padding: uiTokens.space.lg, gap: uiTokens.space.md }}>
              <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>Create a project API key</Text>
              <Text style={{ color: palette.muted, fontSize: uiTokens.type.body, lineHeight: 24 }}>This Bifrost virtual key is also the bearer credential accepted by the HASHPASS API. It is limited to the selected project, model aliases and rate limits. The raw key is returned once; HASHPASS stores only its fingerprint.</Text>
              <Text style={{ color: palette.text, fontSize: uiTokens.type.label, fontWeight: '600' }}>Active first-party or approved partner project</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.xs }}>
                {snapshot.projects.filter((project) => project.status === 'active').map((project) => (
                  <FilterChip key={project.id} mode="light" label={`${project.displayName} · ${project.slug}`} selected={keyProjectId === project.id} onPress={() => { setKeyProjectId(project.id); setKeyProfileIds([]); }} />
                ))}
              </View>
              <FormField mode="light" label="Project API key name" value={keyName} onChangeText={setKeyName} placeholder="agent-core-runtime" maxLength={100} />
              <Text style={{ color: palette.text, fontSize: uiTokens.type.label, fontWeight: '600' }}>Granted active model profiles</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.xs }}>
                {snapshot.grants.filter((grant) => grant.projectId === keyProjectId && grant.status === 'active').map((grant) => {
                  const profile = snapshot.profiles.find((item) => item.id === grant.profileId && item.status === 'active');
                  if (!profile) return null;
                  if (!snapshot.gateway.modelsAvailable) {
                    return <Text key={profile.id} style={{ color: palette.muted, fontSize: uiTokens.type.caption, lineHeight: 20 }}>Bifrost model inventory is unavailable. Refresh before creating a key.</Text>;
                  }
                  if (!profileIsAvailable(profile, snapshot.gateway.models)) {
                    return (
                      <Text key={profile.id} style={{ color: palette.danger, fontSize: uiTokens.type.caption, lineHeight: 20 }}>
                        {profile.alias} is unavailable in Bifrost. A global admin can repair its model mapping in Models before it can be used in a key.
                      </Text>
                    );
                  }
                  const selected = keyProfileIds.includes(profile.id);
                  return <FilterChip key={profile.id} mode="light" label={`${profile.alias} · ${profile.providerName}`} selected={selected} onPress={() => setKeyProfileIds((current) => selected ? current.filter((id) => id !== profile.id) : [...current, profile.id])} />;
                })}
              </View>
              {!keyProjectId ? <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>Choose a project scope to see its active model grants.</Text> : null}
              {keyProjectId && !snapshot.grants.some((grant) => grant.projectId === keyProjectId && grant.status === 'active' && snapshot.profiles.some((profile) => profile.id === grant.profileId && profile.status === 'active' && profileIsAvailable(profile, snapshot.gateway.models))) ? <EmptyState title="No available model grants" body="Grant a live model profile to this project before creating its API key." /> : null}
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.md }}>
                <View style={{ minWidth: 220, flexGrow: 1 }}><FormField mode="light" label="Requests per minute" value={keyRequestsPerMinute} onChangeText={setKeyRequestsPerMinute} keyboardType="number-pad" maxLength={6} /></View>
                <View style={{ minWidth: 220, flexGrow: 1 }}><FormField mode="light" label="Tokens per minute" value={keyTokensPerMinute} onChangeText={setKeyTokensPerMinute} keyboardType="number-pad" maxLength={9} /></View>
              </View>
              <ActionButton label="Create project API key" loading={busy} disabled={!keyProjectId || !keyName.trim() || keyProfileIds.length === 0 || !Number(keyRequestsPerMinute) || !Number(keyTokensPerMinute) || snapshot.gateway.status !== 'ok'} onPress={createInternalKey} />
            </Surface>

            {oneTimeKey ? (
              <Surface mode="light" style={{ padding: uiTokens.space.lg, gap: uiTokens.space.md }}>
                <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>Save this key now</Text>
                <Text style={{ color: palette.muted, fontSize: uiTokens.type.body, lineHeight: 24 }}>This is the only time HASHPASS can show the raw value. Store it in that project’s secret manager, then clear it from this page.</Text>
                <KeyValue label="Name" value={oneTimeKey.name} />
                <KeyValue label="Bifrost key ID" value={oneTimeKey.keyId} />
                <Text selectable accessibilityLabel="One-time HASHPASS project API bearer key" style={{ color: palette.text, backgroundColor: palette.raised, borderColor: palette.border, borderWidth: 1, borderRadius: uiTokens.radius.input, padding: uiTokens.space.md, fontSize: uiTokens.type.label, fontFamily: 'monospace' }}>{oneTimeKey.apiKey}</Text>
                <ActionButton label="Clear one-time key from this page" variant="secondary" onPress={() => setOneTimeKey(null)} />
              </Surface>
            ) : null}

            <Surface mode="light" style={{ padding: uiTokens.space.lg, gap: uiTokens.space.md }}>
              <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>Project API key inventory</Text>
              {snapshot.internalKeys.length ? snapshot.internalKeys.map((key) => (
                <View key={key.id} style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: uiTokens.space.md, paddingVertical: uiTokens.space.md, borderBottomColor: palette.border, borderBottomWidth: 1 }}>
                  <KeyValue label="Name" value={key.name} />
                  <KeyValue label="Project scope" value={key.projectSlug} />
                  <KeyValue label="Bifrost key ID" value={key.bifrostKeyId} />
                  <KeyValue label="Allowed aliases" value={key.allowedModelAliases.join(', ')} />
                  <Badge mode="light" tone={statusTone(key.status)}>{key.status.toUpperCase()}</Badge>
                  {key.status === 'active' || key.status === 'disabled' ? <ActionButton label={key.status === 'disabled' ? 'Retry revocation' : 'Revoke project API key'} variant="secondary" disabled={busy} onPress={() => revokeInternalKey(key.id)} /> : null}
                </View>
              )) : <EmptyState title="No project API keys" body="Create a key after registering a project and granting one or more model profiles." />}
            </Surface>
          </View>
        ) : null}

        {tab === 'scopes' ? (
          <View style={{ gap: uiTokens.space.md }}>
            <Surface mode="light" style={{ padding: uiTokens.space.lg, gap: uiTokens.space.md }}>
              <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>Register a project</Text>
              <Text style={{ color: palette.muted, fontSize: uiTokens.type.body, lineHeight: 24 }}>Register a HASHPASS application or an individually approved partner. External organizations must use Approved partner to appear in Project accounts. If one was registered as first-party, convert it below by recording its approval reference.</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.md }}>
                <View style={{ minWidth: 220, flexGrow: 1 }}><FormField mode="light" label="Scope slug" value={slug} onChangeText={setSlug} autoCapitalize="none" placeholder="agent-core" maxLength={63} /></View>
                <View style={{ minWidth: 220, flexGrow: 1 }}><FormField mode="light" label="Display name" value={displayName} onChangeText={setDisplayName} placeholder="Agent Core" maxLength={120} /></View>
                <View style={{ minWidth: 220, flexGrow: 1 }}><FormField mode="light" label="Application identifier" value={appKey} onChangeText={setAppKey} autoCapitalize="none" placeholder="agent-core" maxLength={120} /></View>
              </View>
              <FormField mode="light" label="Description" value={description} onChangeText={setDescription} placeholder="Application purpose and owner" multiline numberOfLines={3} maxLength={1000} />
              <Text style={{ color: palette.text, fontSize: uiTokens.type.label, fontWeight: '600' }}>Project type</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.xs }}>
                <FilterChip mode="light" label="HASHPASS first-party" selected={projectKind === 'first_party'} onPress={() => { setProjectKind('first_party'); setPartnerApprovalReference(''); }} />
                <FilterChip mode="light" label="Approved partner" selected={projectKind === 'partner'} onPress={() => setProjectKind('partner')} />
              </View>
              {projectKind === 'partner' ? (
                <>
                  <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>The signed-in global administrator’s approval is recorded with this reference.</Text>
                  <FormField mode="light" label="Partner approval reference" value={partnerApprovalReference} onChangeText={setPartnerApprovalReference} placeholder="Agreement or approval ticket" maxLength={500} />
                </>
              ) : null}
              <ActionButton label={projectKind === 'partner' ? 'Approve and register partner' : 'Register first-party project'} loading={busy} disabled={!slug.trim() || !displayName.trim() || !appKey.trim() || (projectKind === 'partner' && !partnerApprovalReference.trim())} onPress={createScope} />
            </Surface>
            <Surface mode="light" style={{ padding: uiTokens.space.lg, gap: uiTokens.space.md }}>
              <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>Registered projects</Text>
              {snapshot.projects.length ? snapshot.projects.map((project) => (
                <View key={project.id} style={{ gap: uiTokens.space.sm, paddingVertical: uiTokens.space.md, borderBottomColor: palette.border, borderBottomWidth: 1 }}>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: uiTokens.space.md }}>
                    <KeyValue label="Application" value={project.displayName} />
                    <KeyValue label="Scope" value={project.slug} />
                    <KeyValue label="App key" value={project.appKey} />
                    <KeyValue label="Partner approval" value={project.partnerApprovalReference ?? 'Not required · first-party'} />
                    <Badge mode="light" tone={project.projectKind === 'partner' ? 'accent' : 'neutral'}>{project.projectKind.replaceAll('_', ' ').toUpperCase()}</Badge>
                    <Badge mode="light" tone={statusTone(project.status)}>{project.status.toUpperCase()}</Badge>
                    {project.status === 'active' && project.projectKind === 'first_party' ? (
                      <ActionButton
                        label="Convert to approved partner"
                        variant="secondary"
                        disabled={busy}
                        onPress={() => {
                          setPartnerConversionProjectId(project.id);
                          setPartnerConversionReference('');
                        }}
                      />
                    ) : null}
                  </View>
                  {partnerConversionProjectId === project.id ? (
                    <View style={{ gap: uiTokens.space.sm }}>
                      <Text style={{ color: palette.muted, fontSize: uiTokens.type.body, lineHeight: 24 }}>
                        Record the approval reference for {project.displayName}. Its project ID and model grants stay attached.
                      </Text>
                      <FormField
                        mode="light"
                        label="Partner approval reference"
                        value={partnerConversionReference}
                        onChangeText={setPartnerConversionReference}
                        placeholder="Agreement or approval ticket"
                        maxLength={500}
                      />
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.xs }}>
                        <ActionButton
                          label="Record approval and convert"
                          loading={busy}
                          disabled={!partnerConversionReference.trim()}
                          onPress={() => void convertProjectToPartner(project)}
                        />
                        <ActionButton
                          label="Cancel"
                          variant="secondary"
                          disabled={busy}
                          onPress={() => {
                            setPartnerConversionProjectId(null);
                            setPartnerConversionReference('');
                          }}
                        />
                      </View>
                    </View>
                  ) : null}
                </View>
              )) : <EmptyState title="No projects registered" body="Use this form to add a first-party HASHPASS service or an approved partner project." />}
            </Surface>
            <Surface mode="light" style={{ padding: uiTokens.space.lg, gap: uiTokens.space.md }}>
              <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>Project model access</Text>
              <Text style={{ color: palette.muted, fontSize: uiTokens.type.body, lineHeight: 24 }}>Grant each model alias to the specific first-party or approved partner project that needs it. Project API keys enforce provider, model and rate limits.</Text>
              <Text style={{ color: palette.text, fontSize: uiTokens.type.label, fontWeight: '600' }}>Project</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.xs }}>
                {snapshot.projects.filter((project) => project.status === 'active').map((project) => (
                  <FilterChip key={project.id} mode="light" label={project.displayName} selected={grantProjectId === project.id} onPress={() => { setGrantProjectId(project.id); setGrantProfileIds([]); }} />
                ))}
              </View>
              <Text style={{ color: palette.text, fontSize: uiTokens.type.label, fontWeight: '600' }}>Available model profiles</Text>
              <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>Select one or more live profiles to grant together.</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.xs }}>
                {snapshot.profiles.filter((profile) => profile.status === 'active' && profileIsAvailable(profile, snapshot.gateway.models)).map((profile) => (
                  <FilterChip key={profile.id} mode="light" label={`${profile.alias}${snapshot.grants.some((grant) => grant.projectId === grantProjectId && grant.profileId === profile.id && grant.status === 'active') ? ' · granted' : ''}`} selected={grantProfileIds.includes(profile.id)} onPress={() => setGrantProfileIds((current) => current.includes(profile.id) ? current.filter((id) => id !== profile.id) : [...current, profile.id])} />
                ))}
              </View>
              {!snapshot.gateway.modelsAvailable ? <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>Bifrost model inventory is unavailable. Refresh before granting access.</Text> : null}
              {snapshot.gateway.modelsAvailable && !snapshot.profiles.some((profile) => profile.status === 'active' && profileIsAvailable(profile, snapshot.gateway.models)) ? <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>No active profiles match the current Bifrost model inventory. Add or repair a profile in Models first.</Text> : null}
              <ActionButton label={grantProfileIds.length ? `Grant ${grantProfileIds.length} model ${grantProfileIds.length === 1 ? 'profile' : 'profiles'}` : 'Grant selected models'} loading={busy} disabled={!grantProjectId || grantProfileIds.length === 0 || !snapshot.gateway.modelsAvailable} onPress={grantSelectedProfiles} />
              {snapshot.grants.length ? snapshot.grants.map((grant) => (
                <View key={`${grant.projectId}:${grant.profileId}`} style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: uiTokens.space.md, paddingVertical: uiTokens.space.sm, borderBottomColor: palette.border, borderBottomWidth: 1 }}>
                  <KeyValue label="Scope" value={grant.projectSlug} />
                  <KeyValue label="Model alias" value={grant.alias} />
                  <Badge mode="light" tone={statusTone(grant.status)}>{grant.status.toUpperCase()}</Badge>
                  {grant.status === 'active' ? <ActionButton label="Revoke" variant="secondary" disabled={busy} onPress={() => revokeGrant(grant.projectId, grant.profileId)} /> : null}
                </View>
              )) : <EmptyState title="No model grants recorded" body="Grant a model alias only to a first-party service or approved partner that needs it." />}
            </Surface>
          </View>
        ) : null}

        {tab === 'accounts' ? (
          <View style={{ gap: uiTokens.space.md }}>
            <Surface mode="light" style={{ padding: uiTokens.space.lg, gap: uiTokens.space.md }}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: uiTokens.space.md }}>
                <View style={{ flexGrow: 1, flexBasis: 280, gap: uiTokens.space.xs }}>
                  <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>Project accounts</Text>
                  <Text style={{ color: palette.muted, fontSize: uiTokens.type.body, lineHeight: 24 }}>Create and manage project manager logins for approved partner projects. Each account can access only its own project.</Text>
                </View>
              </View>
              {partnerProjects.length ? (
                <>
                  <Text style={{ color: palette.text, fontSize: uiTokens.type.label, fontWeight: '600' }}>Approved partner project</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.xs }}>
                    {partnerProjects.map((project) => (
                      <FilterChip key={project.id} mode="light" label={project.displayName} selected={accountProjectId === project.id} onPress={() => {
                        setAccountSearch('');
                        setAccountStatusFilter('all');
                        setRecoveryEmailAccountId(null);
                        void loadProjectAccounts(project.id);
                      }} />
                    ))}
                  </View>
                </>
              ) : (
                <>
                  <EmptyState
                    title={activeFirstPartyProjects.length ? 'Your projects are registered as first-party' : 'No active approved partner projects'}
                    body={activeFirstPartyProjects.length
                      ? 'Project accounts are only available for approved partner projects. Select a project below to record its partner approval in Projects.'
                      : 'Register an external organization as an approved partner before creating project manager accounts.'}
                  />
                  {activeFirstPartyProjects.map((project) => (
                    <View key={project.id} style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: uiTokens.space.md }}>
                      <KeyValue label="First-party project" value={`${project.displayName} · ${project.slug}`} />
                      <ActionButton
                        label="Convert to approved partner"
                        variant="secondary"
                        disabled={busy}
                        onPress={() => {
                          setPartnerConversionProjectId(project.id);
                          setPartnerConversionReference('');
                          setTab('scopes');
                        }}
                      />
                    </View>
                  ))}
                  {!activeFirstPartyProjects.length ? (
                    <ActionButton label="Open project setup" variant="secondary" onPress={() => setTab('scopes')} />
                  ) : null}
                </>
              )}
            </Surface>

            {accountProjectId ? (
              <>
                <Surface mode="light" style={{ padding: uiTokens.space.lg, gap: uiTokens.space.md }}>
                  <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>Create a project manager</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.md }}>
                    <View style={{ minWidth: 220, flexGrow: 1 }}>
                      <FormField mode="light" label="Username" value={accountUsername} onChangeText={(value) => { setAccountUsername(value); setAccountFormError(null); }} autoCapitalize="none" autoCorrect={false} placeholder="project-manager" maxLength={64} />
                    </View>
                    <View style={{ minWidth: 220, flexGrow: 1 }}>
                      <FormField mode="light" label="Recovery email" value={accountRecoveryEmail} onChangeText={(value) => { setAccountRecoveryEmail(value); setAccountFormError(null); }} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" placeholder="manager@example.com" maxLength={254} />
                    </View>
                  </View>
                  <Text style={{ color: palette.text, fontSize: uiTokens.type.label, fontWeight: '600' }}>Password setup</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.xs }}>
                    <FilterChip mode="light" label="Temporary · change at first sign-in" selected={accountPasswordMode === 'temporary'} onPress={() => {
                      setAccountPasswordMode('temporary');
                      setAccountPassword('');
                      setAccountPasswordConfirmation('');
                      setAccountFormError(null);
                    }} />
                    <FilterChip mode="light" label="Set a permanent password" selected={accountPasswordMode === 'permanent'} onPress={() => {
                      setAccountPasswordMode('permanent');
                      setAccountPassword('');
                      setAccountPasswordConfirmation('');
                      setAccountFormError(null);
                    }} />
                  </View>
                  {accountPasswordMode === 'temporary' ? (
                    <Text style={{ color: palette.muted, fontSize: uiTokens.type.body, lineHeight: 24 }}>The Console generates a one-time password. The user must replace it before creating project API keys or authorizing MCP.</Text>
                  ) : (
                    <>
                      <Text style={{ color: palette.muted, fontSize: uiTokens.type.body, lineHeight: 24 }}>Enter a unique password of 12 to 256 characters. It is hashed on the server and shown here once after creation.</Text>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.md }}>
                        <View style={{ minWidth: 220, flexGrow: 1 }}>
                          <FormField mode="light" label="Permanent password" value={accountPassword} onChangeText={(value) => { setAccountPassword(value); setAccountFormError(null); }} secureTextEntry autoCapitalize="none" autoCorrect={false} autoComplete="new-password" maxLength={256} />
                        </View>
                        <View style={{ minWidth: 220, flexGrow: 1 }}>
                          <FormField mode="light" label="Confirm password" value={accountPasswordConfirmation} onChangeText={(value) => { setAccountPasswordConfirmation(value); setAccountFormError(null); }} secureTextEntry autoCapitalize="none" autoCorrect={false} autoComplete="new-password" maxLength={256} />
                        </View>
                      </View>
                    </>
                  )}
                  <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: uiTokens.space.xs }}>
                    <Badge mode="light" tone={accountCheckStatus === 'READY' ? 'accent' : 'neutral'}>{accountCheckStatus}</Badge>
                    <Text style={{ color: accountCheckStatus === 'READY' ? palette.accent : palette.muted, fontSize: uiTokens.type.caption, lineHeight: 20, flexShrink: 1 }}>
                      {accountCheckSummary}
                    </Text>
                  </View>
                  {accountFormError ? (
                    <Text accessibilityRole="alert" style={{ color: palette.danger, fontSize: uiTokens.type.caption, lineHeight: 20 }}>
                      {accountFormError}
                    </Text>
                  ) : null}
                  <ActionButton
                    label={accountProvisioningEnabled === false
                      ? 'Account creation is gated'
                      : accountLoadError && accountProvisioningEnabled === null
                        ? 'Account status unavailable'
                        : 'Create project manager account'}
                    loading={busy}
                    disabled={!canCreateProjectAccount}
                    onPress={() => void createProjectAccount()}
                  />
                </Surface>

                {oneTimeProjectAccount?.projectId === accountProjectId ? (
                  <Surface mode="light" style={{ padding: uiTokens.space.lg, gap: uiTokens.space.md }}>
                    <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>
                      {oneTimeProjectAccount.mustChangePassword ? 'Temporary password · shown once' : 'Assigned password · shown once'}
                    </Text>
                    <Text selectable style={{ color: palette.text, fontSize: uiTokens.type.body, lineHeight: 24 }}>
                      Username: {oneTimeProjectAccount.username}{'\n'}Password: {oneTimeProjectAccount.password}
                    </Text>
                    <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption, lineHeight: 20 }}>
                      {oneTimeProjectAccount.mustChangePassword
                        ? 'Share through an approved private channel. The user must change this password before creating project API keys or authorizing MCP.'
                        : 'The password is not stored in the Console or repository. Share it through an approved private channel; it will not be shown again after you clear this panel.'}
                    </Text>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.xs }}>
                      <ActionButton label="Copy credentials" variant="secondary" onPress={() => void copyProjectAccountCredentials()} />
                      <ActionButton label="Clear credentials" variant="secondary" onPress={() => setOneTimeProjectAccount(null)} />
                    </View>
                  </Surface>
                ) : null}

                <Surface mode="light" style={{ padding: uiTokens.space.lg, gap: uiTokens.space.md }}>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: uiTokens.space.md }}>
                    <View style={{ gap: uiTokens.space.xs }}>
                      <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>Account inventory</Text>
                      <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>{visibleProjectAccounts.length} shown · {projectAccounts.length} total</Text>
                    </View>
                    <ActionButton label="Reload accounts" variant="secondary" loading={busy} onPress={() => void loadProjectAccounts(accountProjectId)} />
                  </View>
                  {accountLoadError ? (
                    <Text accessibilityRole="alert" style={{ color: palette.danger, fontSize: uiTokens.type.caption, lineHeight: 20 }}>
                      Account inventory unavailable: {accountLoadError}
                    </Text>
                  ) : null}
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.xs }}>
                    {([
                      { id: 'all', label: 'All' },
                      { id: 'active', label: 'Active' },
                      { id: 'suspended', label: 'Suspended' },
                      { id: 'deleted', label: 'Deleted' },
                    ] as const).map((filter) => (
                      <FilterChip key={filter.id} mode="light" label={`${filter.label} · ${accountCounts[filter.id]}`} selected={accountStatusFilter === filter.id} onPress={() => setAccountStatusFilter(filter.id)} />
                    ))}
                  </View>
                  <FormField mode="light" label="Find an account" value={accountSearch} onChangeText={setAccountSearch} autoCapitalize="none" autoCorrect={false} placeholder="Username or recovery email" />
                  {visibleProjectAccounts.length ? visibleProjectAccounts.map((account) => (
                    <View key={account.id} style={{ gap: uiTokens.space.sm, paddingVertical: uiTokens.space.md, borderBottomColor: palette.border, borderBottomWidth: 1 }}>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: uiTokens.space.md }}>
                        <KeyValue label="Username" value={account.username} />
                        <KeyValue label="Recovery email" value={account.recoveryEmail ?? 'Not set'} />
                        <KeyValue label="Created" value={new Date(account.createdAt).toLocaleString()} />
                        <KeyValue label="Last activity" value={account.lastSeenAt ? new Date(account.lastSeenAt).toLocaleString() : 'Never signed in'} />
                        <Badge mode="light" tone={statusTone(account.status)}>{account.status.toUpperCase()}</Badge>
                        {account.status !== 'deleted' ? (
                          <Badge mode="light" tone={account.mustChangePassword ? 'neutral' : 'accent'}>
                            {account.mustChangePassword ? 'CHANGE PASSWORD AT SIGN-IN' : 'PASSWORD SET'}
                          </Badge>
                        ) : null}
                      </View>
                      {account.status !== 'deleted' ? (
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.xs }}>
                          {account.status === 'active' ? (
                            <>
                              <ActionButton label="Assign temporary password" variant="secondary" disabled={busy || !accountProvisioningEnabled} onPress={() => void resetProjectAccountPassword(account)} />
                              <ActionButton label="Send reset link" variant="secondary" disabled={busy || !accountProvisioningEnabled || !account.recoveryEmail} onPress={() => void sendProjectPasswordResetLink(account)} />
                              <ActionButton label="Suspend account" variant="secondary" disabled={busy} onPress={() => void suspendProjectAccount(account)} />
                            </>
                          ) : (
                            <ActionButton label="Reactivate with temporary password" variant="secondary" disabled={busy || !accountProvisioningEnabled} onPress={() => void reactivateProjectAccount(account)} />
                          )}
                          <ActionButton label={account.recoveryEmail ? 'Change email' : 'Add email'} variant="secondary" disabled={busy || !accountProvisioningEnabled} onPress={() => {
                            setRecoveryEmailAccountId(account.id);
                            setRecoveryEmailDraft(account.recoveryEmail ?? '');
                          }} />
                          <ActionButton label="Delete account" variant="secondary" disabled={busy} onPress={() => void deleteProjectAccount(account)} />
                        </View>
                      ) : null}
                      {recoveryEmailAccountId === account.id ? (
                        <View style={{ gap: uiTokens.space.sm }}>
                          <FormField mode="light" label="Recovery email" value={recoveryEmailDraft} onChangeText={setRecoveryEmailDraft} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" placeholder="manager@example.com" maxLength={254} />
                          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.xs }}>
                            <ActionButton label="Save email" loading={busy} disabled={!recoveryEmailDraft.trim() || !accountProvisioningEnabled} onPress={() => void saveProjectRecoveryEmail(account)} />
                            <ActionButton label="Cancel" variant="secondary" disabled={busy} onPress={() => { setRecoveryEmailAccountId(null); setRecoveryEmailDraft(''); }} />
                          </View>
                        </View>
                      ) : null}
                    </View>
                  )) : (
                    <EmptyState
                      title={projectAccounts.length ? 'No accounts match these filters' : 'No project manager accounts yet'}
                      body={projectAccounts.length ? 'Change the status filter or search by a username or recovery email.' : 'Create the first project manager account above. The account will be limited to this approved partner project.'}
                    />
                  )}
                </Surface>
              </>
            ) : null}
          </View>
        ) : null}

        {tab === 'audit' ? (
          <Surface mode="light" style={{ padding: uiTokens.space.lg, gap: uiTokens.space.md }}>
            <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>{sectionTitle}</Text>
            <Text style={{ color: palette.muted, fontSize: uiTokens.type.body }}>The list excludes request content, provider credentials, authorization headers and raw virtual-key values.</Text>
            {snapshot.audit.length ? snapshot.audit.map((event) => (
              <View key={event.id} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.md, paddingVertical: uiTokens.space.md, borderBottomColor: palette.border, borderBottomWidth: 1 }}>
                <KeyValue label="Action" value={event.action} />
                <KeyValue label="Target" value={`${event.targetType}${event.targetId ? ` · ${event.targetId}` : ''}`} />
                <KeyValue label="Actor" value={event.actorEmail ?? 'System'} />
                <KeyValue label="Time" value={new Date(event.occurredAt).toLocaleString()} />
              </View>
            )) : <EmptyState title="No activity recorded yet" body="Project and access changes will appear here." />}
          </Surface>
        ) : null}

        <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>Snapshot time: {new Date(snapshot.generatedAt).toLocaleString()}</Text>
      </View>
    </ScrollView>
  );
}
