import { detectRasterMime } from '../vector/fileSignature';
import { MODAL_PROMPT_LIMIT } from './prompt';

export const MODAL_DESCRIBE_WIDTH = 1024;
export const MODAL_DESCRIBE_HEIGHT = 1024;
export const MODAL_DESCRIBE_STEPS = 4;
export const MODAL_DESCRIBE_TIMEOUT_MS = 60_000;

const MAX_REDIRECTS = 4;
const MAX_IMAGE_BYTES = 8_000_000;

export type ModalDescribeConfig = {
  url: string;
  token: string;
  fetch?: typeof fetch;
  timeoutMs?: number;
};

export type ModalImage = {
  bytes: Uint8Array;
  mime: 'image/jpeg' | 'image/png' | 'image/webp';
};

/** True only when both the Modal URL and the secret token are present. */
export function modalDescribeReady(url: string | undefined, token: string | undefined): boolean {
  return Boolean(url?.trim() && token?.trim());
}

export function modalGenerateUrl(base: string): string | null {
  try {
    const url = new URL(base.trim());
    if (url.protocol !== 'https:') return null;
    const path = url.pathname.replace(/\/+$/, '');
    url.pathname = path.endsWith('/generate') ? path : `${path}/generate`;
    url.search = '';
    url.hash = '';
    return url.toString();
  } catch {
    return null;
  }
}

/**
 * Ask the Modal FLUX server for one PNG. Any failure returns null so the caller
 * can fall back without showing the visitor a Modal error.
 */
export async function requestModalImage(config: ModalDescribeConfig, prompt: string): Promise<ModalImage | null> {
  const token = config.token.trim();
  const start = modalGenerateUrl(config.url);
  if (!token || !start || !prompt || prompt.length > MODAL_PROMPT_LIMIT) {
    console.warn(JSON.stringify({ event: 'describe_modal_fallback', reason: 'unconfigured' }));
    return null;
  }

  const timeoutMs = config.timeoutMs ?? MODAL_DESCRIBE_TIMEOUT_MS;
  const fetcher = config.fetch ?? fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    let current = start;
    let method: 'POST' | 'GET' = 'POST';
    for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
      const response = await fetcher(current, {
        method,
        headers: {
          authorization: `Bearer ${token}`,
          accept: 'image/png,application/json',
          ...(method === 'POST' ? { 'content-type': 'application/json' } : {}),
        },
        body: method === 'POST'
          ? JSON.stringify({
            prompt,
            width: MODAL_DESCRIBE_WIDTH,
            height: MODAL_DESCRIBE_HEIGHT,
            steps: MODAL_DESCRIBE_STEPS,
          })
          : undefined,
        redirect: 'manual',
        signal: controller.signal,
      });

      if (response.status === 303 || response.status === 302 || response.status === 301) {
        const next = redirectTarget(current, response.headers.get('location'));
        if (!next) {
          console.warn(JSON.stringify({ event: 'describe_modal_fallback', reason: 'bad_redirect' }));
          return null;
        }
        current = next;
        method = 'GET';
        continue;
      }

      if (!response.ok) {
        console.warn(JSON.stringify({ event: 'describe_modal_fallback', reason: 'http', status: response.status }));
        return null;
      }

      const bytes = new Uint8Array(await response.arrayBuffer());
      if (bytes.byteLength === 0 || bytes.byteLength > MAX_IMAGE_BYTES) {
        console.warn(JSON.stringify({ event: 'describe_modal_fallback', reason: 'image_unreadable' }));
        return null;
      }
      const mime = detectRasterMime(bytes);
      if (!mime) {
        console.warn(JSON.stringify({ event: 'describe_modal_fallback', reason: 'image_unreadable' }));
        return null;
      }
      return { bytes, mime };
    }
    console.warn(JSON.stringify({ event: 'describe_modal_fallback', reason: 'too_many_redirects' }));
    return null;
  } catch (err) {
    const timedOut = err instanceof Error && (err.name === 'AbortError' || err.name === 'TimeoutError');
    console.warn(JSON.stringify({ event: 'describe_modal_fallback', reason: timedOut ? 'timeout' : 'network' }));
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function redirectTarget(current: string, location: string | null): string | null {
  if (!location) return null;
  try {
    const next = new URL(location, current);
    if (next.protocol !== 'https:') return null;
    return next.toString();
  } catch {
    return null;
  }
}
