import { describe, expect, it } from 'vitest';
import { allowDescribeDownload, decideExport } from './downloadGate';

describe('describe download gate', () => {
  it('lets every upload download through', () => {
    expect(decideExport({ origin: 'upload', freeGenerations: 0 })).toEqual({ proceed: true });
    expect(decideExport({ origin: 'upload', freeGenerations: 40 })).toEqual({ proceed: true });
  });

  it('keeps describe downloads free, including after the first drawing', () => {
    expect(allowDescribeDownload({ freeGenerations: 0 })).toEqual({ allowed: true });
    expect(allowDescribeDownload({ freeGenerations: 1 })).toEqual({ allowed: true });
    expect(decideExport({ origin: 'describe', freeGenerations: 1 })).toEqual({ proceed: true });
    expect(decideExport({ origin: 'describe', freeGenerations: 12 })).toEqual({ proceed: true });
  });
});
