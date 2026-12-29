import type { InferenceApiRequestUsage, InferenceApiUsageObserver } from './types/InferenceApi.types';

function redactProviderHeaders(value: unknown, insideExtraFields = false): unknown {
  if (Array.isArray(value)) return value.map((item) => redactProviderHeaders(item, insideExtraFields));
  if (!value || typeof value !== 'object') return value;

  const redacted: Record<string, unknown> = {};
  for (const [key, child] of Object.entries(value)) {
    if (insideExtraFields && key === 'provider_response_headers') continue;
    redacted[key] = redactProviderHeaders(child, insideExtraFields || key === 'extra_fields');
  }
  return redacted;
}

function usageFromPayload(value: unknown): InferenceApiRequestUsage | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const usage = (value as Record<string, unknown>).usage;
  return usage && typeof usage === 'object' && !Array.isArray(usage)
    ? usage as InferenceApiRequestUsage
    : null;
}

async function observe(observer: InferenceApiUsageObserver | undefined, usage: InferenceApiRequestUsage | null): Promise<void> {
  try {
    await observer?.(usage);
  } catch {
    // Keep the response path available; the durable reservation remains charged if accounting cannot finish.
  }
}

function redactSseEvent(event: string): { text: string; usage: InferenceApiRequestUsage | null } {
  const lines = event.split(/\r?\n/);
  const dataIndexes: number[] = [];
  const dataValues: string[] = [];

  for (const [index, line] of lines.entries()) {
    if (!line.startsWith('data:')) continue;
    dataIndexes.push(index);
    const value = line.slice(5);
    dataValues.push(value.startsWith(' ') ? value.slice(1) : value);
  }
  if (dataIndexes.length === 0) return { text: lines.join('\n'), usage: null };

  const payload = dataValues.join('\n');
  if (payload === '[DONE]') return { text: lines.join('\n'), usage: null };

  try {
    const parsed = JSON.parse(payload) as unknown;
    const safePayload = JSON.stringify(redactProviderHeaders(parsed));
    const firstDataIndex = dataIndexes[0];
    const remainingLines = lines.filter((_, index) => !dataIndexes.includes(index));
    remainingLines.splice(firstDataIndex, 0, `data: ${safePayload}`);
    return { text: remainingLines.join('\n'), usage: usageFromPayload(parsed) };
  } catch {
    // Do not forward malformed upstream data that might contain provider identifiers.
    const remainingLines = lines.filter((_, index) => !dataIndexes.includes(index));
    remainingLines.push('data: {"error":{"message":"Invalid upstream response event","type":"server_error"}}');
    return { text: remainingLines.join('\n'), usage: null };
  }
}

function redactSseBody(body: ReadableStream<Uint8Array>, observer?: InferenceApiUsageObserver): ReadableStream<Uint8Array> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffered = '';
  let finalUsage: InferenceApiRequestUsage | null = null;
  let observed = false;

  const finish = async () => {
    if (observed) return;
    observed = true;
    await observe(observer, finalUsage);
  };

  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            buffered += decoder.decode();
            if (buffered) {
              const event = redactSseEvent(buffered);
              if (event.usage) finalUsage = event.usage;
              controller.enqueue(encoder.encode(event.text));
            }
            await finish();
            controller.close();
            return;
          }

          buffered += decoder.decode(value, { stream: true });
          const events = buffered.split(/\r?\n\r?\n/);
          buffered = events.pop() ?? '';
          if (events.length > 0) {
            const redacted = events.map(redactSseEvent);
            for (const event of redacted) if (event.usage) finalUsage = event.usage;
            controller.enqueue(encoder.encode(`${redacted.map((event) => event.text).join('\n\n')}\n\n`));
            return;
          }
        }
      } catch (error) {
        await finish();
        controller.error(error);
      }
    },
    async cancel(reason) {
      await reader.cancel(reason);
      await finish();
    },
  });
}

export async function redactInferenceResponseBody(
  body: ReadableStream<Uint8Array> | null,
  contentType: string,
  observer?: InferenceApiUsageObserver,
): Promise<ReadableStream<Uint8Array> | null> {
  if (!body) {
    await observe(observer, null);
    return null;
  }
  if (contentType.includes('text/event-stream')) return redactSseBody(body, observer);
  if (!contentType.includes('application/json') && !contentType.includes('+json')) {
    await observe(observer, null);
    return body;
  }

  const text = await new Response(body).text();
  const parsed = JSON.parse(text) as unknown;
  await observe(observer, usageFromPayload(parsed));
  return new Response(JSON.stringify(redactProviderHeaders(parsed)), {
    headers: { 'content-type': contentType },
  }).body;
}
