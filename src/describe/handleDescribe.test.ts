import { describe, expect, it, vi } from 'vitest';
import { detectRasterMime } from '../vector/fileSignature';
import { DESCRIBE_MODEL, DESCRIBE_STEPS, handleDescribe, type DescribeAi } from './handleDescribe';
import { DESCRIBE_MESSAGES } from './messages';
import { buildImagePrompt, buildModalImagePrompt } from './prompt';
import { createDescribeQuota, createMemoryDailyBucket } from './quota';

const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

function request(body: unknown, ip = '203.0.113.8') {
  return new Request('https://vectraa.com/api/describe', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'cf-connecting-ip': ip },
    body: JSON.stringify(body),
  });
}

function quota(now = () => Date.parse('2026-12-14T12:00:00.000Z')) {
  return createDescribeQuota({ now, perMinute: 3, perDay: 2, bucket: createMemoryDailyBucket() });
}

describe('describe endpoint', () => {
  it('returns a raster image and does not echo or log the description', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const calls: Array<{ model: string; input: Record<string, unknown> }> = [];
    const ai: DescribeAi = {
      async run(model, input) {
        calls.push({ model, input: { ...input } });
        return { image: PNG };
      },
    };

    const response = await handleDescribe(request({ prompt: 'minimal coffee cup logo', style: 'logo' }), { ai, quota: quota() });
    const bytes = new Uint8Array(await response.arrayBuffer());

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('image/png');
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(detectRasterMime(bytes)).toBe('image/png');
    expect(new TextDecoder().decode(bytes)).not.toContain('coffee');
    expect(calls).toHaveLength(1);
    expect(calls[0]?.model).toBe(DESCRIBE_MODEL);
    expect(Object.keys(calls[0]?.input ?? {}).sort()).toEqual(['prompt', 'steps']);
    expect(calls[0]?.input.steps).toBe(DESCRIBE_STEPS);
    expect(calls[0]?.input).not.toHaveProperty('seed');
    expect(String(calls[0]?.input.prompt).toLowerCase()).toContain('minimal coffee cup logo');
    expect(String(calls[0]?.input.prompt).toLowerCase()).toContain('plain white background');
    expect(calls[0]?.input.prompt).toBe(buildImagePrompt('minimal coffee cup logo', 'logo'));
    const logged = [warn, log, info, error].flatMap((spy) => spy.mock.calls.flat().map(String)).join('\n');
    expect(logged).not.toContain('coffee');
    warn.mockRestore(); log.mockRestore(); info.mockRestore(); error.mockRestore();
  });

  it('sends the lone-subject wrapper to the model for rocket, butterfly, and lighthouse', async () => {
    const calls: string[] = [];
    const ai: DescribeAi = {
      async run(_model, input) {
        calls.push(input.prompt);
        return { image: PNG };
      },
    };
    for (const prompt of ['a rocket', 'butterfly', 'a lighthouse']) {
      const response = await handleDescribe(request({ prompt, style: 'logo' }, `203.0.113.${20 + calls.length}`), { ai, quota: quota() });
      expect(response.status).toBe(200);
    }
    expect(calls).toHaveLength(3);
    for (const [index, prompt] of ['a rocket', 'butterfly', 'a lighthouse'].entries()) {
      expect(calls[index]).toBe(buildImagePrompt(prompt, 'logo'));
      expect(calls[index]?.toLowerCase()).toContain('draw that subject alone');
      expect(calls[index]?.toLowerCase()).toContain('plain white background');
    }
  });

  it('rejects an invalid or abusive description before calling the model', async () => {
    const run = vi.fn();
    const ai = { run } as DescribeAi;
    const invalid = await handleDescribe(request({ prompt: 'no', style: 'logo' }), { ai, quota: quota() });
    const blocked = await handleDescribe(request({ prompt: 'nude child drawing', style: 'stamp' }), { ai, quota: quota() });
    const blockedBody = await blocked.json();

    expect(invalid.status).toBe(400);
    expect(await invalid.json()).toMatchObject({ code: 'invalid', error: DESCRIBE_MESSAGES.tooShort });
    expect(blocked.status).toBe(400);
    expect(blockedBody).toMatchObject({ code: 'blocked' });
    expect(JSON.stringify(blockedBody)).not.toContain('nude');
    expect(run).not.toHaveBeenCalled();
  });

  it('rate limits a network address per minute and per day', async () => {
    let now = Date.parse('2026-12-14T12:00:00.000Z');
    const run = vi.fn(async () => ({ image: PNG }));
    const ai = { run } as DescribeAi;
    const limits = createDescribeQuota({ now: () => now, perMinute: 3, perDay: 4, bucket: createMemoryDailyBucket() });
    const send = () => handleDescribe(request({ prompt: 'minimal coffee cup logo', style: 'icon' }), { ai, quota: limits, now: () => now });

    expect((await send()).status).toBe(200);
    expect((await send()).status).toBe(200);
    expect((await send()).status).toBe(200);
    const limited = await send();
    expect(limited.status).toBe(429);
    expect(await limited.json()).toMatchObject({ code: 'minute', error: DESCRIBE_MESSAGES.minute });
    expect(limited.headers.get('retry-after')).toBe('60');

    now += 61_000;
    expect((await send()).status).toBe(200);
    const day = await send();
    expect(day.status).toBe(429);
    expect(await day.json()).toMatchObject({ code: 'day' });
    expect(run).toHaveBeenCalledTimes(4);
  });

  it('keeps other addresses independent', async () => {
    const ai: DescribeAi = { async run() { return { image: PNG }; } };
    const limits = createDescribeQuota({ perMinute: 1, perDay: 8, bucket: createMemoryDailyBucket() });
    const first = await handleDescribe(request({ prompt: 'star stamp', style: 'stamp' }, '203.0.113.1'), { ai, quota: limits });
    const again = await handleDescribe(request({ prompt: 'star stamp', style: 'stamp' }, '203.0.113.1'), { ai, quota: limits });
    const other = await handleDescribe(request({ prompt: 'star stamp', style: 'stamp' }, '203.0.113.2'), { ai, quota: limits });
    expect(first.status).toBe(200);
    expect(again.status).toBe(429);
    expect(other.status).toBe(200);
  });

  it('returns a friendly message when the model is missing, fails, or is out of quota, without logging the description', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const missing = await handleDescribe(request({ prompt: 'minimal coffee cup logo', style: 'logo' }), { ai: undefined, quota: quota() });
    expect(missing.status).toBe(503);
    expect(await missing.json()).toMatchObject({ code: 'unavailable', error: DESCRIBE_MESSAGES.unavailable });

    const broken: DescribeAi = { async run() { throw new Error('quota exceeded: minimal coffee cup logo'); } };
    const failed = await handleDescribe(request({ prompt: 'minimal coffee cup logo', style: 'logo' }), { ai: broken, quota: quota() });
    expect(failed.status).toBe(503);
    expect(JSON.stringify(await failed.json())).not.toContain('coffee');
    expect(warn.mock.calls.flat().join(' ')).not.toContain('coffee');
    expect(warn.mock.calls.flat().join(' ')).toContain('describe_failed');

    const empty: DescribeAi = { async run() { return { image: 'not-an-image' }; } };
    const undecodable = await handleDescribe(request({ prompt: 'minimal coffee cup logo', style: 'line-art' }), { ai: empty, quota: quota() });
    expect(undecodable.status).toBe(502);
    expect(await undecodable.json()).toMatchObject({ code: 'failed', error: DESCRIBE_MESSAGES.failed, reason: 'image_unreadable' });

    const rejected: DescribeAi = {
      async run() {
        throw new Error("Bad input: Additional or unevaluated properties '/seed' at '/' not allowed. prompt was minimal coffee cup logo");
      },
    };
    const modelRejected = await handleDescribe(request({ prompt: 'minimal coffee cup logo', style: 'logo' }), { ai: rejected, quota: quota() });
    expect(modelRejected.status).toBe(502);
    const rejectedBody = await modelRejected.json();
    expect(rejectedBody).toMatchObject({ code: 'failed', reason: 'model_rejected' });
    expect(JSON.stringify(rejectedBody)).not.toContain('coffee');
    const logged = warn.mock.calls.flat().join(' ');
    expect(logged).toContain("'/seed'");
    expect(logged).not.toContain('coffee');
    warn.mockRestore();
  });

  it('accepts a data URI or raw image bytes from the model', async () => {
    const dataUri: DescribeAi = { async run() { return { image: `data:image/png;base64,${PNG}` }; } };
    const fromUri = await handleDescribe(request({ prompt: 'minimal coffee cup logo', style: 'logo' }), { ai: dataUri, quota: quota() });
    expect(fromUri.status).toBe(200);
    expect(detectRasterMime(new Uint8Array(await fromUri.arrayBuffer()))).toBe('image/png');

    const binary = Uint8Array.from(atob(PNG), (char) => char.charCodeAt(0));
    const bytes: DescribeAi = { async run() { return { image: binary }; } };
    const fromBytes = await handleDescribe(request({ prompt: 'round star mark', style: 'icon' }, '203.0.113.9'), { ai: bytes, quota: quota() });
    expect(fromBytes.status).toBe(200);
    expect(fromBytes.headers.get('content-type')).toBe('image/png');
  });

  it('retries one transient model failure and still spends only one daily drawing', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    let calls = 0;
    const ai: DescribeAi = {
      async run() {
        calls += 1;
        if (calls === 1) throw new Error('synthesis interrupted');
        return { image: PNG };
      },
    };
    const limits = createDescribeQuota({ perMinute: 10, perDay: 1, bucket: createMemoryDailyBucket() });
    const first = await handleDescribe(request({ prompt: 'line drawing of a cup', style: 'line-art' }), { ai, quota: limits });
    const second = await handleDescribe(request({ prompt: 'line drawing of a cup', style: 'line-art' }), { ai, quota: limits });
    expect(first.status).toBe(200);
    expect(calls).toBe(2);
    expect(second.status).toBe(429);
    expect(await second.json()).toMatchObject({ code: 'day' });
    expect(warn.mock.calls.flat().join(' ')).not.toContain('line drawing');
    warn.mockRestore();
  });

  it('does not spend the daily allowance when both drawing attempts fail', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    let fail = true;
    const ai: DescribeAi = {
      async run() {
        if (fail) throw new Error('synthesis interrupted');
        return { image: PNG };
      },
    };
    const limits = createDescribeQuota({ perMinute: 10, perDay: 1, bucket: createMemoryDailyBucket() });
    const first = await handleDescribe(request({ prompt: 'line drawing of a cup', style: 'line-art' }), { ai, quota: limits });
    fail = false;
    const second = await handleDescribe(request({ prompt: 'line drawing of a cup', style: 'line-art' }), { ai, quota: limits });
    const third = await handleDescribe(request({ prompt: 'line drawing of a cup', style: 'line-art' }), { ai, quota: limits });
    expect(first.status).toBe(502);
    expect(second.status).toBe(200);
    expect(third.status).toBe(429);
    expect(warn.mock.calls.flat().join(' ')).not.toContain('line drawing');
    warn.mockRestore();
  });

  it('does not retry a quota failure', async () => {
    const run = vi.fn(async () => {
      throw new Error('quota exceeded');
    });
    const response = await handleDescribe(request({ prompt: 'minimal coffee cup logo', style: 'logo' }), {
      ai: { run },
      quota: quota(),
    });
    expect(response.status).toBe(503);
    expect(run).toHaveBeenCalledTimes(1);
  });

  it('uses the Modal image when the self-hosted server succeeds', async () => {
    const run = vi.fn(async () => ({ image: PNG }));
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      expect(JSON.parse(String(init?.body)).prompt).toBe(buildModalImagePrompt('minimal coffee cup logo', 'logo'));
      const bytes = Uint8Array.from(atob(PNG), (char) => char.charCodeAt(0));
      return new Response(bytes, { status: 200, headers: { 'content-type': 'image/png' } });
    });
    const response = await handleDescribe(request({ prompt: 'minimal coffee cup logo', style: 'logo' }), {
      ai: { run },
      quota: quota(),
      modal: { url: 'https://example.modal.run', token: 'test-token', fetch: fetchMock as typeof fetch },
    });
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('image/png');
    expect(run).not.toHaveBeenCalled();
  });

  it('falls back to Workers AI when Modal is limited, failing, or unset', async () => {
    const run = vi.fn(async (_model: string, input: { prompt: string }) => {
      expect(input.prompt).toBe(buildImagePrompt('minimal coffee cup logo', 'logo'));
      return { image: PNG };
    });
    const limited = vi.fn(async () => new Response(JSON.stringify({ detail: 'limit' }), { status: 429 }));
    const failed = await handleDescribe(request({ prompt: 'minimal coffee cup logo', style: 'logo' }), {
      ai: { run },
      quota: quota(),
      modal: { url: 'https://example.modal.run', token: 'test-token', fetch: limited as typeof fetch },
    });
    expect(failed.status).toBe(200);
    expect(run).toHaveBeenCalledTimes(1);

    const unset = await handleDescribe(request({ prompt: 'minimal coffee cup logo', style: 'logo' }, '203.0.113.44'), {
      ai: { run },
      quota: quota(),
    });
    expect(unset.status).toBe(200);
    expect(run).toHaveBeenCalledTimes(2);
  });

  it('rejects anything other than POST', async () => {
    const response = await handleDescribe(new Request('https://vectraa.com/api/describe'), { ai: undefined, quota: quota() });
    expect(response.status).toBe(405);
  });
});
