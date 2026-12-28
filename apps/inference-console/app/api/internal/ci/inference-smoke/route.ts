import { NextResponse } from 'next/server';
import type { PoolClient } from 'pg';
import { inferenceApiKeyFingerprint, parseInferenceBearer, providerQualifiedModel } from '@/lib/server/inference-api-utils';
import { consoleOrigin, sessionEncryptionKey } from '@/lib/server/config';
import { inferenceDb } from '@/lib/server/database';
import {
  createBifrostVirtualKey,
  deleteBifrostVirtualKey,
  getBifrostAdminSnapshot,
  listBifrostProviderKeys,
} from '@/lib/server/bifrost-admin';
import { verifyInferenceSmokeOidcToken } from '@/lib/server/github-oidc';
import type { VerifiedInferenceSmokeIdentity } from '@/lib/server/types/GithubOidc.types';
import type {
  InferenceSmokeCompletion,
  InferenceSmokeErrorCode,
  InferenceSmokeScope,
  InferenceSmokeTemporaryKey,
} from '@/lib/server/types/InferenceSmoke.types';
import type { BifrostVirtualKeyProviderConfigInput } from '@/lib/server/types/BifrostAdmin.types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const TERMS_REVIEW_REFERENCE =
  'https://github.com/hashpass-tech/hashpass.tech/issues/667#issuecomment-8075002365';
const MAX_REQUEST_BYTES = 1024;
const MAX_RESPONSE_BYTES = 64 * 1024;
const SMOKE_PROJECT_SLUG = 'inference-openai-smoke';
const SMOKE_PROJECT_APP_KEY = 'inference-openai-smoke';
const SMOKE_PROJECT_NAME = 'OpenAI inference smoke test';
const SMOKE_PROFILE_ALIAS = 'openai-smoke';
const SMOKE_PROFILE_NAME = 'OpenAI smoke test model';
const AUTOMATION_ACTOR = 'github-actions:hashpass-tech/hashpass.tech:.github/workflows/deploy-inference-console.yml:inference-production';

class SmokeError extends Error {
  constructor(readonly code: InferenceSmokeErrorCode, readonly status: number) {
    super(code);
    this.name = 'SmokeError';
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function safeIdentifier(value: unknown, maximum: number): value is string {
  return typeof value === 'string' && value.length > 0 && value.length <= maximum && /^[A-Za-z0-9._:-]+$/.test(value);
}

function optionalTokenCount(value: unknown): number | null {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : null;
}

function automationMetadata(identity: VerifiedInferenceSmokeIdentity) {
  return {
    automation_actor: 'github_actions_oidc',
    repository: 'hashpass-tech/hashpass.tech',
    workflow_ref: identity.workflowRef,
    ref: identity.ref,
    run_id: identity.runId,
    run_attempt: identity.runAttempt,
  };
}

async function readBoundedJson(response: Response): Promise<unknown> {
  const contentLength = Number(response.headers.get('content-length'));
  if (Number.isFinite(contentLength) && contentLength > MAX_RESPONSE_BYTES) {
    await response.body?.cancel().catch(() => undefined);
    throw new SmokeError('completion_route_failed', 502);
  }
  if (!response.body) throw new SmokeError('completion_route_failed', 502);
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_RESPONSE_BYTES) {
        await reader.cancel();
        throw new SmokeError('completion_route_failed', 502);
      }
      chunks.push(value);
    }
  } catch (error) {
    if (error instanceof SmokeError) throw error;
    throw new SmokeError('completion_route_failed', 502);
  } finally {
    reader.releaseLock();
  }
  try {
    return JSON.parse(Buffer.concat(chunks.map((chunk) => Buffer.from(chunk))).toString('utf8')) as unknown;
  } catch {
    throw new SmokeError('completion_route_failed', 502);
  }
}

async function recordAudit(
  client: { query: (sql: string, values?: unknown[]) => Promise<{ rowCount: number | null }> },
  action: string,
  targetType: string,
  targetId: string,
  safeMetadata: Record<string, unknown>,
): Promise<void> {
  const audit = await client.query(
    `INSERT INTO inference_relay.audit_events
       (actor_user_id, actor_workflow, action, target_type, target_id, safe_metadata)
     VALUES (NULL, $1, $2, $3, $4, $5::jsonb)`,
    [AUTOMATION_ACTOR, action, targetType, targetId, JSON.stringify(safeMetadata)],
  );
  if (audit.rowCount !== 1) throw new Error('Inference smoke audit record was not saved');
}

