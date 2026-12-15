import { describe, expect, it } from 'vitest';
import { DESCRIBE_USAGE_KEY, readDescribeGenerations, recordDescribeGeneration } from './usage';

function memoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
    dump: () => [...values.entries()],
  };
}

describe('describe generation count', () => {
  it('stores only the count, ready for a later paywall', () => {
    const storage = memoryStorage();
    expect(readDescribeGenerations(storage)).toBe(0);
    expect(recordDescribeGeneration(storage)).toBe(1);
    expect(recordDescribeGeneration(storage)).toBe(2);
    expect(readDescribeGenerations(storage)).toBe(2);
    const saved = storage.dump();
    expect(saved).toEqual([[DESCRIBE_USAGE_KEY, JSON.stringify({ freeGenerations: 2 })]]);
    expect(saved[0]?.[1]).not.toContain('logo');
  });

  it('ignores a corrupted value', () => {
    const storage = memoryStorage();
    storage.setItem(DESCRIBE_USAGE_KEY, '{');
    expect(readDescribeGenerations(storage)).toBe(0);
  });
});
