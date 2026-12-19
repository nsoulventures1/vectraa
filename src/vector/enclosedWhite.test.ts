import { describe, expect, it } from 'vitest';
import { vectorizeLogoHighFidelity } from './LogoVectorPipeline';
import { DEFAULT_OPTIONS } from './presets';
import { rasterizeSvg } from './svgRaster';

describe('enclosed white on a described stamp', () => {
  it('keeps the stamp face solid around the symbol', async () => {
    const width = 160;
    const height = 160;
    const data = new Uint8ClampedArray(width * height * 4);
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const i = (y * width + x) * 4;
        const d = Math.hypot(x - 80, y - 80);
        const heart = Math.hypot(x - 80, y - 74) < 22 || (y > 74 && y < 108 && Math.abs(x - 80) < (108 - y) * 0.7);
        if (d > 72) {
          data[i + 3] = 0;
          continue;
        }
        if (d > 64 || (d > 48 && d < 54)) {
          data[i] = 141;
          data[i + 1] = 25;
          data[i + 2] = 11;
        } else if (heart) {
          data[i] = 223;
          data[i + 1] = 31;
          data[i + 2] = 16;
        } else {
          data[i] = 255;
          data[i + 1] = 255;
          data[i + 2] = 255;
        }
        data[i + 3] = 255;
      }
    }
    const source = new ImageData(data, width, height);
    const result = await vectorizeLogoHighFidelity(source, { ...DEFAULT_OPTIONS.logo, colors: 4, keepEnclosedWhite: true });
    expect(result.svg).not.toMatch(/stroke="rgb\(255,255,255\)"/);
    const rendered = rasterizeSvg(result.svg, width, height, { r: 29, g: 78, b: 137 });
    const face = (40 * width + 80) * 4;
    const symbol = (80 * width + 80) * 4;
    expect(rendered[face]).toBeGreaterThan(240);
    expect(rendered[face + 1]).toBeGreaterThan(240);
    expect(rendered[face + 2]).toBeGreaterThan(240);
    expect(rendered[symbol]).toBeGreaterThan(180);
    expect(rendered[symbol + 2]).toBeLessThan(80);
  });
});
