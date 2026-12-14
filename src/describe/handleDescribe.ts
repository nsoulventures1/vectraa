import { detectRasterMime, type SupportedRasterMime } from '../vector/fileSignature';
import { DESCRIBE_MESSAGES, type DescribeErrorCode } from './messages';
import { buildImagePrompt, parseDescribeBody } from './prompt';
import { secondsUntilUtcMidnight, type DescribeQuota } from './quota';

export const DESCRIBE_MODEL = '@cf/black-forest-labs/flux-1-schnell';
/** Four steps is the model's usual drawing quality. One 1024 image is about 173 neurons. */
export const DESCRIBE_STEPS = 4;

export type DescribeAi = {
  run(model: string, input: { prompt: string; steps: number; seed: number }): Promise<{ image?: string }>;
};

export type DescribeDeps = {
  ai: DescribeAi | undefined;
  quota: DescribeQuota;
  now?: () => number;
  clientKey?: string;
};

const MIME_HEADER: Record<SupportedRasterMime, string> = {
  'image/jpeg': 'image/jpeg',
  'image/png': 'image/png',
  'image/webp': 'image/webp',
};

export async function handleDescribe(request: Request, deps: DescribeDeps): Promise<Response> {
  if (request.method !== 'POST') return describeError(405, 'invalid', DESCRIBE_MESSAGES.badJson);

  let raw = '';
  try {
    raw = await request.text();
  } catch {
    return describeError(400, 'invalid', DESCRIBE_MESSAGES.badJson);
  }

  const parsed = parseDescribeBody(raw);
  if (!parsed.ok) return describeError(400, parsed.code, parsed.error);

  const clientKey = deps.clientKey ?? request.headers.get('CF-Connecting-IP') ?? 'local';
  if (!(await deps.quota.takeMinute(clientKey))) {
    return describeError(429, 'minute', DESCRIBE_MESSAGES.minute, 60);
  }

  if (!deps.ai) return describeError(503, 'unavailable', DESCRIBE_MESSAGES.unavailable);

  const day = await deps.quota.reserveDay(clientKey);
  if (!day.ok) {
    const now = deps.now?.() ?? Date.now();
    return describeError(429, 'day', DESCRIBE_MESSAGES.day, secondsUntilUtcMidnight(now));
  }

  try {
    const seed = crypto.getRandomValues(new Uint32Array(1))[0] ?? 1;
    const result = await deps.ai.run(DESCRIBE_MODEL, {
      prompt: buildImagePrompt(parsed.prompt, parsed.style),
      steps: DESCRIBE_STEPS,
      seed,
    });
    const image = decodeGeneratedImage(result?.image);
    if (!image) {
      await deps.quota.refundDay(day.token);
      return describeError(502, 'failed', DESCRIBE_MESSAGES.failed);
    }
    const body = new ArrayBuffer(image.bytes.byteLength);
    new Uint8Array(body).set(image.bytes);
    return new Response(body, {
      status: 200,
      headers: {
        'content-type': MIME_HEADER[image.mime],
        'cache-control': 'no-store',
        'x-content-type-options': 'nosniff',
        'cross-origin-resource-policy': 'same-origin',
        'referrer-policy': 'no-referrer',
      },
    });
  } catch (err) {
    await deps.quota.refundDay(day.token);
    const reason = classifyAiFailure(err);
    // The model error can echo the description. Log only the reason.
    console.warn(JSON.stringify({ event: 'describe_failed', reason }));
    if (reason === 'quota') return describeError(503, 'unavailable', DESCRIBE_MESSAGES.unavailable);
    return describeError(502, 'failed', DESCRIBE_MESSAGES.failed);
  }
}

function classifyAiFailure(err: unknown): 'quota' | 'failed' {
  const text = err instanceof Error ? err.message : '';
  if (/quota|neuron|billing|rate limit|limit exceeded|capacity|overloaded|unavailable|429/i.test(text)) return 'quota';
  return 'failed';
}

function decodeGeneratedImage(image: string | undefined): { bytes: Uint8Array; mime: SupportedRasterMime } | null {
  if (!image || image.length > 12_000_000) return null;
  try {
    const binary = atob(image);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
    const mime = detectRasterMime(bytes);
    if (!mime || bytes.byteLength === 0 || bytes.byteLength > 8_000_000) return null;
    return { bytes, mime };
  } catch {
    return null;
  }
}

function describeError(status: number, code: DescribeErrorCode, error: string, retryAfter?: number): Response {
  const headers: Record<string, string> = {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'no-referrer',
  };
  if (retryAfter) headers['retry-after'] = String(retryAfter);
  return new Response(JSON.stringify({ error, code }), { status, headers });
}
