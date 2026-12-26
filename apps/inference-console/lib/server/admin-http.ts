import { NextResponse } from 'next/server';
import {
  requestHasAllowedOrigin,
  requestHasCsrf,
  resolveInferenceSession,
} from './auth';
import type { AdminRequestResult } from './types/AdminHttp.types';

export async function requireAdminRequest(request: Request, mutation = false): Promise<AdminRequestResult> {
  const session = await resolveInferenceSession(request);
  if (!session?.globalAdmin) {
    return { response: NextResponse.json({ error: 'Global administrator access is required' }, { status: 401 }) };
  }
  if (mutation && (!requestHasAllowedOrigin(request) || !requestHasCsrf(request, session))) {
    return { response: NextResponse.json({ error: 'Origin or CSRF validation failed' }, { status: 403 }) };
  }
  return { session };
}

export async function readBoundedJson(request: Request, maximumBytes = 16_384): Promise<unknown> {
  const contentLength = Number(request.headers.get('content-length') ?? 0);
  if (contentLength > maximumBytes) throw new Error('Request body is too large');
  if (!request.body) throw new Error('Request body is required');
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const result = await reader.read();
    if (result.done) break;
    size += result.value.byteLength;
    if (size > maximumBytes) {
      await reader.cancel();
      throw new Error('Request body is too large');
    }
    chunks.push(result.value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  const value = JSON.parse(new TextDecoder().decode(bytes)) as unknown;
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('JSON object is required');
  return value;
}