async function resolveProviderInventory(): Promise<{ providerCode: string; providerKeyId: string; providerModelId: string }> {
  const providerCode = 'openai';
  const providerKeyName = process.env.INFERENCE_SMOKE_PROVIDER_KEY_NAME?.trim() || 'inference';
  const providerModelId = process.env.INFERENCE_SMOKE_MODEL_ID?.trim() || 'gpt-6-luna';
  if (!/^[a-z0-9][a-z0-9_-]{1,63}$/.test(providerCode) || providerKeyName.length > 120 || !providerKeyName || providerModelId.length > 256 || !providerModelId) {
    throw new SmokeError('internal_error', 503);
  }

  const gateway = await getBifrostAdminSnapshot().catch(() => null);
  if (
    !gateway ||
    gateway.status.status !== 'available' ||
    gateway.status.data?.healthy !== true ||
    gateway.providers.status !== 'available' ||
    gateway.models.status !== 'available'
  ) {
    throw new SmokeError('bifrost_unavailable', 503);
  }

  const provider = (gateway.providers.data ?? []).find((candidate) =>
    candidate.id.toLowerCase() === providerCode && candidate.enabled !== false,
  );
  const model = (gateway.models.data ?? []).find((candidate) =>
    candidate.id === providerModelId && (!candidate.provider || candidate.provider.toLowerCase() === providerCode),
  );
  if (!provider || !model) throw new SmokeError('model_unavailable', 503);

  const matchingKeys = (await listBifrostProviderKeys(provider.id).catch(() => {
    throw new SmokeError('bifrost_unavailable', 503);
  })).filter((key) => key.enabled && key.name === providerKeyName);
  if (matchingKeys.length > 1) throw new SmokeError('provider_key_ambiguous', 409);
  const key = matchingKeys[0];
  if (!key) throw new SmokeError('provider_key_unavailable', 503);

  const qualifiedModel = providerQualifiedModel(providerCode, providerModelId);
  if (key.models.length > 0 && !key.models.includes(providerModelId) && !key.models.includes(qualifiedModel) && !key.models.includes('*')) {
    throw new SmokeError('provider_key_unavailable', 503);
  }
  return { providerCode, providerKeyId: key.id, providerModelId };
}

