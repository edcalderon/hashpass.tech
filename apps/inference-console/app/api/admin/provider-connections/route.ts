import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { inferenceDb } from '@/lib/server/database';
import { readBoundedJson, requireAdminRequest } from '@/lib/server/admin-http';
import {
  bifrostAdminFailureCode,
  createBifrostProviderKey,
  deleteBifrostProviderKey,
  getBifrostAdminSnapshot,
} from '@/lib/server/bifrost-admin';
import type { ProviderInput } from '../types/AdminRoutes.types';

export const runtime = 'nodejs';

function text(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const result = value.trim();
  return result.length > 0 && result.length <= max ? result : null;
}

function failureResponse(error: unknown): NextResponse {
  const code = bifrostAdminFailureCode(error);
  if (code === 'invalid_request') return NextResponse.json({ error: 'Bifrost rejected this provider configuration' }, { status: 400 });
  if (code === 'conflict') return NextResponse.json({ error: 'Bifrost already has a provider key with that generated ID; retry the operation' }, { status: 409 });
  if (code === 'not_found') return NextResponse.json({ error: 'Bifrost provider or key was not found' }, { status: 404 });
  return NextResponse.json({ error: 'Bifrost provider configuration is unavailable' }, { status: 503 });
}

export async function POST(request: Request) {
  const access = await requireAdminRequest(request, true);
  if ('response' in access) return access.response;
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return NextResponse.json({ error: 'JSON content type is required' }, { status: 415 });
  }
  let input: ProviderInput;
  try {
    input = await readBoundedJson(request) as ProviderInput;
  } catch {
    return NextResponse.json({ error: 'A valid, bounded JSON object is required' }, { status: 400 });
  }

  const name = text(input.name, 120);
  const providerCode = text(input.providerCode, 64)?.toLowerCase();
  const credential = typeof input.credential === 'string' ? input.credential.trim() : '';
  const credentialClass = input.credentialClass;
  const termsReviewed = input.termsReviewed === true;
  const termsReference = typeof input.termsReviewReference === 'string' ? input.termsReviewReference.trim().slice(0, 500) : '';
  if (!name || !providerCode || !/^[a-z0-9][a-z0-9_-]{1,63}$/.test(providerCode)) {
    return NextResponse.json({ error: 'Connection name and a valid Bifrost provider code are required' }, { status: 400 });
  }
  if (credentialClass !== 'provider_api_key' || credential.length < 4 || credential.length > 4096 || /[\r\n\u0000]/.test(credential)) {
    return NextResponse.json({ error: 'Enter a provider API key; other credential methods are not supported by this MVP' }, { status: 400 });
  }
  if (!termsReviewed || !termsReference || /[\r\n\u0000]/.test(termsReference)) {
    return NextResponse.json({ error: 'Record the provider terms review reference before adding this key' }, { status: 400 });
  }

  const gateway = await getBifrostAdminSnapshot().catch(() => null);
  if (!gateway || gateway.status.status !== 'available' || gateway.status.data?.healthy !== true || gateway.providers.status !== 'available') {
    return NextResponse.json({ error: 'Bifrost is unavailable; provider configuration was not changed' }, { status: 503 });
  }
  const provider = (gateway.providers.data ?? []).find((item) =>
    item.id.toLowerCase() === providerCode || item.name.toLowerCase() === providerCode,
  );
  if (!provider || provider.enabled === false) {
    return NextResponse.json({ error: 'Provider code is not available in the live Bifrost inventory' }, { status: 400 });
  }

  const bifrostProviderKeyId = randomUUID();
  let bifrostKeyCreated = false;
  try {
    const stored = await createBifrostProviderKey({
      provider: provider.id,
      id: bifrostProviderKeyId,
      name,
      value: credential,
      models: ['*'],
    });
    bifrostKeyCreated = true;
    if (!stored.enabled || stored.id !== bifrostProviderKeyId) {
      await deleteBifrostProviderKey(provider.id, bifrostProviderKeyId).catch(() => undefined);
      return NextResponse.json({ error: 'Bifrost did not confirm the provider key as enabled' }, { status: 502 });
    }

    const client = await inferenceDb().connect();
    try {
      await client.query('BEGIN');
      const result = await client.query<{ connection_id: string }>(
        `INSERT INTO inference_relay.provider_connections
          (connection_name, provider_code, bifrost_provider_key_id, credential_class,
           terms_review_status, terms_review_reference, terms_reviewed_by_user_id, terms_reviewed_at,
           status, created_by_user_id)
         SELECT $1, $2, $3, 'provider_api_key', 'approved', $4, u.user_id, now(), 'active', u.user_id
         FROM inference_relay.users u
         WHERE u.hashpass_user_id = $5 AND u.status = 'active'
         RETURNING connection_id`,
        [name, provider.id, stored.id, termsReference, access.session.userId],
      );
      if (result.rowCount !== 1) throw new Error('Active admin record was not found');
      await client.query(
        `INSERT INTO inference_relay.audit_events (actor_user_id, action, target_type, target_id, safe_metadata)
         SELECT u.user_id, 'provider_connection.created', 'provider_connection', $1,
                jsonb_build_object('provider_code', $2::text, 'credential_class', 'provider_api_key', 'terms_review_status', 'approved')
         FROM inference_relay.users u WHERE u.hashpass_user_id = $3 AND u.status = 'active'`,
        [result.rows[0]!.connection_id, provider.id, access.session.userId],
      );
      await client.query('COMMIT');
      return NextResponse.json({
        id: result.rows[0]!.connection_id,
        bifrostProviderKeyId: stored.id,
        providerCode: provider.id,
        status: 'active',
        termsReviewStatus: 'approved',
      }, { status: 201, headers: { 'cache-control': 'no-store' } });
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      if ((error as { code?: string }).code === '23505') {
        await deleteBifrostProviderKey(provider.id, bifrostProviderKeyId).catch(() => undefined);
        bifrostKeyCreated = false;
        return NextResponse.json({ error: 'This provider key is already registered' }, { status: 409 });
      }
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    if (bifrostKeyCreated) await deleteBifrostProviderKey(provider.id, bifrostProviderKeyId).catch(() => undefined);
    if (error && typeof error === 'object' && 'code' in error && (error as { code?: string }).code === '23505') {
      return NextResponse.json({ error: 'This provider key is already registered' }, { status: 409 });
    }
    if (error instanceof Error && error.name === 'BifrostAdminAdapterError') return failureResponse(error);
    return NextResponse.json({ error: 'Provider connection could not be saved' }, { status: 503 });
  }
}

