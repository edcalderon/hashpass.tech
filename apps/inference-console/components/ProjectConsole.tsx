'use client';

import { useEffect, useState } from 'react';
import { ActionButton, Badge, FilterChip, FormField, Surface } from '@hashpass/ui/primitives';
import { uiPalette, uiTokens } from '@hashpass/ui/tokens';
import { ScrollView, Text, View } from 'react-native';
import type {
  ProjectConsoleKey,
  ProjectConsoleModelDetailProps,
  ProjectConsoleModel,
  ProjectConsoleProps,
  ProjectConsoleSnapshot,
  ProjectKeyCreated,
} from './types/ProjectConsole.types';

function EmptyState({ text }: { text: string }) {
  const palette = uiPalette('light');
  return <Text style={{ color: palette.muted, fontSize: uiTokens.type.body, lineHeight: 24 }}>{text}</Text>;
}

function ModelDetail({ label, value }: ProjectConsoleModelDetailProps) {
  const palette = uiPalette('light');
  return (
    <View style={{ flexGrow: 1, flexBasis: 132, minWidth: 132, gap: uiTokens.space.xs }}>
      <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>{label}</Text>
      <Text style={{ color: palette.text, fontSize: uiTokens.type.label, fontWeight: '700' }}>{value}</Text>
    </View>
  );
}

function formatCount(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

function formatUsd(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
  }).format(value);
}

