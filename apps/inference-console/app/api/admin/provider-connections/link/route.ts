import { NextResponse } from 'next/server';
import { inferenceDb } from '@/lib/server/database';
import { readBoundedJson, requireAdminRequest } from '@/lib/server/admin-http';
import { bifrostAdminFailureCode, getBifrostAdminSnapshot, listBifrostProviderKeys } from '@/lib/server/bifrost-admin';
import type { ProviderKeyLinkInput } from '../../types/AdminRoutes.types';

export const runtime = 'nodejs';

function cleanText(value: unknown, maximum: number): string | null {
  if (typeof value !== 'string') return null;
  const result = value.trim();
  return result.length > 0 && result.length <= maximum && !/[\r\n\u0000]/.test(result) ? result : null;
}

function unavailable(error: unknown): NextResponse {
  const code = bifrostAdminFailureCode(error);
  if (code === 'not_found') return NextResponse.json({ error: 'The Bifrost provider key was not found' }, { status: 404 });
  if (code === 'invalid_request') return NextResponse.json({ error: 'Bifrost rejected the provider connection' }, { status: 400 });
  return NextResponse.json({ error: 'Bifrost provider inventory is unavailable' }, { status: 503 });
}

async function resolveProvider(providerCode: string) {
  const snapshot = await getBifrostAdminSnapshot().catch(() => null);
  if (!snapshot || snapshot.status.status !== 'available' || snapshot.status.data?.healthy !== true || snapshot.providers.status !== 'available') {
    return null;
  }
  return (snapshot.providers.data ?? []).find((provider) =>
    provider.id.toLowerCase() === providerCode && provider.enabled !== false,
  ) ?? null;
}

export async function GET(request: Request) {
  const access = await requireAdminRequest(request);
  if ('response' in access) return access.response;

  const providerCode = new URL(request.url).searchParams.get('providerCode')?.trim().toLowerCase() ?? '';
  if (!/^[a-z0-9][a-z0-9_-]{1,63}$/.test(providerCode)) {
    return NextResponse.json({ error: 'A valid Bifrost provider code is required' }, { status: 400 });
  }

  const provider = await resolveProvider(providerCode);
  if (!provider) return NextResponse.json({ error: 'Provider is not available in Bifrost' }, { status: 404 });
  try {
    const [keys, registered] = await Promise.all([
      listBifrostProviderKeys(provider.id),
      inferenceDb().query<{ bifrost_provider_key_id: string }>(
        `SELECT bifrost_provider_key_id FROM inference_relay.provider_connections WHERE provider_code = $1`,
        [provider.id],
      ),
    ]);
    const registeredIds = new Set(registered.rows.map((row) => row.bifrost_provider_key_id));
    return NextResponse.json({
      providerCode: provider.id,
      keys: keys.filter((key) => key.enabled && !registeredIds.has(key.id)).map((key) => ({
        id: key.id,
        name: key.name,
        models: key.models,
      })),
    }, { headers: { 'cache-control': 'no-store' } });
  } catch (error) {
    return unavailable(error);
  }
}

export async function POST(request: Request) {
  const access = await requireAdminRequest(request, true);
  if ('response' in access) return access.response;
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return NextResponse.json({ error: 'JSON content type is required' }, { status: 415 });
  }

  let input: ProviderKeyLinkInput;
  try {
    input = await readBoundedJson(request) as ProviderKeyLinkInput;
  } catch {
    return NextResponse.json({ error: 'A valid, bounded JSON object is required' }, { status: 400 });
  }
  const connectionName = cleanText(input.connectionName, 120);
  const providerCodeInput = cleanText(input.providerCode, 64)?.toLowerCase();
  const bifrostProviderKeyId = cleanText(input.bifrostProviderKeyId, 256);
  const termsReference = cleanText(input.termsReviewReference, 500);
  if (!connectionName || !providerCodeInput || !/^[a-z0-9][a-z0-9_-]{1,63}$/.test(providerCodeInput) || !bifrostProviderKeyId) {
    return NextResponse.json({ error: 'Connection name, provider code, and an existing Bifrost key ID are required' }, { status: 400 });
  }
  if (input.termsReviewed !== true || !termsReference) {
    return NextResponse.json({ error: 'Record the provider terms review reference before linking this key' }, { status: 400 });
  }

  const provider = await resolveProvider(providerCodeInput);
  if (!provider) return NextResponse.json({ error: 'Provider is not available in Bifrost' }, { status: 404 });
  try {
    const keys = await listBifrostProviderKeys(provider.id);
    const key = keys.find((candidate) => candidate.id === bifrostProviderKeyId && candidate.enabled);
    if (!key) return NextResponse.json({ error: 'Select an enabled key from the live Bifrost provider inventory' }, { status: 400 });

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
        [connectionName, provider.id, key.id, termsReference, access.session.userId],
      );
      if (result.rowCount !== 1) throw new Error('Active admin record was not found');
      const audit = await client.query(
        `INSERT INTO inference_relay.audit_events (actor_user_id, action, target_type, target_id, safe_metadata)
         SELECT u.user_id, 'provider_connection.linked', 'provider_connection', $1,
                jsonb_build_object('provider_code', $2::text, 'credential_class', 'provider_api_key',
                                   'terms_review_status', 'approved', 'bifrost_key_name', $3::text)
         FROM inference_relay.users u WHERE u.hashpass_user_id = $4 AND u.status = 'active'`,
        [result.rows[0]!.connection_id, provider.id, key.name, access.session.userId],
      );
      if (audit.rowCount !== 1) throw new Error('Provider connection audit record could not be written');
      await client.query('COMMIT');
      return NextResponse.json({
        id: result.rows[0]!.connection_id,
        providerCode: provider.id,
        bifrostProviderKeyId: key.id,
        status: 'active',
        termsReviewStatus: 'approved',
      }, { status: 201, headers: { 'cache-control': 'no-store' } });
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      if ((error as { code?: string }).code === '23505') {
        return NextResponse.json({ error: 'This Bifrost provider key is already registered' }, { status: 409 });
      }
      return NextResponse.json({ error: 'Provider connection could not be saved' }, { status: 503 });
    } finally {
      client.release();
    }
  } catch (error) {
    return unavailable(error);
  }
}