async function ensureSmokeScope(
  identity: VerifiedInferenceSmokeIdentity,
  inventory: { providerCode: string; providerKeyId: string; providerModelId: string },
): Promise<InferenceSmokeScope> {
  const db = inferenceDb();
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`inference-smoke:${SMOKE_PROJECT_SLUG}`]);

    let project = await client.query<{ project_id: string; app_key: string; project_kind: string; status: string }>(
      `SELECT project_id, app_key, project_kind, status
       FROM inference_relay.projects
       WHERE slug = $1
       FOR UPDATE`,
      [SMOKE_PROJECT_SLUG],
    );
    if (project.rowCount === 0) {
      project = await client.query(
        `INSERT INTO inference_relay.projects
          (slug, display_name, app_key, description, project_kind, created_by_user_id)
         VALUES ($1, $2, $3, $4, 'first_party', NULL)
         RETURNING project_id, app_key, project_kind, status`,
        [SMOKE_PROJECT_SLUG, SMOKE_PROJECT_NAME, SMOKE_PROJECT_APP_KEY, 'Reserved first-party project used only for bounded deployment smoke tests.'],
      );
      await recordAudit(client, 'scope.created', 'internal_scope', project.rows[0]!.project_id, {
        ...automationMetadata(identity), slug: SMOKE_PROJECT_SLUG, app_key: SMOKE_PROJECT_APP_KEY, project_kind: 'first_party',
      });
    }
    const projectRow = project.rows[0];
    if (!projectRow || projectRow.app_key !== SMOKE_PROJECT_APP_KEY || projectRow.project_kind !== 'first_party' || projectRow.status !== 'active') {
      throw new SmokeError('smoke_scope_conflict', 409);
    }

    let connection = await client.query<{
      connection_id: string;
      status: string;
      terms_review_status: string;
      bifrost_provider_key_id: string;
    }>(
      `SELECT connection_id, status, terms_review_status, bifrost_provider_key_id
       FROM inference_relay.provider_connections
       WHERE provider_code = $1 AND bifrost_provider_key_id = $2
       FOR UPDATE`,
      [inventory.providerCode, inventory.providerKeyId],
    );
    if (connection.rowCount === 0) {
      connection = await client.query(
        `INSERT INTO inference_relay.provider_connections
          (connection_name, provider_code, bifrost_provider_key_id, credential_class,
           terms_review_status, terms_review_reference, terms_reviewed_by_user_id, terms_review_recorded_by_workflow, terms_reviewed_at,
           status, created_by_user_id)
         VALUES ($1, $2, $3, 'provider_api_key', 'approved', $4, NULL, $5, now(), 'active', NULL)
         RETURNING connection_id, status, terms_review_status, bifrost_provider_key_id`,
        [`OpenAI smoke provider (${process.env.INFERENCE_SMOKE_PROVIDER_KEY_NAME?.trim() || 'inference'})`, inventory.providerCode, inventory.providerKeyId, TERMS_REVIEW_REFERENCE, AUTOMATION_ACTOR],
      );
      await recordAudit(client, 'provider_connection.linked', 'provider_connection', connection.rows[0]!.connection_id, {
        ...automationMetadata(identity), provider_code: inventory.providerCode, bifrost_key_id: inventory.providerKeyId,
        terms_review_reference: TERMS_REVIEW_REFERENCE,
      });
    }
    const connectionRow = connection.rows[0];
    if (
      !connectionRow ||
      connectionRow.status !== 'active' ||
      connectionRow.terms_review_status !== 'approved' ||
      connectionRow.bifrost_provider_key_id !== inventory.providerKeyId
    ) {
      throw new SmokeError('smoke_scope_conflict', 409);
    }

    let profile = await client.query<{ profile_id: string; connection_id: string; provider_model_id: string; status: string }>(
      `SELECT profile_id, connection_id, provider_model_id, status
       FROM inference_relay.model_profiles
       WHERE public_alias = $1
       FOR UPDATE`,
      [SMOKE_PROFILE_ALIAS],
    );
    if (profile.rowCount === 0) {
      profile = await client.query(
        `INSERT INTO inference_relay.model_profiles
          (public_alias, display_name, connection_id, provider_model_id, capabilities,
           max_context_tokens, max_output_tokens, status, created_by_user_id)
         VALUES ($1, $2, $3, $4, ARRAY['chat_completions']::text[], 8192, 16, 'active', NULL)
         RETURNING profile_id, connection_id, provider_model_id, status`,
        [SMOKE_PROFILE_ALIAS, SMOKE_PROFILE_NAME, connectionRow.connection_id, inventory.providerModelId],
      );
      await recordAudit(client, 'model_profile.created', 'model_profile', profile.rows[0]!.profile_id, {
        ...automationMetadata(identity), alias: SMOKE_PROFILE_ALIAS, provider_code: inventory.providerCode,
        provider_model_id: inventory.providerModelId,
      });
    }
    const profileRow = profile.rows[0];
    if (
      !profileRow ||
      profileRow.connection_id !== connectionRow.connection_id ||
      profileRow.provider_model_id !== inventory.providerModelId ||
      profileRow.status !== 'active'
    ) {
      throw new SmokeError('smoke_scope_conflict', 409);
    }

    const grant = await client.query(
      `INSERT INTO inference_relay.project_model_grants
        (project_id, profile_id, status, granted_by_user_id, granted_at, revoked_at)
       VALUES ($1, $2, 'active', NULL, now(), NULL)
       ON CONFLICT (project_id, profile_id) DO NOTHING
       RETURNING project_id`,
      [projectRow.project_id, profileRow.profile_id],
    );
    if (grant.rowCount === 1) {
      await recordAudit(client, 'model_profile.granted', 'internal_scope', projectRow.project_id, {
        ...automationMetadata(identity), profile_id: profileRow.profile_id,
      });
    } else {
      const existingGrant = await client.query<{ status: string }>(
        `SELECT status
         FROM inference_relay.project_model_grants
         WHERE project_id = $1 AND profile_id = $2
         FOR UPDATE`,
        [projectRow.project_id, profileRow.profile_id],
      );
      if (existingGrant.rows[0]?.status !== 'active') throw new SmokeError('smoke_scope_conflict', 409);
    }
    await client.query('COMMIT');
    return {
      projectId: projectRow.project_id,
      connectionId: connectionRow.connection_id,
      profileId: profileRow.profile_id,
      providerCode: inventory.providerCode,
      providerModelId: inventory.providerModelId,
      providerKeyId: inventory.providerKeyId,
      alias: SMOKE_PROFILE_ALIAS,
    };
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined);
    if (error instanceof SmokeError) throw error;
    if ((error as { code?: string }).code === '23505') throw new SmokeError('smoke_scope_conflict', 409);
    throw new SmokeError('internal_error', 503);
  } finally {
    client.release();
  }
}