export function ProjectConsole({ csrfToken, project, username, mustChangePassword, continueTo }: ProjectConsoleProps) {
  const palette = uiPalette('light');
  const [snapshot, setSnapshot] = useState<ProjectConsoleSnapshot>({ keys: [], models: [] });
  const [selectedProfileIds, setSelectedProfileIds] = useState<string[]>([]);
  const [focusedProfileId, setFocusedProfileId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [requestsPerMinute, setRequestsPerMinute] = useState('60');
  const [tokensPerMinute, setTokensPerMinute] = useState('100000');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [oneTimeKey, setOneTimeKey] = useState<ProjectKeyCreated | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);

  async function refresh() {
    setLoading(true);
    setMessage(null);
    try {
      const response = await fetch('/api/project/keys', { cache: 'no-store' });
      const result = await response.json() as ProjectConsoleSnapshot & { error?: string };
      if (!response.ok) throw new Error(result.error ?? 'Project key inventory could not be loaded');
      setSnapshot({ keys: result.keys ?? [], models: result.models ?? [] });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Project key inventory could not be loaded');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { if (!mustChangePassword) void refresh(); }, [mustChangePassword]);

  function safeContinueTo(): string | null {
    if (!continueTo) return null;
    try {
      const target = new URL(continueTo, window.location.origin);
      if (target.origin !== window.location.origin || target.pathname !== '/api/oauth/authorize') return null;
      return `${target.pathname}${target.search}`;
    } catch {
      return null;
    }
  }

  async function changePassword() {
    if (newPassword !== confirmPassword) {
      setMessage('New passwords do not match');
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch('/api/project/account/password', {
        method: 'POST',
        cache: 'no-store',
        headers: { 'content-type': 'application/json', 'x-hashpass-csrf': csrfToken },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? 'Password could not be changed');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      window.location.assign(safeContinueTo() ?? '/');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Password could not be changed');
    } finally {
      setBusy(false);
    }
  }

  async function createKey() {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch('/api/project/keys', {
        method: 'POST',
        cache: 'no-store',
        headers: { 'content-type': 'application/json', 'x-hashpass-csrf': csrfToken },
        body: JSON.stringify({
          name,
          profileIds: selectedProfileIds,
          requestsPerMinute: Number(requestsPerMinute),
          tokensPerMinute: Number(tokensPerMinute),
        }),
      });
      const result = await response.json() as ProjectKeyCreated & { error?: string };
      if (!response.ok) throw new Error(result.error ?? 'Project key could not be created');
      setOneTimeKey(result);
      setName('');
      await refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Project key could not be created');
    } finally {
      setBusy(false);
    }
  }

  async function revokeKey(key: ProjectConsoleKey) {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch('/api/project/keys', {
        method: 'DELETE',
        cache: 'no-store',
        headers: { 'content-type': 'application/json', 'x-hashpass-csrf': csrfToken },
        body: JSON.stringify({ id: key.id }),
      });
      const result = await response.json().catch(() => ({})) as { error?: string; status?: string; cleanup?: string };
      if (!response.ok && result.status !== 'disabled') throw new Error(result.error ?? 'Project key could not be revoked');
      await refresh();
      if (!response.ok) setMessage(result.error ?? 'Project key is disabled; retry revocation to finish cleanup.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Project key could not be revoked');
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

  const availableModels: ProjectConsoleModel[] = snapshot.models.filter((model) => model.projectId === project.id);
  const focusedModel = availableModels.find((model) => model.profileId === focusedProfileId)
    ?? availableModels.find((model) => selectedProfileIds.includes(model.profileId));

  function toggleModelSelection(model: ProjectConsoleModel) {
    const selected = selectedProfileIds.includes(model.profileId);
    const next = selected
      ? selectedProfileIds.filter((profileId) => profileId !== model.profileId)
      : [...selectedProfileIds, model.profileId];
    setSelectedProfileIds(next);
    setFocusedProfileId(selected ? next[next.length - 1] ?? null : model.profileId);
  }

  return (
    <ScrollView contentContainerStyle={{ minHeight: '100%', padding: uiTokens.space.lg, gap: uiTokens.space.md, backgroundColor: palette.canvas }}>
      <View style={{ width: '100%', maxWidth: 960, alignSelf: 'center', gap: uiTokens.space.md }}>
        <Surface mode="light" style={{ padding: uiTokens.space.lg, gap: uiTokens.space.md }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: uiTokens.space.md }}>
            <View style={{ gap: uiTokens.space.xs }}>
              <Text style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '800' }}>Inference project</Text>
              <Text style={{ color: palette.muted, fontSize: uiTokens.type.body }}>{project.name} · {project.slug}</Text>
              <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>Signed in as {username}</Text>
            </View>
            <ActionButton label="Sign out" variant="secondary" loading={busy} onPress={() => void signOut()} />
          </View>
          <Badge mode="light" tone="accent">PROJECT MANAGER</Badge>
          <Text style={{ color: palette.muted, fontSize: uiTokens.type.body, lineHeight: 24 }}>
            This account can manage inference keys and approved model access for this project only.
          </Text>
        </Surface>

        <Surface mode="light" style={{ padding: uiTokens.space.lg, gap: uiTokens.space.md }}>
          <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>{mustChangePassword ? 'Change your initial password' : 'Change password'}</Text>
          {mustChangePassword ? <Text style={{ color: palette.muted, fontSize: uiTokens.type.body, lineHeight: 24 }}>Change the temporary password before managing API keys or authorizing MCP clients.</Text> : null}
          <FormField mode="light" label="Current password" value={currentPassword} onChangeText={setCurrentPassword} secureTextEntry autoCapitalize="none" autoCorrect={false} maxLength={256} />
          <FormField mode="light" label="New password" value={newPassword} onChangeText={setNewPassword} secureTextEntry autoCapitalize="none" autoCorrect={false} placeholder="At least 12 characters" maxLength={256} />
          <FormField mode="light" label="Confirm new password" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry autoCapitalize="none" autoCorrect={false} maxLength={256} />
          <ActionButton label="Change password" loading={busy} disabled={!currentPassword || newPassword.length < 12 || !confirmPassword} onPress={() => void changePassword()} />
        </Surface>

        {!mustChangePassword ? <>
        <Surface mode="light" style={{ padding: uiTokens.space.lg, gap: uiTokens.space.md }}>
          <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>Create a project API key</Text>
          <FormField mode="light" label="Key name" value={name} onChangeText={setName} autoCapitalize="none" placeholder="a-quant-service" maxLength={100} />
          <Text style={{ color: palette.text, fontSize: uiTokens.type.label, fontWeight: '600' }}>Granted model aliases</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.xs }}>
            {availableModels.map((model) => {
              const selected = selectedProfileIds.includes(model.profileId);
              return <FilterChip key={model.profileId} mode="light" label={`${model.alias} · ${model.provider}`} selected={selected} onPress={() => toggleModelSelection(model)} />;
            })}
          </View>
          {availableModels.length === 0 ? <EmptyState text={loading ? 'Loading model grants…' : 'No model aliases have been granted to this project yet. Ask a HASHPASS administrator to grant one first.'} /> : null}
          {focusedModel ? (
            <View style={{ borderTopColor: palette.border, borderTopWidth: 1, paddingTop: uiTokens.space.md, gap: uiTokens.space.md }}>
              <View style={{ gap: uiTokens.space.xs }}>
                <Text style={{ color: palette.text, fontSize: uiTokens.type.label, fontWeight: '700' }}>Model details</Text>
                <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>{focusedModel.displayName || focusedModel.alias} · {focusedModel.provider}</Text>
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.md }}>
                <ModelDetail label="Pinned provider model" value={focusedModel.providerModelId} />
                <ModelDetail label="Context window" value={`${formatCount(focusedModel.maxContextTokens)} tokens`} />
                <ModelDetail label="Max output" value={`${formatCount(focusedModel.maxOutputTokens)} tokens`} />
                <ModelDetail label="Request rate" value={focusedModel.limits ? `${formatCount(focusedModel.limits.requestsPerMinute)} / minute` : 'Not configured'} />
                <ModelDetail label="Concurrent requests" value={focusedModel.limits ? formatCount(focusedModel.limits.concurrentRequests) : 'Not configured'} />
                <ModelDetail label="Daily requests" value={focusedModel.limits ? formatCount(focusedModel.limits.requestsPerDay) : 'Not configured'} />
                <ModelDetail label="Daily token limit" value={focusedModel.limits ? formatCount(focusedModel.limits.tokensPerDay) : 'Not configured'} />
                <ModelDetail label="Monthly token limit" value={focusedModel.limits ? formatCount(focusedModel.limits.tokensPerMonth) : 'Not configured'} />
                <ModelDetail label="Input rate / 1M tokens" value={focusedModel.pricing ? formatUsd(focusedModel.pricing.inputUsdPerMillion) : 'Not provided'} />
                <ModelDetail label="Output rate / 1M tokens" value={focusedModel.pricing ? formatUsd(focusedModel.pricing.outputUsdPerMillion) : 'Not provided'} />
              </View>
              <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>Limits apply to this model alias. Any pricing shown is an upstream provider reference, not a HASHPASS charge.</Text>
            </View>
          ) : availableModels.length > 0 ? <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>Select a model alias to view its limits and reference pricing.</Text> : null}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.md }}>
            <View style={{ minWidth: 220, flexGrow: 1 }}><FormField mode="light" label="Requests per minute" value={requestsPerMinute} onChangeText={setRequestsPerMinute} keyboardType="number-pad" maxLength={6} /></View>
            <View style={{ minWidth: 220, flexGrow: 1 }}><FormField mode="light" label="Tokens per minute" value={tokensPerMinute} onChangeText={setTokensPerMinute} keyboardType="number-pad" maxLength={9} /></View>
          </View>
          <ActionButton label="Create API key" loading={busy} disabled={!name.trim() || selectedProfileIds.length === 0 || !Number(requestsPerMinute) || !Number(tokensPerMinute)} onPress={() => void createKey()} />
        </Surface>

        {oneTimeKey ? (
          <Surface mode="light" style={{ padding: uiTokens.space.lg, gap: uiTokens.space.md }}>
            <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>Save this key now</Text>
            <Text style={{ color: palette.muted, fontSize: uiTokens.type.body, lineHeight: 24 }}>HASHPASS shows the raw key once. Copy it directly into your project secret manager and clear it from this page.</Text>
            <Text selectable accessibilityLabel="One-time project API bearer key" style={{ color: palette.text, backgroundColor: palette.raised, borderColor: palette.border, borderWidth: 1, borderRadius: uiTokens.radius.input, padding: uiTokens.space.md, fontSize: uiTokens.type.label, fontFamily: 'monospace' }}>{oneTimeKey.apiKey}</Text>
            <ActionButton label="Clear one-time key" variant="secondary" onPress={() => setOneTimeKey(null)} />
          </Surface>
        ) : null}

        <Surface mode="light" style={{ padding: uiTokens.space.lg, gap: uiTokens.space.md }}>
          <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>Project API keys</Text>
          {loading ? <EmptyState text="Loading project keys…" /> : null}
          {!loading && snapshot.keys.length === 0 ? <EmptyState text="No project API keys have been created." /> : null}
          {snapshot.keys.map((key) => (
            <View key={key.id} style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: uiTokens.space.md, paddingVertical: uiTokens.space.md, borderBottomColor: palette.border, borderBottomWidth: 1 }}>
              <View style={{ flexGrow: 1, minWidth: 220, gap: uiTokens.space.xs }}>
                <Text style={{ color: palette.text, fontSize: uiTokens.type.label, fontWeight: '700' }}>{key.name}</Text>
                <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>Models: {key.models.join(', ')}</Text>
              </View>
              <Badge mode="light" tone={key.status === 'active' ? 'accent' : 'neutral'}>{key.status.toUpperCase()}</Badge>
              {key.status === 'active' || key.status === 'disabled' ? <ActionButton label={key.status === 'disabled' ? 'Retry revocation' : 'Revoke key'} variant="secondary" disabled={busy} onPress={() => void revokeKey(key)} /> : null}
            </View>
          ))}
        </Surface>

        <Surface mode="light" style={{ padding: uiTokens.space.lg, gap: uiTokens.space.md }}>
          <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>MCP connection</Text>
          <Text style={{ color: palette.muted, fontSize: uiTokens.type.body, lineHeight: 24 }}>Connect an MCP client to the HASHPASS inference endpoint. The client uses OAuth authorization code with PKCE; you’ll sign in here and choose the requested project scopes.</Text>
          <Text selectable style={{ color: palette.text, backgroundColor: palette.raised, borderRadius: uiTokens.radius.input, padding: uiTokens.space.md, fontFamily: 'monospace' }}>https://hash.technology/api/mcp</Text>
          <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>MCP scopes: inference:models:read, inference:keys:read, inference:keys:manage</Text>
        </Surface>
        </> : null}

        {message ? <Text accessibilityRole="alert" style={{ color: palette.danger, fontSize: uiTokens.type.label }}>{message}</Text> : null}
      </View>
    </ScrollView>
  );
}
