'use client';

import { useEffect, useMemo, useState } from 'react';
import { ActionButton, Badge, FilterChip, FormField, SegmentedTabs, Surface } from '@hashpass/ui/primitives';
import { uiPalette, uiTokens } from '@hashpass/ui/tokens';
import { Text, View } from 'react-native';
import type {
  ModelLimitDraft,
  ModelLimitEditorProps,
  ModelLimitScope,
  ModelLimitSnapshot,
} from './types/ModelLimitEditor.types';

const scopeTabs = [
  { id: 'global', label: 'Model defaults' },
  { id: 'project', label: 'Project override' },
] as const;

const emptyDraft = (): ModelLimitDraft => ({
  maxContextTokens: '',
  maxOutputTokens: '',
  requestsPerMinute: '',
  concurrentRequests: '',
  requestsPerDay: '',
  tokensPerDay: '',
  tokensPerMonth: '',
  inputUsdPerMillion: '',
  outputUsdPerMillion: '',
});

function formatLimit(value: number | null | undefined): string {
  return value === null || value === undefined ? 'No default' : new Intl.NumberFormat('en-US').format(value);
}

function draftFromSnapshot(snapshot: ModelLimitSnapshot, scope: ModelLimitScope): ModelLimitDraft {
  if (scope === 'global') {
    return {
      maxContextTokens: String(snapshot.profile.maxContextTokens),
      maxOutputTokens: String(snapshot.profile.maxOutputTokens),
      requestsPerMinute: snapshot.global?.requestsPerMinute == null ? '' : String(snapshot.global.requestsPerMinute),
      concurrentRequests: snapshot.global?.concurrentRequests == null ? '' : String(snapshot.global.concurrentRequests),
      requestsPerDay: snapshot.global?.requestsPerDay == null ? '' : String(snapshot.global.requestsPerDay),
      tokensPerDay: snapshot.global?.tokensPerDay == null ? '' : String(snapshot.global.tokensPerDay),
      tokensPerMonth: snapshot.global?.tokensPerMonth == null ? '' : String(snapshot.global.tokensPerMonth),
      inputUsdPerMillion: snapshot.global?.inputUsdPerMillion == null ? '' : String(snapshot.global.inputUsdPerMillion),
      outputUsdPerMillion: snapshot.global?.outputUsdPerMillion == null ? '' : String(snapshot.global.outputUsdPerMillion),
    };
  }
  const override = snapshot.projectOverride;
  return {
    maxContextTokens: override?.maxContextTokens == null ? '' : String(override.maxContextTokens),
    maxOutputTokens: override?.maxOutputTokens == null ? '' : String(override.maxOutputTokens),
    requestsPerMinute: override?.requestsPerMinute == null ? '' : String(override.requestsPerMinute),
    concurrentRequests: override?.concurrentRequests == null ? '' : String(override.concurrentRequests),
    requestsPerDay: override?.requestsPerDay == null ? '' : String(override.requestsPerDay),
    tokensPerDay: override?.tokensPerDay == null ? '' : String(override.tokensPerDay),
    tokensPerMonth: override?.tokensPerMonth == null ? '' : String(override.tokensPerMonth),
    inputUsdPerMillion: override?.inputUsdPerMillion == null ? '' : String(override.inputUsdPerMillion),
    outputUsdPerMillion: override?.outputUsdPerMillion == null ? '' : String(override.outputUsdPerMillion),
  };
}

function parseInteger(value: string, maximum: number): number | null | undefined {
  if (!value.trim()) return null;
  if (!/^\d+$/.test(value.trim())) return undefined;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed >= 1 && parsed <= maximum ? parsed : undefined;
}

function parsePrice(value: string): number | null | undefined {
  if (!value.trim()) return null;
  if (!/^\d+(?:\.\d{1,6})?$/.test(value.trim())) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed <= 999999.999999 ? parsed : undefined;
}

