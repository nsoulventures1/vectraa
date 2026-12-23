import { describe, expect, it } from 'vitest';
import { searchQualityAndScale } from './search';

describe('quality and scale search', () => {
  it('lands at or under the byte target', async () => {
    const encode = async (quality: number, scale: number) => Math.round(80000 * quality * scale * scale);
    const result = await searchQualityAndScale(encode, 20 * 1024);
    expect(result.bytes).toBeLessThanOrEqual(20 * 1024);
    expect(result.bytes).toBeGreaterThan(18 * 1024);
  });

  it('raises a too-small file into a minimum range when it can', async () => {
    const encode = async (quality: number, scale: number) => Math.round(9000 * quality * scale * scale);
    const result = await searchQualityAndScale(encode, 20 * 1024, 10 * 1024);
    expect(result.bytes).toBeGreaterThanOrEqual(10 * 1024);
    expect(result.bytes).toBeLessThanOrEqual(20 * 1024);
  });
});
