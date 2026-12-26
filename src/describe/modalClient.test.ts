import { describe, expect, it, vi } from 'vitest';
import { modalDescribeReady, modalGenerateUrl, requestModalImage } from './modalClient';

const PNG = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='), (char) => char.charCodeAt(0));
const BASE = 'https://nsoulventures1--vectraa-describe-describe-web.us-east.modal.run';

describe('modal describe client', () => {
  it('builds the generate URL and requires both the address and the token', () => {
    expect(modalGenerateUrl(BASE)).toBe(`${BASE}/generate`);
    expect(modalGenerateUrl(`${BASE}/`)).toBe(`${BASE}/generate`);
    expect(modalGenerateUrl('http://example.com')).toBeNull();
    expect(modalDescribeReady(BASE, 'secret')).toBe(true);
    expect(modalDescribeReady(BASE, '')).toBe(false);
    expect(modalDescribeReady(BASE, undefined)).toBe(false);
  });

  it('posts a 1024 image at 4 steps and returns the PNG', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      expect(String(input)).toBe(`${BASE}/generate`);
      expect(init?.method).toBe('POST');
      expect(new Headers(init?.headers).get('authorization')).toBe('Bearer test-token');
      expect(JSON.parse(String(init?.body))).toEqual({
        prompt: 'a single red car, centered, flat vector, simple shapes, plain white background, no shadow, nothing else',
        width: 1024,
        height: 1024,
        steps: 4,
      });
      return new Response(PNG, { status: 200, headers: { 'content-type': 'image/png', 'x-seed': '7' } });
    });

    const image = await requestModalImage({ url: BASE, token: 'test-token', fetch: fetchMock as typeof fetch }, 'a single red car, centered, flat vector, simple shapes, plain white background, no shadow, nothing else');
    expect(image?.mime).toBe('image/png');
    expect(image?.bytes.byteLength).toBe(PNG.byteLength);
  });

  it('follows a 303 poll with GET and keeps the Authorization header', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith('/generate')) {
        return new Response(null, { status: 303, headers: { location: `${BASE}/poll/abc` } });
      }
      expect(url).toBe(`${BASE}/poll/abc`);
      expect(init?.method).toBe('GET');
      expect(init?.body).toBeUndefined();
      expect(new Headers(init?.headers).get('authorization')).toBe('Bearer test-token');
      return new Response(PNG, { status: 200, headers: { 'content-type': 'image/png' } });
    });

    const image = await requestModalImage({ url: BASE, token: 'test-token', fetch: fetchMock as typeof fetch }, 'a red car');
    expect(image?.mime).toBe('image/png');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('returns null for auth, limit, and generation errors without throwing', async () => {
    for (const status of [401, 413, 422, 429, 500]) {
      const fetchMock = vi.fn(async () => new Response(JSON.stringify({ detail: 'nope' }), { status, headers: { 'content-type': 'application/json' } }));
      await expect(requestModalImage({ url: BASE, token: 'test-token', fetch: fetchMock as typeof fetch }, 'a red car')).resolves.toBeNull();
    }
  });

  it('returns null when the request times out', async () => {
    const fetchMock = vi.fn((_input: RequestInfo | URL, init?: RequestInit) => new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' })));
    }));
    await expect(requestModalImage({
      url: BASE,
      token: 'test-token',
      fetch: fetchMock as typeof fetch,
      timeoutMs: 20,
    }, 'a red car')).resolves.toBeNull();
  });
});
