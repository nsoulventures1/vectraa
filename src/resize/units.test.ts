import { describe, expect, it } from 'vitest';
import { bytesToKb, formatKb, kbToBytes, lengthToPixels } from './units';

describe('KB units', () => {
  it('counts 1 KB as 1024 bytes', () => {
    expect(kbToBytes(20)).toBe(20480);
    expect(bytesToKb(20480)).toBe(20);
    expect(formatKb(20480)).toBe('20.0 KB');
  });

  it('converts centimetres at a chosen DPI', () => {
    expect(lengthToPixels(2.54, 'cm', 100)).toBe(100);
    expect(lengthToPixels(25.4, 'mm', 100)).toBe(100);
    expect(lengthToPixels(200, 'px', 300)).toBe(200);
  });
});
