import { detectRasterMime, type SupportedRasterMime } from '../vector/fileSignature';
import { DESCRIBE_MESSAGES, type DescribeErrorCode } from './messages';
import { requestModalImage, type ModalDescribeConfig } from './modalClient';
import { buildImagePrompt, buildModalImagePrompt, parseDescribeBody } from './prompt';
import { secondsUntilUtcMidnight, type DescribeQuota } from './quota';

export const DESCRIBE_MODEL = '@cf/black-forest-labs/flux-1-schnell';
/** Four steps is the model's usual drawing quality. One 1024 image is about 173 neurons. */
export const DESCRIBE_STEPS = 4;

/** flux-1-schnell accepts only these fields. `seed` is rejected as an extra property. */
export type DescribeAiInput = {
  prompt: string;
  steps: number;
};

export type DescribeAi = {
  run(model: string, input: DescribeAiInput): Promise<unknown>;
};

export type DescribeDeps = {
  ai: DescribeAi | undefined;
  quota: DescribeQuota;
  modal?: ModalDescribeConfig;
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

  if (!deps.modal && !deps.ai) return describeError(503, 'unavailable', DESCRIBE_MESSAGES.unavailable);

  const day = await deps.quota.reserveDay(clientKey);
  if (!day.ok) {
    const now = deps.now?.() ?? Date.now();
    return describeError(429, 'day', DESCRIBE_MESSAGES.day, secondsUntilUtcMidnight(now));
  }

  if (deps.modal) {
    const modalImage = await requestModalImage(deps.modal, buildModalImagePrompt(parsed.prompt, parsed.style));
    if (modalImage) return imageResponse(modalImage);
    if (!deps.ai) {
      await deps.quota.refundDay(day.token);
      return describeError(503, 'unavailable', DESCRIBE_MESSAGES.unavailable);
    }
  }

  const imagePrompt = buildImagePrompt(parsed.prompt, parsed.style);
  const first = await drawDescribedImage(deps, day.token, parsed.prompt, imagePrompt);
  if (first.ok) return imageResponse(first.image);
  if (first.quota || !first.retry) return first.response;

  // One automatic retry stays inside this request, so the minute limit is not
  // charged again. The failed attempt was refunded before the second reservation.
  const retryDay = await deps.quota.reserveDay(clientKey);
  if (!retryDay.ok) {
    const now = deps.now?.() ?? Date.now();
    return describeError(429, 'day', DESCRIBE_MESSAGES.day, secondsUntilUtcMidnight(now));
  }
  const second = await drawDescribedImage(deps, retryDay.token, parsed.prompt, imagePrompt);
  if (second.ok) return imageResponse(second.image);
  return second.response;
}

type DrawResult =
  | { ok: true; image: { bytes: Uint8Array; mime: SupportedRasterMime } }
  | { ok: false; quota: boolean; retry: boolean; response: Response };

async function drawDescribedImage(
  deps: DescribeDeps,
  dayToken: string,
  prompt: string,
  imagePrompt: string,
): Promise<DrawResult> {
  try {
    const result = await deps.ai!.run(DESCRIBE_MODEL, {
      prompt: imagePrompt,
      steps: DESCRIBE_STEPS,
    });
    const image = decodeGeneratedImage(imagePayload(result));
    if (!image) {
      await deps.quota.refundDay(dayToken);
      console.warn(JSON.stringify({ event: 'describe_failed', reason: 'image_unreadable', shape: imageShape(result) }));
      return {
        ok: false,
        quota: false,
        retry: true,
        response: describeError(502, 'failed', DESCRIBE_MESSAGES.failed, undefined, 'image_unreadable'),
      };
    }
    return { ok: true, image };
  } catch (err) {
    await deps.quota.refundDay(dayToken);
    const quota = classifyAiFailure(err) === 'quota';
    // The model error can echo the description. Keep the name and a stripped message only.
    console.warn(JSON.stringify({
      event: 'describe_failed',
      reason: quota ? 'quota' : 'model_rejected',
      name: err instanceof Error ? err.name : 'Error',
      message: sanitizeAiMessage(err, [prompt, imagePrompt]),
    }));
    if (quota) {
      return {
        ok: false,
        quota: true,
        retry: false,
        response: describeError(503, 'unavailable', DESCRIBE_MESSAGES.unavailable),
      };
    }
    return {
      ok: false,
      quota: false,
      retry: true,
      response: describeError(502, 'failed', DESCRIBE_MESSAGES.failed, undefined, 'model_rejected'),
    };
  }
}

function imageResponse(image: { bytes: Uint8Array; mime: SupportedRasterMime }): Response {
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
}

function imagePayload(result: unknown): unknown {
  if (result && typeof result === 'object' && 'image' in result) return (result as { image?: unknown }).image;
  return result;
}

function imageShape(result: unknown): string {
  const value = imagePayload(result);
  if (value == null) return 'empty';
  if (typeof value === 'string') return value.trim().startsWith('data:') ? 'data-uri' : 'string';
  if (value instanceof Uint8Array || value instanceof ArrayBuffer) return 'bytes';
  return typeof value;
}

function sanitizeAiMessage(err: unknown, hidden: string[]): string {
  let message = err instanceof Error ? err.message : '';
  for (const secret of hidden) {
    if (secret) message = message.split(secret).join('');
  }
  return message.replace(/[\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 240);
}

function classifyAiFailure(err: unknown): 'quota' | 'failed' {
  const text = err instanceof Error ? err.message : '';
  if (/quota|neuron|billing|rate limit|limit exceeded|capacity|overloaded|unavailable|429/i.test(text)) return 'quota';
  return 'failed';
}

export function decodeGeneratedImage(image: unknown): { bytes: Uint8Array; mime: SupportedRasterMime } | null {
  const bytes = imageBytes(image);
  if (!bytes || bytes.byteLength === 0 || bytes.byteLength > 8_000_000) return null;
  const mime = detectRasterMime(bytes);
  if (!mime) return null;
  return { bytes, mime };
}

function imageBytes(image: unknown): Uint8Array | null {
  if (!image) return null;
  if (image instanceof Uint8Array) return image;
  if (image instanceof ArrayBuffer) return new Uint8Array(image);
  if (typeof image !== 'string') return null;
  const payload = image.trim().replace(/^data:image\/(?:jpeg|png|webp);base64,/i, '').replace(/\s+/g, '');
  if (!payload || payload.length > 12_000_000) return null;
  try {
    const binary = atob(payload);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
    return bytes;
  } catch {
    return null;
  }
}

function describeError(status: number, code: DescribeErrorCode, error: string, retryAfter?: number, reason?: string): Response {
  const headers: Record<string, string> = {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'no-referrer',
  };
  if (retryAfter) headers['retry-after'] = String(retryAfter);
  const payload: { error: string; code: DescribeErrorCode; reason?: string } = { error, code };
  if (reason) payload.reason = reason;
  return new Response(JSON.stringify(payload), { status, headers });
}
