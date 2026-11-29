import { describe, expect, it } from 'vitest';
import { compareRasterBuffers, rasterizeSvg } from './svgRaster';

describe('compareRasterBuffers', () => {
  it('treats knocked-out paper as background instead of black ink', () => {
    const background = { r: 255, g: 255, b: 255 };
    const navy = { r: 2, g: 22, b: 62 };
    const source = new ImageData(40, 40);
    for (let i = 0; i < source.data.length; i += 4) source.data[i + 3] = 0;
    for (let y = 10; y < 30; y += 1) {
      for (let x = 10; x < 30; x += 1) {
        const i = (y * 40 + x) * 4;
        source.data[i] = navy.r;
        source.data[i + 1] = navy.g;
        source.data[i + 2] = navy.b;
        source.data[i + 3] = 255;
      }
    }
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="40" height="40"><rect x="10" y="10" width="20" height="20" fill="rgb(2,22,62)"/></svg>';
    const rendered = rasterizeSvg(svg, 40, 40, background);
    const compared = compareRasterBuffers(source, rendered, background, [navy]);
    expect(compared.score).toBeGreaterThanOrEqual(90);
    expect(compared.warnings.join(' ')).not.toMatch(/Structural match is/);
  });
});
