import { describe, expect, it, vi } from 'vitest';
import worker, { wwwRedirect } from './worker';

describe('www to apex redirect', () => {
  it('returns 301 to the apex with the same path and query', () => {
    const response = wwwRedirect(new Request('https://www.vectraa.com/png-to-svg?x=1'));
    expect(response?.status).toBe(301);
    expect(response?.headers.get('location')).toBe('https://vectraa.com/png-to-svg?x=1');
  });

  it('forces https and keeps a trailing slash', () => {
    const response = wwwRedirect(new Request('http://www.vectraa.com/png-to-svg/?x=1&y=a%26b'));
    expect(response?.status).toBe(301);
    expect(response?.headers.get('location')).toBe('https://vectraa.com/png-to-svg/?x=1&y=a%26b');
  });

  it('does not redirect the apex or workers.dev preview hosts', () => {
    expect(wwwRedirect(new Request('https://vectraa.com/png-to-svg?x=1'))).toBeNull();
    expect(wwwRedirect(new Request('https://vectraa.04201012bd.workers.dev/png-to-svg?x=1'))).toBeNull();
    expect(wwwRedirect(new Request('http://127.0.0.1:8787/png-to-svg?x=1'))).toBeNull();
  });

  it('redirects before assets are fetched', async () => {
    const fetchAsset = vi.fn(async () => new Response('asset', { status: 200 }));
    const response = await worker.fetch(new Request('https://www.vectraa.com/png-to-svg?x=1'), {
      ASSETS: { fetch: fetchAsset },
    });

    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe('https://vectraa.com/png-to-svg?x=1');
    expect(fetchAsset).not.toHaveBeenCalled();
  });

  it('passes every other host through to assets unchanged', async () => {
    const incoming = new Request('https://vectraa.com/png-to-svg?x=1');
    const asset = new Response('page', {
      status: 200,
      headers: { 'content-security-policy': "default-src 'self'" },
    });
    const fetchAsset = vi.fn(async (request: Request) => {
      expect(request).toBe(incoming);
      return asset;
    });

    const response = await worker.fetch(incoming, { ASSETS: { fetch: fetchAsset } });
    expect(response).toBe(asset);
    expect(fetchAsset).toHaveBeenCalledOnce();
  });

  it('answers describe requests in the worker and leaves assets alone', async () => {
    const fetchAsset = vi.fn();
    const response = await worker.fetch(new Request('https://vectraa.com/api/describe', { method: 'POST', body: '{' }), {
      ASSETS: { fetch: fetchAsset },
    });
    expect(response.status).toBe(400);
    expect(fetchAsset).not.toHaveBeenCalled();
  });

  it('redirects a www describe request before generation', async () => {
    const fetchAsset = vi.fn();
    const response = await worker.fetch(new Request('https://www.vectraa.com/api/describe', { method: 'POST', body: '{}' }), {
      ASSETS: { fetch: fetchAsset },
    });
    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe('https://vectraa.com/api/describe');
    expect(fetchAsset).not.toHaveBeenCalled();
  });

  it('redirects http apex requests to https with the same path and query', async () => {
    const fetchAsset = vi.fn();
    const response = await worker.fetch(new Request('http://vectraa.com/jpg-to-vector?x=1'), { ASSETS: { fetch: fetchAsset } });
    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe('https://vectraa.com/jpg-to-vector?x=1');
    expect(fetchAsset).not.toHaveBeenCalled();
  });

  it('marks workers.dev preview responses noindex and leaves vectraa.com indexable', async () => {
    const fetchAsset = vi.fn(async () => new Response('page', { status: 200 }));
    const preview = await worker.fetch(new Request('https://vectraa.04201012bd.workers.dev/'), { ASSETS: { fetch: fetchAsset } });
    expect(preview.headers.get('x-robots-tag')).toBe('noindex');
    const live = await worker.fetch(new Request('https://vectraa.com/'), { ASSETS: { fetch: fetchAsset } });
    expect(live.headers.get('x-robots-tag')).toBeNull();
  });
});
