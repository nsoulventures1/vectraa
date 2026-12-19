import { describe, expect, it } from 'vitest';
import { cropDescribedRaster, flattenDescribedRaster, isBlankArtwork, type Raster } from './prepareArtwork';

function raster(width: number, height: number, paint: (x: number, y: number) => [number, number, number]): Raster {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const [r, g, b] = paint(x, y);
      const i = (y * width + x) * 4;
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
      data[i + 3] = 255;
    }
  }
  return { data, width, height };
}

describe('describe artwork prep', () => {
  it('treats a nearly white canvas as blank and a drawn mark as artwork', () => {
    const blank = raster(40, 40, () => [252, 252, 250]);
    const drawn = raster(40, 40, (x, y) => (x > 12 && x < 28 && y > 12 && y < 28 ? [20, 70, 140] : [255, 255, 255]));
    expect(isBlankArtwork(blank)).toBe(true);
    expect(isBlankArtwork(drawn)).toBe(false);
  });

  it('turns line art into black ink and crops the empty frame', () => {
    const source = raster(80, 80, (x, y) => (x > 30 && x < 50 && y > 34 && y < 46 ? [40, 40, 40] : [250, 250, 250]));
    const flat = flattenDescribedRaster(source, 'line-art');
    const cropped = cropDescribedRaster(flat);
    expect(cropped.width).toBeLessThan(source.width);
    expect(cropped.height).toBeLessThan(source.height);
    const center = ((Math.floor(cropped.height / 2) * cropped.width) + Math.floor(cropped.width / 2)) * 4;
    expect([...cropped.data.slice(center, center + 3)]).toEqual([16, 16, 16]);
    expect([...cropped.data.slice(0, 3)]).toEqual([255, 255, 255]);
  });

  it('snaps a shaded logo to a small solid palette and drops pale background noise', () => {
    const source = raster(80, 80, (x, y) => {
      if (x > 28 && x < 52 && y > 28 && y < 52) return x < 40 ? [30, 80, 150] : [48, 96, 162];
      return [248, 249, 247];
    });
    const flat = flattenDescribedRaster(source, 'logo');
    const colors = new Set<string>();
    for (let i = 0; i < flat.data.length; i += 4) colors.add(`${flat.data[i]},${flat.data[i + 1]},${flat.data[i + 2]}`);
    expect(colors.has('255,255,255')).toBe(true);
    expect(colors.size).toBeLessThanOrEqual(3);
    const cropped = cropDescribedRaster(flat);
    expect(cropped.width).toBeLessThan(70);
  });
});
