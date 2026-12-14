import { DESCRIBE_LIMITS } from './messages';

export type MinuteLimiter = {
  take(key: string): Promise<boolean>;
};

export type DailyBucket = {
  read(key: string): Promise<number>;
  write(key: string, count: number, ttlSeconds: number): Promise<void>;
};

export type RateLimitBinding = {
  limit(options: { key: string }): Promise<{ success: boolean }>;
};

export type DescribeQuota = {
  takeMinute(clientKey: string): Promise<boolean>;
  reserveDay(clientKey: string): Promise<{ ok: true; token: string } | { ok: false }>;
  refundDay(token: string): Promise<void>;
};

export function utcDay(now: number): string {
  return new Date(now).toISOString().slice(0, 10);
}

export function secondsUntilUtcMidnight(now: number): number {
  const date = new Date(now);
  const next = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + 1);
  return Math.max(60, Math.ceil((next - now) / 1000));
}

export async function hashClientKey(clientKey: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`vectraa-describe:${clientKey}`));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('').slice(0, 32);
}

export function createMemoryMinuteLimiter(limit: number, now: () => number): MinuteLimiter {
  const hits = new Map<string, number[]>();
  return {
    async take(key) {
      const timestamp = now();
      const recent = (hits.get(key) ?? []).filter((hit) => timestamp - hit < 60_000);
      if (recent.length >= limit) {
        hits.set(key, recent);
        return false;
      }
      recent.push(timestamp);
      hits.set(key, recent);
      return true;
    },
  };
}

export function createMemoryDailyBucket(): DailyBucket {
  const store = new Map<string, number>();
  return {
    async read(key) {
      return store.get(key) ?? 0;
    },
    async write(key, count) {
      store.set(key, count);
    },
  };
}

/** Best-effort daily counter at the Cloudflare location. The in-isolate bucket is layered on top. */
export function createCacheDailyBucket(): DailyBucket {
  return {
    async read(key) {
      try {
        const cache = workerCache();
        if (!cache) return 0;
        const response = await cache.match(quotaRequest(key));
        if (!response) return 0;
        const value = Number(await response.text());
        return Number.isFinite(value) && value > 0 ? value : 0;
      } catch {
        return 0;
      }
    },
    async write(key, count, ttlSeconds) {
      try {
        const cache = workerCache();
        if (!cache) return;
        await cache.put(
          quotaRequest(key),
          new Response(String(count), { headers: { 'cache-control': `max-age=${Math.max(60, ttlSeconds)}` } }),
        );
      } catch {
        // The in-isolate counter still applies when the cache is unavailable.
      }
    },
  };
}

export function createTieredDailyBucket(persistent: DailyBucket): DailyBucket {
  const memory = createMemoryDailyBucket();
  return {
    async read(key) {
      const [local, stored] = await Promise.all([memory.read(key), persistent.read(key)]);
      return Math.max(local, stored);
    },
    async write(key, count, ttlSeconds) {
      await memory.write(key, count, ttlSeconds);
      await persistent.write(key, count, ttlSeconds);
    },
  };
}

export function bindingMinuteLimiter(binding: RateLimitBinding): MinuteLimiter {
  return {
    async take(key) {
      const result = await binding.limit({ key });
      return result.success;
    },
  };
}

export function createDescribeQuota(options: {
  now?: () => number;
  perMinute?: number;
  perDay?: number;
  minute?: MinuteLimiter;
  bucket?: DailyBucket;
} = {}): DescribeQuota {
  const now = options.now ?? Date.now;
  const perDay = options.perDay ?? DESCRIBE_LIMITS.perDay;
  const minute = options.minute ?? createMemoryMinuteLimiter(options.perMinute ?? DESCRIBE_LIMITS.perMinute, now);
  const bucket = options.bucket ?? createMemoryDailyBucket();

  return {
    async takeMinute(clientKey) {
      return minute.take(await hashClientKey(clientKey));
    },
    async reserveDay(clientKey) {
      const token = `${utcDay(now())}:${await hashClientKey(clientKey)}`;
      const count = await bucket.read(token);
      if (count >= perDay) return { ok: false };
      await bucket.write(token, count + 1, secondsUntilUtcMidnight(now()));
      return { ok: true, token };
    },
    async refundDay(token) {
      const count = await bucket.read(token);
      await bucket.write(token, Math.max(0, count - 1), secondsUntilUtcMidnight(now()));
    },
  };
}

function workerCache(): Cache | undefined {
  const caches = (globalThis as { caches?: { default?: Cache } }).caches;
  return caches?.default;
}

function quotaRequest(key: string): Request {
  return new Request(`https://vectraa.describe/quota/${key}`);
}
