import { NextResponse } from 'next/server';
import { inferenceDb } from '@/lib/server/database';
import { forwardBifrostChatCompletion } from '@/lib/server/bifrost-admin';
import { authenticateInferenceApiKey } from '@/lib/server/inference-api';
import { finishInferenceApiRequest, reserveInferenceApiRequest } from '@/lib/server/inference-api-usage';
import { redactInferenceResponseBody } from '@/lib/server/inference-api-response';
import {
  InferenceApiBodyTooLargeError,
  applyProfileTokenLimits,
  parseChatCompletionInput,
  providerQualifiedModel,
  readBoundedInferenceJson,
} from '@/lib/server/inference-api-utils';
import type { InferenceApiResolvedModel } from '@/lib/server/types/InferenceApi.types';

export const runtime = 'nodejs';

function unauthorized() {
  return NextResponse.json(
    { error: { message: 'A valid HASHPASS inference API bearer key is required', type: 'authentication_error' } },
    { status: 401, headers: { 'www-authenticate': 'Bearer', 'cache-control': 'no-store' } },
  );
}

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: { message, type: 'invalid_request_error' } }, { status, headers: { 'cache-control': 'no-store' } });
}

function quotaResponse(code: string, retryAfterSeconds: number) {
  return NextResponse.json(
    { error: { message: `The model alias quota for ${code} has been reached`, type: 'rate_limit_error', code } },
    { status: 429, headers: { 'cache-control': 'no-store', 'retry-after': String(retryAfterSeconds) } },
  );
}

