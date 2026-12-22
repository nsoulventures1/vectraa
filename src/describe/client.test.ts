import { afterEach, describe, expect, it, vi } from 'vitest';
import { DescribeLimitError, DescribeUnavailableError, requestDescribedImage } from './client';
import { DESCRIBE_MESSAGES } from './messages';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('describe image request', () => {
  it('treats a 503 as unavailable so the app can draw a fallback', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ error: DESCRIBE_MESSAGES.unavailable }), { status: 503 })));
    await expect(requestDescribedImage('a dragon', 'logo')).rejects.toBeInstanceOf(DescribeUnavailableError);
  });

  it('treats a network failure and a timeout as unavailable', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch'); }));
    await expect(requestDescribedImage('a dragon', 'logo')).rejects.toBeInstanceOf(DescribeUnavailableError);

    vi.stubGlobal('fetch', vi.fn(async () => { throw new DOMException('The operation was aborted.', 'TimeoutError'); }));
    await expect(requestDescribedImage('a dragon', 'logo')).rejects.toBeInstanceOf(DescribeUnavailableError);
  });

  it('keeps the per-visitor limit message on 429', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ error: DESCRIBE_MESSAGES.day }), { status: 429 })));
    await expect(requestDescribedImage('a dragon', 'logo')).rejects.toEqual(new DescribeLimitError(DESCRIBE_MESSAGES.day));
  });
});