export async function DELETE(request: Request) {
  const access = await requireAdminRequest(request, true);
  if ('response' in access) return access.response;
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return NextResponse.json({ error: 'JSON content type is required' }, { status: 415 });
  }
  let input: { connectionId?: unknown };
  try {
    input = await readBoundedJson(request) as { connectionId?: unknown };
  } catch {
    return NextResponse.json({ error: 'A valid, bounded JSON object is required' }, { status: 400 });
  }
  if (typeof input.connectionId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(input.connectionId)) {
    return NextResponse.json({ error: 'A valid provider connection is required' }, { status: 400 });
  }

  const db = inferenceDb();
  const lookup = await db.query<{ provider_code: string; bifrost_provider_key_id: string; status: string }>(
    `SELECT provider_code, bifrost_provider_key_id, status
     FROM inference_relay.provider_connections WHERE connection_id = $1 LIMIT 1`,
    [input.connectionId],
  );
  const connection = lookup.rows[0];
  if (!connection || connection.status === 'disabled') {
    return NextResponse.json({ error: 'Active provider connection was not found' }, { status: 404 });
  }

  try {
    await deleteBifrostProviderKey(connection.provider_code, connection.bifrost_provider_key_id);
  } catch (error) {
    return failureResponse(error);
  }

  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const updated = await client.query(
      `UPDATE inference_relay.provider_connections SET status = 'disabled', updated_at = now()
       WHERE connection_id = $1 AND status <> 'disabled'`,
      [input.connectionId],
    );
    if (updated.rowCount !== 1) {
      await client.query('ROLLBACK');
      return NextResponse.json({ error: 'Active provider connection was not found' }, { status: 404 });
    }
    await client.query(
      `INSERT INTO inference_relay.audit_events (actor_user_id, action, target_type, target_id, safe_metadata)
       SELECT u.user_id, 'provider_connection.revoked', 'provider_connection', $1,
              jsonb_build_object('provider_code', $2::text)
       FROM inference_relay.users u WHERE u.hashpass_user_id = $3 AND u.status = 'active'`,
      [input.connectionId, connection.provider_code, access.session.userId],
    );
    await client.query('COMMIT');
    return NextResponse.json({ status: 'disabled' }, { headers: { 'cache-control': 'no-store' } });
  } catch {
    await client.query('ROLLBACK').catch(() => undefined);
    return NextResponse.json({ error: 'Provider connection was revoked in Bifrost but its Hashpass record could not be updated' }, { status: 503 });
  } finally {
    client.release();
  }
}
