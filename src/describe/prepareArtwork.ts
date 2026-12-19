import type { DescribeStyle } from './styles';

export type Raster = {
  data: Uint8ClampedArray;
  width: number;
  height: number;
};

const BLANK_FRACTION = 0.004;

/** True when the drawing is essentially an empty white canvas. */
export function isBlankArtwork(raster: Raster): boolean {
  let ink = 0;
  const pixels = raster.width * raster.height;
  for (let i = 0; i < raster.data.length; i += 4) {
    if (!isNearWhite(raster.data[i], raster.data[i + 1], raster.data[i + 2])) ink += 1;
  }
  return pixels === 0 || ink / pixels < BLANK_FRACTION;
}

/**
 * Flatten a generated drawing so the tracer sees solid ink on white.
 * Line art becomes pure black and white. Other styles snap to a small palette.
 */
export function flattenDescribedRaster(raster: Raster, style: DescribeStyle): Raster {
  const data = new Uint8ClampedArray(raster.data);
  if (style === 'line-art') {
    for (let i = 0; i < data.length; i += 4) {
      const dark = luminance(data[i], data[i + 1], data[i + 2]) < 168;
      const value = dark ? 16 : 255;
      data[i] = value;
      data[i + 1] = value;
      data[i + 2] = value;
      data[i + 3] = 255;
    }
    return { data, width: raster.width, height: raster.height };
  }

  for (let i = 0; i < data.length; i += 4) {
    if (isNearWhite(data[i], data[i + 1], data[i + 2])) {
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
    }
    data[i + 3] = 255;
  }
  const palette = buildPalette(data, style === 'stamp' ? 4 : 6);
  if (palette.length === 0) return { data, width: raster.width, height: raster.height };
  for (let i = 0; i < data.length; i += 4) {
    if (data[i] === 255 && data[i + 1] === 255 && data[i + 2] === 255) continue;
    const snapped = nearest(palette, data[i], data[i + 1], data[i + 2]);
    data[i] = snapped[0];
    data[i + 1] = snapped[1];
    data[i + 2] = snapped[2];
  }
  return { data, width: raster.width, height: raster.height };
}

/** Crop away the empty white frame so the subject fills the traced image. */
export function cropDescribedRaster(raster: Raster): Raster {
  let minX = raster.width;
  let minY = raster.height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < raster.height; y += 1) {
    for (let x = 0; x < raster.width; x += 1) {
      const i = (y * raster.width + x) * 4;
      if (raster.data[i] === 255 && raster.data[i + 1] === 255 && raster.data[i + 2] === 255) continue;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
  if (maxX < minX || maxY < minY) return raster;
  const pad = Math.max(16, Math.round(Math.max(maxX - minX + 1, maxY - minY + 1) * 0.08));
  const left = Math.max(0, minX - pad);
  const top = Math.max(0, minY - pad);
  const right = Math.min(raster.width - 1, maxX + pad);
  const bottom = Math.min(raster.height - 1, maxY + pad);
  const width = right - left + 1;
  const height = bottom - top + 1;
  if (width === raster.width && height === raster.height) return raster;
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    const source = ((top + y) * raster.width + left) * 4;
    data.set(raster.data.subarray(source, source + width * 4), y * width * 4);
  }
  return { data, width, height };
}

export async function prepareDescribedFile(file: File, style: DescribeStyle): Promise<{ file: File; blank: boolean }> {
  const raster = await decodeRaster(file);
  if (isBlankArtwork(raster)) return { file, blank: true };
  const prepared = cropDescribedRaster(flattenDescribedRaster(raster, style));
  const blob = await encodePng(prepared);
  const name = file.name.replace(/\.[^.]+$/, '') + '.png';
  return { file: new File([blob], name, { type: 'image/png' }), blank: false };
}

function isNearWhite(r: number, g: number, b: number): boolean {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return min >= 242 && max - min <= 18;
}

function luminance(r: number, g: number, b: number): number {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function buildPalette(data: Uint8ClampedArray, limit: number): Array<[number, number, number]> {
  const buckets = new Map<number, { r: number; g: number; b: number; n: number }>();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i] === 255 && data[i + 1] === 255 && data[i + 2] === 255) continue;
    const key = ((data[i] >> 3) << 10) | ((data[i + 1] >> 3) << 5) | (data[i + 2] >> 3);
    const bucket = buckets.get(key) ?? { r: 0, g: 0, b: 0, n: 0 };
    bucket.r += data[i];
    bucket.g += data[i + 1];
    bucket.b += data[i + 2];
    bucket.n += 1;
    buckets.set(key, bucket);
  }
  const ranked = [...buckets.values()]
    .sort((a, b) => b.n - a.n)
    .map((bucket) => [Math.round(bucket.r / bucket.n), Math.round(bucket.g / bucket.n), Math.round(bucket.b / bucket.n)] as [number, number, number]);
  const palette: Array<[number, number, number]> = [];
  for (const color of ranked) {
    if (palette.some((existing) => distance(existing, color) < 28)) continue;
    palette.push(color);
    if (palette.length === limit) break;
  }
  return palette;
}

function nearest(palette: Array<[number, number, number]>, r: number, g: number, b: number): [number, number, number] {
  let best = palette[0];
  let bestDistance = Infinity;
  for (const color of palette) {
    const next = distance(color, [r, g, b]);
    if (next < bestDistance) {
      best = color;
      bestDistance = next;
    }
  }
  return best;
}

function distance(a: [number, number, number], b: [number, number, number]): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

async function decodeRaster(file: File): Promise<Raster> {
  const bitmap = await createImageBitmap(file);
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Could not read the drawn image.');
  context.drawImage(bitmap, 0, 0);
  bitmap.close();
  const image = context.getImageData(0, 0, canvas.width, canvas.height);
  return { data: image.data, width: image.width, height: image.height };
}

async function encodePng(raster: Raster): Promise<Blob> {
  const canvas = new OffscreenCanvas(raster.width, raster.height);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Could not prepare the drawn image.');
  const imageData = context.createImageData(raster.width, raster.height);
  imageData.data.set(raster.data);
  context.putImageData(imageData, 0, 0);
  return canvas.convertToBlob({ type: 'image/png' });
}