export function ModelLimitEditor({ profiles, projects, csrfToken }: ModelLimitEditorProps) {
  const palette = uiPalette('light');
  const activeProfiles = useMemo(() => profiles.filter((profile) => profile.status === 'active'), [profiles]);
  const activeProjects = useMemo(() => projects.filter((project) => project.status === 'active'), [projects]);
  const [scope, setScope] = useState<ModelLimitScope>('global');
  const [selectedProfileId, setSelectedProfileId] = useState(activeProfiles[0]?.id ?? '');
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [profileSearch, setProfileSearch] = useState('');
  const [projectSearch, setProjectSearch] = useState('');
  const [snapshot, setSnapshot] = useState<ModelLimitSnapshot | null>(null);
  const [draft, setDraft] = useState<ModelLimitDraft>(emptyDraft);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!selectedProfileId || (scope === 'project' && !selectedProjectId)) {
      setSnapshot(null);
      setDraft(emptyDraft());
      setLoading(false);
      return undefined;
    }
    const controller = new AbortController();
    const query = new URLSearchParams({ profileId: selectedProfileId });
    if (scope === 'project') query.set('projectId', selectedProjectId);
    setLoading(true);
    setLoadError(null);
    setFormError(null);
    void fetch(`/api/admin/model-limits?${query.toString()}`, { cache: 'no-store', signal: controller.signal })
      .then(async (response) => {
        const result = await response.json().catch(() => null) as (ModelLimitSnapshot & { error?: string }) | null;
        if (!response.ok || !result?.profile) throw new Error(result?.error ?? `Model limits could not be loaded (HTTP ${response.status}).`);
        setSnapshot(result);
        setDraft(draftFromSnapshot(result, scope));
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setSnapshot(null);
        setLoadError(error instanceof Error ? error.message : 'Model limits could not be loaded.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [scope, selectedProfileId, selectedProjectId, reloadKey]);

  const filteredProfiles = activeProfiles.filter((profile) =>
    `${profile.alias} ${profile.displayName} ${profile.providerModelId}`.toLowerCase().includes(profileSearch.trim().toLowerCase()),
  ).slice(0, 8);
  const filteredProjects = activeProjects.filter((project) =>
    `${project.displayName} ${project.slug}`.toLowerCase().includes(projectSearch.trim().toLowerCase()),
  ).slice(0, 8);

  function updateDraft<K extends keyof ModelLimitDraft>(field: K, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
    setFormError(null);
    setNotice(null);
  }

  function changeScope(nextScope: ModelLimitScope) {
    if (nextScope === scope) return;
    setNotice(null);
    setFormError(null);
    setLoadError(null);
    setSnapshot(null);
    setLoading(false);
    setScope(nextScope);
  }

  function selectProfile(profileId: string) {
    if (profileId === selectedProfileId) return;
    setNotice(null);
    setFormError(null);
    setLoadError(null);
    setSnapshot(null);
    setLoading(false);
    setSelectedProfileId(profileId);
  }

  function selectProject(projectId: string) {
    if (projectId === selectedProjectId) return;
    setNotice(null);
    setFormError(null);
    setLoadError(null);
    setSnapshot(null);
    setLoading(false);
    setSelectedProjectId(projectId);
  }

  async function saveLimits() {
    if (!snapshot || !selectedProfileId) return;
    const maxContextTokens = parseInteger(draft.maxContextTokens, 1_000_000);
    const maxOutputTokens = parseInteger(draft.maxOutputTokens, 1_000_000);
    const requestsPerMinute = parseInteger(draft.requestsPerMinute, 100_000);
    const concurrentRequests = parseInteger(draft.concurrentRequests, 10_000);
    const requestsPerDay = parseInteger(draft.requestsPerDay, 100_000_000);
    const tokensPerDay = parseInteger(draft.tokensPerDay, 100_000_000_000);
    const tokensPerMonth = parseInteger(draft.tokensPerMonth, 1_000_000_000_000);
    const inputUsdPerMillion = parsePrice(draft.inputUsdPerMillion);
    const outputUsdPerMillion = parsePrice(draft.outputUsdPerMillion);
    const parsed = [maxContextTokens, maxOutputTokens, requestsPerMinute, concurrentRequests, requestsPerDay, tokensPerDay, tokensPerMonth, inputUsdPerMillion, outputUsdPerMillion];
    if (parsed.some((value) => value === undefined)) {
      setFormError('Use whole numbers within the shown limits. Prices can have up to six decimal places.');
      return;
    }
    if (scope === 'global' && (maxContextTokens === null || maxOutputTokens === null)) {
      setFormError('Model defaults require both context and output limits.');
      return;
    }
    const effectiveContext = maxContextTokens ?? snapshot.profile.maxContextTokens;
    const effectiveOutput = maxOutputTokens ?? snapshot.profile.maxOutputTokens;
    if (effectiveOutput >= effectiveContext) {
      setFormError('The output limit must be lower than the effective context limit.');
      return;
    }

    setSaving(true);
    setFormError(null);
    setNotice(null);
    try {
      const response = await fetch('/api/admin/model-limits', {
        method: 'PUT',
        cache: 'no-store',
        headers: { 'content-type': 'application/json', 'x-hashpass-csrf': csrfToken },
        body: JSON.stringify({
          scope,
          profileId: selectedProfileId,
          ...(scope === 'project' ? { projectId: selectedProjectId } : {}),
          maxContextTokens,
          maxOutputTokens,
          requestsPerMinute,
          concurrentRequests,
          requestsPerDay,
          tokensPerDay,
          tokensPerMonth,
          inputUsdPerMillion,
          outputUsdPerMillion,
        }),
      });
      const result = await response.json().catch(() => null) as { error?: string; status?: string } | null;
      if (!response.ok) throw new Error(result?.error ?? `Limits could not be saved (HTTP ${response.status}).`);
      setNotice(scope === 'global'
        ? 'Model defaults saved. Projects without an override now inherit these limits.'
        : 'Project override saved. Blank fields continue to inherit the model defaults.');
      setReloadKey((value) => value + 1);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Model limits could not be saved.');
    } finally {
      setSaving(false);
    }
  }

  async function resetProjectOverride() {
    if (!snapshot || !selectedProjectId || !selectedProfileId) return;
    setSaving(true);
    setFormError(null);
    setNotice(null);
    try {
      const response = await fetch('/api/admin/model-limits', {
        method: 'PUT',
        cache: 'no-store',
        headers: { 'content-type': 'application/json', 'x-hashpass-csrf': csrfToken },
        body: JSON.stringify({
          scope: 'project', projectId: selectedProjectId, profileId: selectedProfileId,
          maxContextTokens: null, maxOutputTokens: null, requestsPerMinute: null,
          concurrentRequests: null, requestsPerDay: null, tokensPerDay: null,
          tokensPerMonth: null, inputUsdPerMillion: null, outputUsdPerMillion: null,
        }),
      });
      const result = await response.json().catch(() => null) as { error?: string } | null;
      if (!response.ok) throw new Error(result?.error ?? `Override could not be reset (HTTP ${response.status}).`);
      setNotice('Project override cleared. This project now inherits the model defaults.');
      setReloadKey((value) => value + 1);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Project override could not be reset.');
    } finally {
      setSaving(false);
    }
  }

  const selectedProfile = activeProfiles.find((profile) => profile.id === selectedProfileId);
  const selectedProject = activeProjects.find((project) => project.id === selectedProjectId);
  const hasProjectValues = Object.values(draft).some((value) => value.trim().length > 0);
  const inherited = (value: number | null | undefined) => `Inherit: ${formatLimit(value)}`;

  return (
    <Surface mode="light" style={{ padding: uiTokens.space.lg, gap: uiTokens.space.md }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: uiTokens.space.sm }}>
        <View style={{ flexGrow: 1, flexBasis: 250, gap: uiTokens.space.xs }}>
          <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>Model quota controls</Text>
          <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption, lineHeight: 18 }}>Set defaults by model, then override only the fields a project needs.</Text>
        </View>
        {snapshot ? <Badge mode="light" tone={scope === 'project' && snapshot.projectOverride ? 'accent' : 'neutral'}>
          {scope === 'global' ? snapshot.global ? 'DEFAULTS SET' : 'DEFAULTS NOT SET' : snapshot.projectOverride ? 'PROJECT OVERRIDE' : 'INHERITING DEFAULTS'}
        </Badge> : null}
      </View>

      <SegmentedTabs<ModelLimitScope>
        mode="light"
        tabs={scopeTabs}
        value={scope}
        onChange={changeScope}
        fullWidth
        compact
        accessibilityLabel="Model quota scope"
      />

      <View style={{ gap: uiTokens.space.xs }}>
        <FormField mode="light" label="Find a model" value={profileSearch} onChangeText={setProfileSearch} placeholder="Alias or provider model" maxLength={120} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.xs }}>
          {filteredProfiles.map((profile) => (
            <FilterChip key={profile.id} mode="light" label={profile.alias} selected={selectedProfileId === profile.id} onPress={() => selectProfile(profile.id)} />
          ))}
        </View>
        {activeProfiles.length > filteredProfiles.length ? <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>Showing {filteredProfiles.length} matches. Narrow the search to find another model.</Text> : null}
      </View>

      {scope === 'project' ? (
        <View style={{ gap: uiTokens.space.xs }}>
          <FormField mode="light" label="Find a project" value={projectSearch} onChangeText={setProjectSearch} placeholder="Project name or slug" maxLength={120} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.xs }}>
            {filteredProjects.map((project) => (
              <FilterChip key={project.id} mode="light" label={project.displayName} selected={selectedProjectId === project.id} onPress={() => selectProject(project.id)} />
            ))}
          </View>
          {!activeProjects.length ? <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>Register an active project before setting an override.</Text> : null}
        </View>
      ) : null}

      {scope === 'project' && (!selectedProject || !selectedProfile) ? (
        <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>Choose an active project and model to edit its limits.</Text>
      ) : null}
      {scope === 'global' && !selectedProfile ? (
        <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>Create an active model profile before setting model defaults.</Text>
      ) : null}
      {loading ? <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>Loading current model limits…</Text> : null}
      {loadError ? <Text accessibilityRole="alert" style={{ color: palette.danger, fontSize: uiTokens.type.caption }}>{loadError}</Text> : null}

      {snapshot && selectedProfile && (scope === 'global' || selectedProject) ? (
        <View style={{ gap: uiTokens.space.md }}>
          <Text style={{ color: palette.text, fontSize: uiTokens.type.label, fontWeight: '600' }}>
            {scope === 'global' ? `${snapshot.profile.displayName} · ${snapshot.profile.alias} · defaults for every project` : `${selectedProject?.displayName} · ${snapshot.profile.alias}`}
          </Text>
          <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption, lineHeight: 18 }}>
            {scope === 'global'
              ? 'Each project uses these per-model defaults unless it has a project override. Blank quota fields mean no cap for that dimension.'
              : 'These limits cover the project’s API keys for this model. Blank fields inherit the model default; project manager accounts use the same project policy.'}
          </Text>

          <View style={{ gap: uiTokens.space.sm }}>
            <Text style={{ color: palette.text, fontSize: uiTokens.type.label, fontWeight: '600' }}>Token window</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.sm }}>
              <View style={{ minWidth: 190, flexGrow: 1 }}>
                <FormField mode="light" label="Context tokens" value={draft.maxContextTokens} onChangeText={(value) => updateDraft('maxContextTokens', value)} keyboardType="number-pad" placeholder={scope === 'project' ? inherited(snapshot.profile.maxContextTokens) : 'Required for this model'} maxLength={7} />
              </View>
              <View style={{ minWidth: 190, flexGrow: 1 }}>
                <FormField mode="light" label="Output tokens" value={draft.maxOutputTokens} onChangeText={(value) => updateDraft('maxOutputTokens', value)} keyboardType="number-pad" placeholder={scope === 'project' ? inherited(snapshot.profile.maxOutputTokens) : 'Required for this model'} maxLength={7} />
              </View>
            </View>
          </View>

          <View style={{ gap: uiTokens.space.sm }}>
            <Text style={{ color: palette.text, fontSize: uiTokens.type.label, fontWeight: '600' }}>Usage caps</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.sm }}>
              <View style={{ minWidth: 160, flexGrow: 1 }}><FormField mode="light" label="Requests / minute" value={draft.requestsPerMinute} onChangeText={(value) => updateDraft('requestsPerMinute', value)} keyboardType="number-pad" placeholder={scope === 'project' ? inherited(snapshot.global?.requestsPerMinute) : 'No cap'} maxLength={6} /></View>
              <View style={{ minWidth: 160, flexGrow: 1 }}><FormField mode="light" label="Concurrent requests" value={draft.concurrentRequests} onChangeText={(value) => updateDraft('concurrentRequests', value)} keyboardType="number-pad" placeholder={scope === 'project' ? inherited(snapshot.global?.concurrentRequests) : 'No cap'} maxLength={5} /></View>
              <View style={{ minWidth: 160, flexGrow: 1 }}><FormField mode="light" label="Requests / day" value={draft.requestsPerDay} onChangeText={(value) => updateDraft('requestsPerDay', value)} keyboardType="number-pad" placeholder={scope === 'project' ? inherited(snapshot.global?.requestsPerDay) : 'No cap'} maxLength={9} /></View>
              <View style={{ minWidth: 160, flexGrow: 1 }}><FormField mode="light" label="Tokens / day" value={draft.tokensPerDay} onChangeText={(value) => updateDraft('tokensPerDay', value)} keyboardType="number-pad" placeholder={scope === 'project' ? inherited(snapshot.global?.tokensPerDay) : 'No cap'} maxLength={12} /></View>
              <View style={{ minWidth: 160, flexGrow: 1 }}><FormField mode="light" label="Tokens / month" value={draft.tokensPerMonth} onChangeText={(value) => updateDraft('tokensPerMonth', value)} keyboardType="number-pad" placeholder={scope === 'project' ? inherited(snapshot.global?.tokensPerMonth) : 'No cap'} maxLength={13} /></View>
            </View>
          </View>

          <View style={{ gap: uiTokens.space.sm }}>
            <Text style={{ color: palette.text, fontSize: uiTokens.type.label, fontWeight: '600' }}>Reference pricing</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.sm }}>
              <View style={{ minWidth: 190, flexGrow: 1 }}><FormField mode="light" label="Input USD / 1M tokens" value={draft.inputUsdPerMillion} onChangeText={(value) => updateDraft('inputUsdPerMillion', value)} keyboardType="decimal-pad" placeholder={scope === 'project' ? inherited(snapshot.global?.inputUsdPerMillion) : 'Not provided'} maxLength={13} /></View>
              <View style={{ minWidth: 190, flexGrow: 1 }}><FormField mode="light" label="Output USD / 1M tokens" value={draft.outputUsdPerMillion} onChangeText={(value) => updateDraft('outputUsdPerMillion', value)} keyboardType="decimal-pad" placeholder={scope === 'project' ? inherited(snapshot.global?.outputUsdPerMillion) : 'Not provided'} maxLength={13} /></View>
            </View>
            <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>Pricing is an upstream reference for usage estimates, not a HASHPASS charge.</Text>
          </View>

          {formError ? <Text accessibilityRole="alert" style={{ color: palette.danger, fontSize: uiTokens.type.caption }}>{formError}</Text> : null}
          {notice ? <Text style={{ color: palette.success, fontSize: uiTokens.type.caption }}>{notice}</Text> : null}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: uiTokens.space.xs }}>
            <ActionButton
              label={scope === 'global' ? 'Save model defaults' : 'Save project override'}
              loading={saving}
              disabled={loading || saving || (scope === 'project' && !hasProjectValues)}
              onPress={() => void saveLimits()}
            />
            {scope === 'project' && snapshot.projectOverride ? (
              <ActionButton label="Reset to model defaults" variant="secondary" loading={saving} disabled={loading} onPress={() => void resetProjectOverride()} />
            ) : null}
          </View>
        </View>
      ) : null}
    </Surface>
  );
}
