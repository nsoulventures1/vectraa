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

  it('keeps a pale separator between flat colour petals', async () => {
    const width = 120;
    const height = 80;
    const data = new Uint8ClampedArray(width * height * 4);
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const i = (y * width + x) * 4;
        const left = x > 12 && x < 54 && y > 16 && y < 64;
        const right = x > 66 && x < 108 && y > 16 && y < 64;
        const gap = x >= 54 && x <= 66 && y > 16 && y < 64;
        if (left || right) {
          data[i] = 73;
          data[i + 1] = 153;
          data[i + 2] = 222;
          data[i + 3] = 255;
        } else if (gap) {
          data[i] = 235;
          data[i + 1] = 227;
          data[i + 2] = 172;
          data[i + 3] = 255;
        } else {
          data[i + 3] = 0;
        }
      }
    }
    const source = new ImageData(data, width, height);
    const result = await vectorizeLogoHighFidelity(source, { ...DEFAULT_OPTIONS.logo, colors: 10, keepEnclosedWhite: true });
    const rendered = rasterizeSvg(result.svg, width, height, { r: 29, g: 78, b: 137 });
    const gap = (40 * width + 60) * 4;
    expect(rendered[gap]).toBeGreaterThan(180);
    expect(rendered[gap + 1]).toBeGreaterThan(170);
    expect(rendered[gap + 2]).toBeGreaterThan(120);
    expect(rendered[gap + 2]).toBeLessThan(210);
  });

  it('still drops a pale lighting tint that belongs to a darker fill', async () => {
    const width = 80;
    const height = 48;
    const data = new Uint8ClampedArray(width * height * 4);
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const i = (y * width + x) * 4;
        if (x > 12 && x < 68 && y > 10 && y < 38) {
          const tint = y > 30;
          data[i] = tint ? 240 : 200;
          data[i + 1] = tint ? 215 : 170;
          data[i + 2] = tint ? 190 : 130;
          data[i + 3] = 255;
        } else {
          data[i + 3] = 0;
        }
      }
    }
    const source = new ImageData(data, width, height);
    const result = await vectorizeLogoHighFidelity(source, { ...DEFAULT_OPTIONS.logo, colors: 10, keepEnclosedWhite: true });
    const rendered = rasterizeSvg(result.svg, width, height, { r: 29, g: 78, b: 137 });
    const fill = (20 * width + 40) * 4;
    const tint = (34 * width + 40) * 4;
    expect(rendered[tint]).toBeLessThan(220);
    expect(Math.abs(rendered[fill] - rendered[tint])).toBeLessThan(24);
    expect(Math.abs(rendered[fill + 1] - rendered[tint + 1])).toBeLessThan(24);
    expect(rendered[tint + 2]).toBeGreaterThan(80);
  });
});