async function createTemporaryKey(
  identity: VerifiedInferenceSmokeIdentity,
  scope: InferenceSmokeScope,
): Promise<InferenceSmokeTemporaryKey> {
  const bifrostName = `hashpass-ci-smoke-${identity.runId}-${identity.runAttempt}`;
  const providerConfigs: BifrostVirtualKeyProviderConfigInput[] = [{
    provider: scope.providerCode,
    allowed_models: [scope.providerModelId],
    key_ids: [scope.providerKeyId],
  }];
  const created = await createBifrostVirtualKey({
    name: bifrostName,
    description: `One-completion deployment smoke key for workflow run ${identity.runId}.${identity.runAttempt}.`,
    is_active: true,
    allow_all_providers: false,
    provider_configs: providerConfigs,
    rate_limit: {
      request_max_limit: 1,
      request_reset_duration: '1m',
      token_max_limit: 64,
      token_reset_duration: '1m',
    },
    disable_content_logging: true,
  }).catch(() => {
    throw new SmokeError('key_creation_failed', 503);
  });

  if (!parseInferenceBearer(`Bearer ${created.value}`)) {
    await deleteBifrostVirtualKey(created.id).catch(() => undefined);
    throw new SmokeError('key_creation_failed', 502);
  }

  let client: PoolClient;
  try {
    client = await inferenceDb().connect();
  } catch {
    await deleteBifrostVirtualKey(created.id).catch(() => undefined);
    throw new SmokeError('key_creation_failed', 503);
  }
  try {
    await client.query('BEGIN');
    const currentScope = await client.query(
      `SELECT p.project_id
       FROM inference_relay.projects p
       JOIN inference_relay.project_model_grants g ON g.project_id = p.project_id AND g.status = 'active'
       JOIN inference_relay.model_profiles m ON m.profile_id = g.profile_id AND m.status = 'active'
       JOIN inference_relay.provider_connections c ON c.connection_id = m.connection_id
         AND c.status = 'active' AND c.terms_review_status = 'approved'
       WHERE p.project_id = $1 AND p.status = 'active' AND m.profile_id = $2
       FOR UPDATE OF p, g`,
      [scope.projectId, scope.profileId],
    );
    if (currentScope.rowCount !== 1) throw new Error('Smoke model grant changed');
    const inserted = await client.query<{ binding_id: string }>(
      `INSERT INTO inference_relay.internal_virtual_keys
        (project_id, display_name, bifrost_virtual_key_id, allowed_model_aliases, status,
         created_by_user_id, api_key_fingerprint)
       VALUES ($1, $2, $3, ARRAY[$4]::text[], 'active', NULL, $5)
       RETURNING binding_id`,
      [
        scope.projectId,
        `ci-smoke-${identity.runId}-${identity.runAttempt}`,
        created.id,
        scope.alias,
        inferenceApiKeyFingerprint(created.value, sessionEncryptionKey()),
      ],
    );
    const bindingId = inserted.rows[0]?.binding_id;
    if (!bindingId) throw new Error('Smoke key binding was not saved');
    await recordAudit(client, 'internal_virtual_key.created', 'internal_virtual_key', bindingId, {
      ...automationMetadata(identity), project_slug: SMOKE_PROJECT_SLUG, model_aliases: [scope.alias],
      requests_per_minute: 1, tokens_per_minute: 64, temporary: true,
    });
    await client.query('COMMIT');
    return { bindingId, bifrostKeyId: created.id, value: created.value };
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined);
    await deleteBifrostVirtualKey(created.id).catch(() => undefined);
    if (error instanceof SmokeError) throw error;
    throw new SmokeError('key_creation_failed', 503);
  } finally {
    client.release();
  }
}

