import { inferenceDb } from './database';
import { getBifrostAdminSnapshot } from './bifrost-admin';
import type {
  AdminConsoleSnapshot,
  AuditEvent,
  InternalGrant,
  InternalProject,
  InternalVirtualKey,
  ModelProfile,
  ProviderConnection,
} from '@/components/types/AdminConsole.types';

export async function loadAdminConsoleSnapshot(): Promise<AdminConsoleSnapshot> {
  const pool = inferenceDb();
  const [projectsResult, connectionsResult, profilesResult, grantsResult, internalKeysResult, auditResult, bifrost] = await Promise.all([
    pool.query<{
      project_id: string;
      slug: string;
      display_name: string;
      app_key: string;
      project_kind: 'first_party' | 'partner';
      partner_approval_reference: string | null;
      description: string;
      status: string;
      created_at: Date;
    }>(
      `SELECT project_id, slug, display_name, app_key, project_kind, partner_approval_reference, description, status, created_at
       FROM inference_relay.projects ORDER BY created_at DESC LIMIT 100`,
    ),
    pool.query<{
      connection_id: string;
      connection_name: string;
      provider_code: string;
      bifrost_provider_key_id: string;
      credential_class: string;
      terms_review_status: string;
      terms_review_reference: string;
      status: string;
      created_at: Date;
    }>(
      `SELECT connection_id, connection_name, provider_code, bifrost_provider_key_id,
              credential_class, terms_review_status, terms_review_reference, status, created_at
       FROM inference_relay.provider_connections ORDER BY created_at DESC LIMIT 100`,
    ),
    pool.query<{
      profile_id: string;
      public_alias: string;
      display_name: string;
      provider_model_id: string;
      capabilities: string[];
      status: string;
      connection_name: string;
      provider_code: string;
    }>(
      `SELECT m.profile_id, m.public_alias, m.display_name, m.provider_model_id,
              m.capabilities, m.status, c.connection_name, c.provider_code
       FROM inference_relay.model_profiles m
       JOIN inference_relay.provider_connections c ON c.connection_id = m.connection_id
       ORDER BY m.created_at DESC LIMIT 100`,
    ),
    pool.query<{
      project_id: string;
      project_slug: string;
      profile_id: string;
      public_alias: string;
      status: string;
      granted_at: Date;
    }>(
      `SELECT g.project_id, p.slug AS project_slug, g.profile_id, m.public_alias, g.status, g.granted_at
       FROM inference_relay.project_model_grants g
       JOIN inference_relay.projects p ON p.project_id = g.project_id
       JOIN inference_relay.model_profiles m ON m.profile_id = g.profile_id
       ORDER BY g.granted_at DESC LIMIT 200`,
    ),
    pool.query<{
      binding_id: string;
      project_id: string;
      project_slug: string;
      display_name: string;
      bifrost_virtual_key_id: string;
      allowed_model_aliases: string[];
      status: string;
      created_at: Date;
    }>(
      `SELECT k.binding_id, k.project_id, p.slug AS project_slug, k.display_name,
              k.bifrost_virtual_key_id, k.allowed_model_aliases, k.status, k.created_at
       FROM inference_relay.internal_virtual_keys k
       JOIN inference_relay.projects p ON p.project_id = k.project_id
       ORDER BY k.created_at DESC LIMIT 100`,
    ),
    pool.query<{
      event_id: string;
      actor_email: string | null;
      action: string;
      target_type: string;
      target_id: string;
      occurred_at: Date;
    }>(
      `SELECT a.event_id, u.email AS actor_email, a.action, a.target_type, a.target_id, a.occurred_at
       FROM inference_relay.audit_events a
       LEFT JOIN inference_relay.users u ON u.user_id = a.actor_user_id
       ORDER BY a.occurred_at DESC, a.event_id DESC LIMIT 50`,
    ),
    getBifrostAdminSnapshot().catch(() => null),
  ]);

  const projects: InternalProject[] = projectsResult.rows.map((row) => ({
    id: row.project_id,
    slug: row.slug,
    displayName: row.display_name,
    appKey: row.app_key,
    projectKind: row.project_kind,
    partnerApprovalReference: row.partner_approval_reference,
    description: row.description,
    status: row.status,
    createdAt: row.created_at.toISOString(),
  }));
  const connections: ProviderConnection[] = connectionsResult.rows.map((row) => ({
    id: row.connection_id,
    name: row.connection_name,
    providerCode: row.provider_code,
    bifrostProviderKeyId: row.bifrost_provider_key_id,
    credentialClass: row.credential_class,
    termsReviewStatus: row.terms_review_status,
    termsReviewReference: row.terms_review_reference,
    status: row.status,
    createdAt: row.created_at.toISOString(),
  }));
  const profiles: ModelProfile[] = profilesResult.rows.map((row) => ({
    id: row.profile_id,
    alias: row.public_alias,
    displayName: row.display_name,
    providerName: row.provider_code,
    providerModelId: row.provider_model_id,
    capabilities: row.capabilities,
    status: row.status,
    connectionName: row.connection_name,
  }));
  const audit: AuditEvent[] = auditResult.rows.map((row) => ({
    id: row.event_id,
    actorEmail: row.actor_email,
    action: row.action,
    targetType: row.target_type,
    targetId: row.target_id,
    occurredAt: row.occurred_at.toISOString(),
  }));
  const grants: InternalGrant[] = grantsResult.rows.map((row) => ({
    projectId: row.project_id,
    projectSlug: row.project_slug,
    profileId: row.profile_id,
    alias: row.public_alias,
    status: row.status,
    grantedAt: row.granted_at.toISOString(),
  }));
  const internalKeys: InternalVirtualKey[] = internalKeysResult.rows.map((row) => ({
    id: row.binding_id,
    projectId: row.project_id,
    projectSlug: row.project_slug,
    name: row.display_name,
    bifrostKeyId: row.bifrost_virtual_key_id,
    allowedModelAliases: row.allowed_model_aliases,
    status: row.status,
    createdAt: row.created_at.toISOString(),
  }));

  const gateway = bifrost ? {
    status: bifrost.status.status === 'available' && bifrost.status.data?.healthy ? 'ok' as const : 'unavailable' as const,
    version: bifrost.version.data?.version ?? null,
    providersAvailable: bifrost.providers.status === 'available',
    modelsAvailable: bifrost.status.status === 'available'
      && bifrost.status.data?.healthy === true
      && bifrost.providers.status === 'available'
      && bifrost.models.status === 'available',
    virtualKeysAvailable: bifrost.virtualKeys.status === 'available',
    virtualKeyCount: bifrost.virtualKeys.data?.totalCount ?? 0,
    virtualKeysTruncated: bifrost.virtualKeys.data?.truncated ?? false,
    usageAvailable: bifrost.usage.status === 'available',
    providers: (bifrost.providers.data ?? []).map((provider) => ({
      id: provider.id,
      name: provider.name,
      enabled: provider.enabled,
    })),
    models: (bifrost.models.data ?? []).map((model) => ({
      id: model.id,
      provider: model.provider,
      displayName: model.displayName,
    })),
    virtualKeys: (bifrost.virtualKeys.data?.keys ?? []).map((key) => ({
      id: key.id,
      name: key.name,
      active: key.active,
      allowedProviders: key.providers.map((provider) => provider.provider),
      allowedModels: key.providers.flatMap((provider) => provider.allowedModels ?? []),
      createdAt: key.createdAt,
      expiresAt: key.expiresAt,
    })),
    usage: bifrost.usage.data ? {
      period: bifrost.usage.data.period,
      models: bifrost.usage.data.rankings.map((row) => ({
        model: row.model,
        requests: row.requestCount ?? 0,
        totalTokens: row.totalTokens ?? 0,
      })),
    } : null,
  } : {
    status: 'unavailable' as const,
    version: null,
    providersAvailable: false,
    modelsAvailable: false,
    virtualKeysAvailable: false,
    virtualKeyCount: 0,
    virtualKeysTruncated: false,
    usageAvailable: false,
    providers: [],
    models: [],
    virtualKeys: [],
    usage: null,
  };

  return {
    gateway,
    projects,
    connections,
    profiles,
    grants,
    internalKeys,
    audit,
    generatedAt: new Date().toISOString(),
  };
}
