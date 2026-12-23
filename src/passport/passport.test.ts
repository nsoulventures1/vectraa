import { describe, expect, it } from 'vitest';
import { replacePlainBackground } from './background';
import { clampOffset, cropSourceRect } from './crop';
import { pixelsFor, passportSpec } from './specs';
import { sheetSlots } from './sheet';

describe('passport photo', () => {
  it('sizes India and US photos at 300 dpi', () => {
    expect(pixelsFor(passportSpec('india'))).toEqual({ width: 413, height: 531 });
    expect(pixelsFor(passportSpec('us'))).toEqual({ width: 600, height: 600 });
    expect(pixelsFor(passportSpec('canada'))).toEqual({ width: 591, height: 827 });
  });

  it('maps the crop frame back to the source image', () => {
    const rect = cropSourceRect({ imageWidth: 1000, imageHeight: 800, frameWidth: 350, frameHeight: 450, zoom: 1, offsetX: 0, offsetY: 0 });
    expect(rect.width / rect.height).toBeCloseTo(350 / 450, 5);
    expect(rect.x).toBeGreaterThanOrEqual(0);
    const clamped = clampOffset({ imageWidth: 1000, imageHeight: 800, frameWidth: 350, frameHeight: 450, zoom: 1, offsetX: 999, offsetY: 0 });
    expect(clamped.offsetX).toBeLessThan(999);
  });

  it('turns a plain edge background white and leaves the centre', () => {
    const width = 8;
    const height = 8;
    const data = new Uint8ClampedArray(width * height * 4);
    for (let i = 0; i < width * height; i += 1) {
      data[i * 4] = 240;
      data[i * 4 + 1] = 240;
      data[i * 4 + 2] = 240;
      data[i * 4 + 3] = 255;
    }
    data[(3 * width + 3) * 4] = 20;
    data[(3 * width + 3) * 4 + 1] = 20;
    data[(3 * width + 3) * 4 + 2] = 20;
    replacePlainBackground(data, width, height);
    expect(data[0]).toBe(255);
    expect(data[(3 * width + 3) * 4]).toBe(20);
  });

  it('fits several 35 by 45 mm photos on a 6 by 4 inch sheet', () => {
    const photo = pixelsFor(passportSpec('india'));
    const sheet = sheetSlots(photo.width, photo.height);
    expect(sheet.width).toBe(1800);
    expect(sheet.height).toBe(1200);
    expect(sheet.slots.length).toBeGreaterThanOrEqual(6);
  });
});