async function reserveSmokeRun(identity: VerifiedInferenceSmokeIdentity): Promise<void> {
  const db = inferenceDb();
  const targetId = `${identity.runId}.${identity.runAttempt}`;
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`inference-smoke-run:${targetId}`]);
    const prior = await client.query(
      `SELECT event_id
       FROM inference_relay.audit_events
       WHERE action = 'inference_smoke.started'
         AND target_type = 'github_workflow_run'
         AND target_id = $1
       LIMIT 1`,
      [targetId],
    );
    if (prior.rowCount) throw new SmokeError('run_already_used', 409);
    await recordAudit(client, 'inference_smoke.started', 'github_workflow_run', targetId, {
      ...automationMetadata(identity),
    });
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined);
    if (error instanceof SmokeError) throw error;
    throw new SmokeError('internal_error', 503);
  } finally {
    client.release();
  }
}

async function callPublicInferenceApi(value: string, alias: string, request: Request): Promise<InferenceSmokeCompletion> {
  const origin = 'http://127.0.0.1:3001';
  const apiKeyHeader = `Bearer ${value}`;
  const signal = AbortSignal.any([request.signal, AbortSignal.timeout(90_000)]);
  const modelsResponse = await fetch(new URL('/api/v1/models', origin), {
    method: 'GET',
    headers: { authorization: apiKeyHeader, accept: 'application/json' },
    redirect: 'error',
    signal,
  }).catch(() => {
    throw new SmokeError('models_route_failed', 502);
  });
  if (!modelsResponse.ok) {
    await modelsResponse.body?.cancel().catch(() => undefined);
    throw new SmokeError('models_route_failed', 502);
  }
  const modelsPayload = await readBoundedJson(modelsResponse);
  if (!isRecord(modelsPayload) || !Array.isArray(modelsPayload.data) || !modelsPayload.data.some((model) => isRecord(model) && model.id === alias)) {
    throw new SmokeError('models_route_failed', 502);
  }

  const startedAt = Date.now();
  const completionResponse = await fetch(new URL('/api/v1/chat/completions', origin), {
    method: 'POST',
    headers: {
      authorization: apiKeyHeader,
      'content-type': 'application/json',
      accept: 'application/json',
    },
    body: JSON.stringify({
      model: alias,
      messages: [{ role: 'user', content: 'Reply with the word OK.' }],
      max_completion_tokens: 16,
    }),
    redirect: 'error',
    signal,
  }).catch(() => {
    throw new SmokeError('completion_route_failed', 502);
  });
  const latencyMs = Date.now() - startedAt;
  if (!completionResponse.ok) {
    await completionResponse.body?.cancel().catch(() => undefined);
    throw new SmokeError('completion_route_failed', 502);
  }
  const responseId = completionResponse.headers.get('x-request-id');
  const completion = await readBoundedJson(completionResponse);
  if (!isRecord(completion) || !Array.isArray(completion.choices) || completion.choices.length === 0) {
    throw new SmokeError('completion_route_failed', 502);
  }
  const firstChoice = completion.choices[0];
  if (!isRecord(firstChoice) || !isRecord(firstChoice.message) || typeof firstChoice.message.content !== 'string') {
    throw new SmokeError('completion_route_failed', 502);
  }
  const usagePayload = isRecord(completion.usage) ? completion.usage : {};
  return {
    requestId: responseId && /^[A-Za-z0-9._:-]{1,128}$/.test(responseId) ? responseId : null,
    usage: {
      prompt_tokens: optionalTokenCount(usagePayload.prompt_tokens),
      completion_tokens: optionalTokenCount(usagePayload.completion_tokens),
      total_tokens: optionalTokenCount(usagePayload.total_tokens),
    },
    latencyMs,
  };
}

