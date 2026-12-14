import { describe, expect, it } from 'vitest';
import { createDescribeQuota, createMemoryDailyBucket, secondsUntilUtcMidnight, utcDay } from './quota';

describe('describe rate limit', () => {
  it('allows a few drawings per minute and then asks the caller to wait', async () => {
    let now = Date.parse('2026-12-14T12:00:00.000Z');
    const quota = createDescribeQuota({ now: () => now, perMinute: 3, perDay: 8, bucket: createMemoryDailyBucket() });

    expect(await quota.takeMinute('203.0.113.10')).toBe(true);
    expect(await quota.takeMinute('203.0.113.10')).toBe(true);
    expect(await quota.takeMinute('203.0.113.10')).toBe(true);
    expect(await quota.takeMinute('203.0.113.10')).toBe(false);
    expect(await quota.takeMinute('203.0.113.11')).toBe(true);

    now += 61_000;
    expect(await quota.takeMinute('203.0.113.10')).toBe(true);
  });

  it('caps a network address per UTC day and refunds a reserved drawing', async () => {
    let now = Date.parse('2026-12-14T12:00:00.000Z');
    const quota = createDescribeQuota({ now: () => now, perMinute: 100, perDay: 2, bucket: createMemoryDailyBucket() });

    const first = await quota.reserveDay('203.0.113.10');
    const second = await quota.reserveDay('203.0.113.10');
    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);
    expect((await quota.reserveDay('203.0.113.10')).ok).toBe(false);
    expect((await quota.reserveDay('198.51.100.4')).ok).toBe(true);

    if (first.ok) await quota.refundDay(first.token);
    expect((await quota.reserveDay('203.0.113.10')).ok).toBe(true);

    now = Date.parse('2026-12-15T00:00:01.000Z');
    expect(utcDay(now)).toBe('2026-12-15');
    expect((await quota.reserveDay('203.0.113.10')).ok).toBe(true);
    expect(secondsUntilUtcMidnight(now)).toBeGreaterThan(60);
  });
});
