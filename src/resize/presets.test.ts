import { describe, expect, it } from 'vitest';
import { RESIZE_PRESETS } from './presets';

describe('form presets', () => {
  it('keeps verified ranges and cites a source', () => {
    expect(RESIZE_PRESETS.length).toBeGreaterThanOrEqual(6);
    for (const preset of RESIZE_PRESETS) {
      expect(preset.minKb).toBeLessThan(preset.maxKb);
      expect(preset.source.length).toBeGreaterThan(12);
      expect(preset.note.length).toBeGreaterThan(20);
      expect(preset.verified).toBe(true);
    }
    expect(RESIZE_PRESETS.find((preset) => preset.id === 'ssc-signature')).toMatchObject({ minKb: 10, maxKb: 20 });
    expect(RESIZE_PRESETS.find((preset) => preset.id === 'ibps-photo')).toMatchObject({ minKb: 20, maxKb: 50, width: 200, height: 230 });
    expect(RESIZE_PRESETS.find((preset) => preset.id === 'neet-photo')?.width).toBeUndefined();
  });
});