export async function POST(request: Request) {
  let auth: Awaited<ReturnType<typeof authenticateInferenceApiKey>>;
  try {
    auth = await authenticateInferenceApiKey(request.headers.get('authorization'));
  } catch {
    return errorResponse('Inference API authentication is unavailable', 503);
  }
  if (!auth) return unauthorized();

  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return errorResponse('JSON content type is required', 415);
  }

  let input: unknown;
  try {
    input = await readBoundedInferenceJson(request);
  } catch (error) {
    if (error instanceof InferenceApiBodyTooLargeError) return errorResponse('Request body exceeds the 1 MiB limit', 413);
    return errorResponse('A valid JSON chat completion request is required', 400);
  }
  const parsed = parseChatCompletionInput(input);
  if (!parsed) {
    return errorResponse('Use a valid model alias and between 1 and 100 messages', 400);
  }

  let model: InferenceApiResolvedModel | undefined;
  try {
    const selected = await inferenceDb().query<InferenceApiResolvedModel>(
      `SELECT m.public_alias, m.profile_id, p.project_id, c.provider_code, m.provider_model_id,
              COALESCE(l.max_context_tokens, m.max_context_tokens) AS max_context_tokens,
              COALESCE(l.max_output_tokens, m.max_output_tokens) AS max_output_tokens,
              l.requests_per_minute, l.concurrent_requests, l.requests_per_day,
              l.tokens_per_day, l.tokens_per_month,
              l.input_usd_per_million, l.output_usd_per_million
       FROM inference_relay.internal_virtual_keys k
       JOIN inference_relay.projects p ON p.project_id = k.project_id AND p.status = 'active'
       JOIN inference_relay.model_profiles m ON m.public_alias = $2 AND m.status = 'active'
       JOIN inference_relay.project_model_grants g ON g.project_id = k.project_id
         AND g.profile_id = m.profile_id AND g.status = 'active'
       JOIN inference_relay.provider_connections c ON c.connection_id = m.connection_id
         AND c.status = 'active' AND c.terms_review_status = 'approved'
       LEFT JOIN inference_relay.project_model_api_limits l
         ON l.project_id = k.project_id AND l.profile_id = m.profile_id
       WHERE k.binding_id = $1 AND k.status = 'active' AND $2 = ANY(k.allowed_model_aliases)
       LIMIT 1`,
      [auth.key.binding_id, parsed.alias],
    );
    model = selected.rows[0];
  } catch {
    return errorResponse('Inference model access could not be loaded', 503);
  }
  if (!model) return errorResponse('The requested model is not available to this API key', 403);

  const limited = applyProfileTokenLimits(parsed.body, model.max_context_tokens, model.max_output_tokens);
  if (!limited.ok) {
    if (limited.reason === 'invalid_profile_limits') return errorResponse('The selected model profile has invalid token limits', 503);
    if (limited.reason === 'unsupported_media_input') return errorResponse('This model profile cannot safely count image, audio, video, or file inputs', 400);
    if (limited.reason === 'unsupported_choice_count') return errorResponse('Set n and best_of to 1 or omit them so the profile output cap applies to one completion', 400);
    if (limited.reason === 'invalid_output_limit') return errorResponse('Set one positive integer output limit using max_tokens or max_completion_tokens', 400);
    if (limited.reason === 'output_limit_exceeded') return errorResponse('The requested output limit exceeds the selected project model maximum', 400);
    return errorResponse('The request exceeds the selected model profile context limit', 400);
  }

  const body: Record<string, unknown> = {
    ...limited.body,
    model: providerQualifiedModel(model.provider_code, model.provider_model_id),
  };
  // Bifrost's fallback list must come from an approved profile configuration, not API-key input.
  delete body.fallbacks;
  if (body.stream === true) {
    const streamOptions = body.stream_options && typeof body.stream_options === 'object' && !Array.isArray(body.stream_options)
      ? body.stream_options as Record<string, unknown>
      : {};
    body.stream_options = { ...streamOptions, include_usage: true };
  }

  let reservation: Awaited<ReturnType<typeof reserveInferenceApiRequest>>;
  try {
    reservation = await reserveInferenceApiRequest(inferenceDb(), {
      projectId: model.project_id,
      profileId: model.profile_id,
      bindingId: auth.key.binding_id,
      publicAlias: model.public_alias,
      reservedTokens: limited.conservativeInputTokens + limited.outputTokens,
    });
  } catch {
    return errorResponse('Inference quota accounting is unavailable', 503);
  }
  if (!reservation.ok) return quotaResponse(reservation.rejection.code, reservation.rejection.retryAfterSeconds);

  try {
    const signal = AbortSignal.any([request.signal, AbortSignal.timeout(120_000)]);
    const upstream = await forwardBifrostChatCompletion(auth.token, JSON.stringify(body), signal);
    const contentType = upstream.headers.get('content-type')?.toLowerCase() ?? '';
    if (!contentType.includes('application/json') && !contentType.includes('text/event-stream') && !contentType.includes('+json')) {
      await upstream.body?.cancel().catch(() => undefined);
      await finishInferenceApiRequest(inferenceDb(), reservation.reservation.requestId, null, upstream.ok);
      return errorResponse('Bifrost returned an unsupported response format', 502);
    }

    const headers = new Headers({ 'cache-control': 'no-store', 'content-type': contentType, 'x-accel-buffering': 'no' });
    for (const [name, value] of Object.entries(reservation.reservation.headers)) headers.set(name, value);
    const requestId = upstream.headers.get('x-request-id');
    if (requestId && /^[A-Za-z0-9._:-]{1,128}$/.test(requestId)) headers.set('x-request-id', requestId);
    const retryAfter = upstream.headers.get('retry-after');
    if (retryAfter && (/^\d{1,5}$/.test(retryAfter) || Number.isFinite(Date.parse(retryAfter)))) headers.set('retry-after', retryAfter);

    let responseBody: ReadableStream<Uint8Array> | null;
    try {
      responseBody = await redactInferenceResponseBody(
        upstream.body,
        contentType,
        (usage) => finishInferenceApiRequest(inferenceDb(), reservation.reservation.requestId, usage, upstream.ok),
      );
    } catch {
      await finishInferenceApiRequest(inferenceDb(), reservation.reservation.requestId, null, upstream.ok);
      return errorResponse('Bifrost returned an invalid response body', 502);
    }

    return new Response(responseBody, { status: upstream.status, headers });
  } catch (error) {
    // A network error or timeout does not prove that the provider rejected the request.
    // Leave its reservation in flight so stale-reservation cleanup can release
    // concurrency while retaining a conservative token charge.
    if (error instanceof Error && error.name === 'TimeoutError') return errorResponse('Inference request timed out', 504);
    return errorResponse('Inference gateway is unavailable', 503);
  }
}