async function cleanupTemporaryKey(
  key: InferenceSmokeTemporaryKey,
  identity: VerifiedInferenceSmokeIdentity,
): Promise<boolean> {
  let deletedFromBifrost = true;
  try {
    await deleteBifrostVirtualKey(key.bifrostKeyId);
  } catch {
    deletedFromBifrost = false;
  }

  const status = deletedFromBifrost ? 'revoked' : 'disabled';
  const db = inferenceDb();
  let client: PoolClient;
  try {
    client = await db.connect();
  } catch {
    return false;
  }
  try {
    await client.query('BEGIN');
    const updated = await client.query(
      `UPDATE inference_relay.internal_virtual_keys
       SET status = $2, revoked_at = CASE WHEN $2 = 'revoked' THEN now() ELSE revoked_at END
       WHERE binding_id = $1 AND status = 'active'`,
      [key.bindingId, status],
    );
    if (updated.rowCount !== 1) throw new Error('Smoke key binding could not be closed');
    await recordAudit(
      client,
      deletedFromBifrost ? 'internal_virtual_key.revoked' : 'inference_smoke.cleanup_failed',
      'internal_virtual_key',
      key.bindingId,
      { ...automationMetadata(identity), bifrost_key_id: key.bifrostKeyId, cleanup_status: deletedFromBifrost ? 'complete' : 'failed' },
    );
    await client.query('COMMIT');
  } catch {
    await client.query('ROLLBACK').catch(() => undefined);
    return false;
  } finally {
    client.release();
  }
  return deletedFromBifrost;
}

async function readRequestBody(request: Request): Promise<Record<string, unknown> | null> {
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) return null;
  const contentLength = Number(request.headers.get('content-length'));
  if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_BYTES) return null;
  if (!request.body) return null;
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_REQUEST_BYTES) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
    const value: unknown = JSON.parse(Buffer.concat(chunks.map((chunk) => Buffer.from(chunk))).toString('utf8'));
    return isRecord(value) ? value : null;
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

function errorResponse(error: SmokeError): NextResponse {
  return NextResponse.json({ error: error.code }, { status: error.status, headers: { 'cache-control': 'no-store' } });
}

export async function POST(request: Request) {
  const token = parseInferenceBearer(request.headers.get('authorization'));
  if (!token) return NextResponse.json({ error: 'unauthorized' }, { status: 401, headers: { 'cache-control': 'no-store' } });

  let identity: VerifiedInferenceSmokeIdentity;
  try {
    identity = await verifyInferenceSmokeOidcToken(token, `${consoleOrigin()}/api/internal/ci/inference-smoke`);
  } catch {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401, headers: { 'cache-control': 'no-store' } });
  }

  const body = await readRequestBody(request);
  if (!body || body.runId !== identity.runId || body.runAttempt !== identity.runAttempt) {
    return NextResponse.json({ error: 'invalid_request' }, { status: 400, headers: { 'cache-control': 'no-store' } });
  }

  try {
    await reserveSmokeRun(identity);
    const inventory = await resolveProviderInventory();
    const scope = await ensureSmokeScope(identity, inventory);
    const temporaryKey = await createTemporaryKey(identity, scope);
    let completion: InferenceSmokeCompletion | null = null;
    let smokeFailure: SmokeError | null = null;
    try {
      completion = await callPublicInferenceApi(temporaryKey.value, scope.alias, request);
    } catch (error) {
      smokeFailure = error instanceof SmokeError ? error : new SmokeError('completion_route_failed', 502);
    }
    const cleanupComplete = await cleanupTemporaryKey(temporaryKey, identity);
    if (!cleanupComplete) throw new SmokeError('key_cleanup_failed', 503);
    if (smokeFailure) throw smokeFailure;
    if (!completion) throw new SmokeError('completion_route_failed', 502);

    const client = await inferenceDb().connect();
    try {
      await client.query('BEGIN');
      await recordAudit(client, 'inference_smoke.completed', 'internal_scope', scope.projectId, {
        ...automationMetadata(identity), model_alias: scope.alias, provider_code: scope.providerCode,
        request_id: completion.requestId, usage: completion.usage, latency_ms: completion.latencyMs,
      });
      await client.query('COMMIT');
    } catch {
      await client.query('ROLLBACK').catch(() => undefined);
      throw new SmokeError('internal_error', 503);
    } finally {
      client.release();
    }

    return NextResponse.json({
      status: 'ok',
      project: SMOKE_PROJECT_SLUG,
      modelAlias: scope.alias,
      provider: scope.providerCode,
      requestId: completion.requestId,
      usage: completion.usage,
      latencyMs: completion.latencyMs,
      cleanup: 'complete',
    }, { headers: { 'cache-control': 'no-store' } });
  } catch (error) {
    const safeError = error instanceof SmokeError ? error : new SmokeError('internal_error', 503);
    return errorResponse(safeError);
  }
}
