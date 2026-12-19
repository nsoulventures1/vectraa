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
      if (data[i + 3] < 16) continue;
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
    if (data[i + 3] < 16) continue;
    if (isNearWhite(data[i], data[i + 1], data[i + 2])) {
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
    }
    data[i + 3] = 255;
  }
  const palette = foldInkBlends(buildPalette(data, style === 'stamp' ? 4 : style === 'logo' ? 10 : 6, style === 'logo' ? 18 : 28));
  if (palette.length === 0) return { data, width: raster.width, height: raster.height };
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 16) continue;
    if (data[i] === 255 && data[i + 1] === 255 && data[i + 2] === 255) continue;
    const snapped = nearest(palette, data[i], data[i + 1], data[i + 2]);
    data[i] = snapped[0];
    data[i + 1] = snapped[1];
    data[i + 2] = snapped[2];
    if (snapped[0] === 255 && snapped[1] === 255 && snapped[2] === 255) data[i + 3] = 255;
  }
  return { data, width: raster.width, height: raster.height };
}

/**
 * Remove only the white background that touches the image border.
 * White trapped inside the drawing stays opaque so the tracer can fill it.
 * A white body whose outline never closed is restored when it sits between
 * several separate parts of the same object.
 */
export function isolateDescribedBackground(raster: Raster): Raster {
  const { width, height } = raster;
  const data = new Uint8ClampedArray(raster.data);
  const background = borderBackground(data, width, height);
  const paper = new Uint8Array(width * height);
  const ink = new Uint8Array(width * height);
  for (let pixel = 0; pixel < paper.length; pixel += 1) {
    const i = pixel * 4;
    if (data[i + 3] < 16 || isFloodPaper(data[i], data[i + 1], data[i + 2], background)) paper[pixel] = 1;
    else ink[pixel] = 1;
  }

  const exterior = floodFromBorder(ink, width, height);
  const recovered = recoverOpenWhiteBodies(ink, paper, exterior, width, height);

  for (let pixel = 0; pixel < exterior.length; pixel += 1) {
    const i = pixel * 4;
    const keep = !exterior[pixel] || recovered[pixel] === 1;
    if (!keep) {
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
      data[i + 3] = 0;
      continue;
    }
    if (paper[pixel] || (data[i] === 255 && data[i + 1] === 255 && data[i + 2] === 255)) {
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
    }
    data[i + 3] = 255;
  }
  peelBackgroundFringe(data, width, height);
  return { data, width, height };
}

/** Crop away the empty frame so the subject fills the traced image. */
export function cropDescribedRaster(raster: Raster): Raster {
  let minX = raster.width;
  let minY = raster.height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < raster.height; y += 1) {
    for (let x = 0; x < raster.width; x += 1) {
      const i = (y * raster.width + x) * 4;
      if (raster.data[i + 3] < 16) continue;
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
  const prepared = cropDescribedRaster(flattenDescribedRaster(isolateDescribedBackground(raster), style));
  const blob = await encodePng(prepared);
  const name = file.name.replace(/\.[^.]+$/, '') + '.png';
  return { file: new File([blob], name, { type: 'image/png' }), blank: false };
}

function isNearWhite(r: number, g: number, b: number): boolean {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return min >= 242 && max - min <= 18;
}

function borderBackground(data: Uint8ClampedArray, width: number, height: number): [number, number, number] {
  const rs: number[] = [];
  const gs: number[] = [];
  const bs: number[] = [];
  const take = (x: number, y: number) => {
    const i = (y * width + x) * 4;
    if (data[i + 3] < 16) return;
    rs.push(data[i]);
    gs.push(data[i + 1]);
    bs.push(data[i + 2]);
  };
  for (let x = 0; x < width; x += 1) {
    take(x, 0);
    take(x, height - 1);
  }
  for (let y = 1; y < height - 1; y += 1) {
    take(0, y);
    take(width - 1, y);
  }
  const median = (values: number[]) => {
    if (!values.length) return 255;
    values.sort((a, b) => a - b);
    return values[Math.floor(values.length / 2)];
  };
  return [median(rs), median(gs), median(bs)];
}

function isFloodPaper(r: number, g: number, b: number, background: [number, number, number]): boolean {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (min < 246 || max - min > 14) return false;
  return Math.abs(r - background[0]) <= 8 && Math.abs(g - background[1]) <= 8 && Math.abs(b - background[2]) <= 8;
}

function floodFromBorder(blocked: Uint8Array, width: number, height: number): Uint8Array {
  const exterior = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;
  const visit = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const pixel = y * width + x;
    if (exterior[pixel] || blocked[pixel]) return;
    exterior[pixel] = 1;
    queue[tail] = pixel;
    tail += 1;
  };
  for (let x = 0; x < width; x += 1) {
    visit(x, 0);
    visit(x, height - 1);
  }
  for (let y = 0; y < height; y += 1) {
    visit(0, y);
    visit(width - 1, y);
  }
  while (head < tail) {
    const pixel = queue[head];
    head += 1;
    const x = pixel % width;
    const y = (pixel / width) | 0;
    visit(x + 1, y);
    visit(x - 1, y);
    visit(x, y + 1);
    visit(x, y - 1);
  }
  return exterior;
}

/**
 * Some icons draw a white body on white paper and leave the outline open.
 * Closing those parts and filling the sealed body restores the missing white,
 * but only when the body touches several separate pieces. A gap between two
 * solid hills touches one connected landscape, so it stays background.
 */
function recoverOpenWhiteBodies(
  ink: Uint8Array,
  paper: Uint8Array,
  exterior: Uint8Array,
  width: number,
  height: number,
): Uint8Array {
  const recovered = new Uint8Array(width * height);
  const span = Math.min(width, height);
  const joinRadius = Math.max(12, Math.round(span * 0.02));
  const sealRadius = Math.max(24, Math.round(span * 0.05));
  const minNeighbor = Math.max(80, Math.round(width * height * 0.0004));
  const labels = labelMask(ink, width, height);
  const joined = dilateMask(ink, width, height, joinRadius);
  const groups = labelMask(joined, width, height);
  const proposed = new Uint8Array(width * height);

  for (let id = 1; id < groups.sizes.length; id += 1) {
    if (groups.sizes[id] < minNeighbor) continue;
    const group = new Uint8Array(width * height);
    let found = false;
    for (let pixel = 0; pixel < ink.length; pixel += 1) {
      if (groups.labels[pixel] === id && ink[pixel]) {
        group[pixel] = 1;
        found = true;
      }
    }
    if (!found) continue;
    const sealed = closeMask(group, width, height, sealRadius);
    const sealedExterior = floodFromBorder(sealed, width, height);
    for (let pixel = 0; pixel < paper.length; pixel += 1) {
      if (paper[pixel] && exterior[pixel] && !sealedExterior[pixel]) proposed[pixel] = 1;
    }
  }

  const bodies = labelMask(proposed, width, height);
  for (let id = 1; id < bodies.sizes.length; id += 1) {
    if (bodies.sizes[id] < minNeighbor) continue;
    const neighbors = new Set<number>();
    for (let pixel = 0; pixel < proposed.length; pixel += 1) {
      if (bodies.labels[pixel] !== id) continue;
      const x = pixel % width;
      const y = (pixel / width) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const xx = x + dx;
        const yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= width || yy >= height) continue;
        const neighbor = labels.labels[yy * width + xx];
        if (neighbor && labels.sizes[neighbor] >= minNeighbor) neighbors.add(neighbor);
      }
    }
    if (neighbors.size < 3) continue;
    for (let pixel = 0; pixel < proposed.length; pixel += 1) {
      if (bodies.labels[pixel] === id) recovered[pixel] = 1;
    }
  }
  return recovered;
}

function labelMask(mask: Uint8Array, width: number, height: number): { labels: Int32Array; sizes: number[] } {
  const labels = new Int32Array(mask.length);
  const sizes = [0];
  const queue = new Int32Array(mask.length);
  let next = 1;
  for (let start = 0; start < mask.length; start += 1) {
    if (!mask[start] || labels[start]) continue;
    let head = 0;
    let tail = 0;
    queue[tail] = start;
    tail += 1;
    labels[start] = next;
    let size = 0;
    while (head < tail) {
      const pixel = queue[head];
      head += 1;
      size += 1;
      const x = pixel % width;
      const y = (pixel / width) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const xx = x + dx;
        const yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= width || yy >= height) continue;
        const neighbor = yy * width + xx;
        if (!mask[neighbor] || labels[neighbor]) continue;
        labels[neighbor] = next;
        queue[tail] = neighbor;
        tail += 1;
      }
    }
    sizes[next] = size;
    next += 1;
  }
  return { labels, sizes };
}

function dilateMask(mask: Uint8Array, width: number, height: number, radius: number): Uint8Array {
  const distance = distanceToMask(mask, width, height);
  const dilated = new Uint8Array(mask.length);
  for (let pixel = 0; pixel < mask.length; pixel += 1) dilated[pixel] = distance[pixel] <= radius ? 1 : 0;
  return dilated;
}

function closeMask(mask: Uint8Array, width: number, height: number, radius: number): Uint8Array {
  const dilated = dilateMask(mask, width, height, radius);
  const background = new Uint8Array(mask.length);
  for (let pixel = 0; pixel < mask.length; pixel += 1) background[pixel] = dilated[pixel] ? 0 : 1;
  const distance = distanceToMask(background, width, height);
  const closed = new Uint8Array(mask.length);
  for (let pixel = 0; pixel < mask.length; pixel += 1) closed[pixel] = distance[pixel] > radius ? 1 : 0;
  return closed;
}

function distanceToMask(seed: Uint8Array, width: number, height: number): Float32Array {
  const distance = new Float32Array(seed.length);
  for (let pixel = 0; pixel < seed.length; pixel += 1) distance[pixel] = seed[pixel] ? 0 : 1e6;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const pixel = y * width + x;
      if (x > 0) distance[pixel] = Math.min(distance[pixel], distance[pixel - 1] + 1);
      if (y > 0) distance[pixel] = Math.min(distance[pixel], distance[pixel - width] + 1);
      if (x > 0 && y > 0) distance[pixel] = Math.min(distance[pixel], distance[pixel - width - 1] + 1.414);
      if (x + 1 < width && y > 0) distance[pixel] = Math.min(distance[pixel], distance[pixel - width + 1] + 1.414);
    }
  }
  for (let y = height - 1; y >= 0; y -= 1) {
    for (let x = width - 1; x >= 0; x -= 1) {
      const pixel = y * width + x;
      if (x + 1 < width) distance[pixel] = Math.min(distance[pixel], distance[pixel + 1] + 1);
      if (y + 1 < height) distance[pixel] = Math.min(distance[pixel], distance[pixel + width] + 1);
      if (x + 1 < width && y + 1 < height) distance[pixel] = Math.min(distance[pixel], distance[pixel + width + 1] + 1.414);
      if (x > 0 && y + 1 < height) distance[pixel] = Math.min(distance[pixel], distance[pixel + width - 1] + 1.414);
    }
  }
  return distance;
}

function luminance(r: number, g: number, b: number): number {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * JPEG edges leave a pale rim just outside the ink. Those pixels are not paper
 * enough to join the border flood, and tracing them draws a light outline.
 * A rim pixel touches the cleared background and the solid ink. A faint outline
 * touches only pale interior, and a broad shadow is thicker than this peel.
 */
function peelBackgroundFringe(data: Uint8ClampedArray, width: number, height: number): void {
  const ink = new Uint8Array(width * height);
  for (let pixel = 0; pixel < ink.length; pixel += 1) {
    const i = pixel * 4;
    if (data[i + 3] >= 16 && !isBackgroundFringe(data[i], data[i + 1], data[i + 2])) ink[pixel] = 1;
  }
  const inkDistance = distanceToMask(ink, width, height);
  for (let pass = 0; pass < 4; pass += 1) {
    const remove: number[] = [];
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const pixel = y * width + x;
        const i = pixel * 4;
        if (data[i + 3] < 16 || !isBackgroundFringe(data[i], data[i + 1], data[i + 2])) continue;
        // Stay beside the solid ink. A faint outline around a white body is pale
        // too, but it is not sitting on a darker stroke.
        if (inkDistance[pixel] > 4) continue;
        let touchesClear = x === 0 || y === 0 || x === width - 1 || y === height - 1;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
          const xx = x + dx;
          const yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= width || yy >= height) continue;
          if (data[(yy * width + xx) * 4 + 3] < 16) touchesClear = true;
        }
        if (touchesClear) remove.push(pixel);
      }
    }
    if (!remove.length) break;
    for (const pixel of remove) {
      const i = pixel * 4;
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
      data[i + 3] = 0;
    }
  }
}

function isBackgroundFringe(r: number, g: number, b: number): boolean {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const sat = max === 0 ? 0 : (max - min) / max;
  if (luminance(r, g, b) > 210 && sat < 0.22 && 255 - min < 56) return true;
  // A blue-gray rim can sit just under the pale cutoff and still read as a halo.
  // Cream fills stay out of this, because their darkest channel is higher.
  return luminance(r, g, b) > 188 && sat < 0.24 && min < 210 && 255 - min < 96;
}

/** Fold a gray antialias of one ink back into that ink. Pale cream fills stay. */
function foldInkBlends(palette: Array<[number, number, number]>): Array<[number, number, number]> {
  const folded: Array<[number, number, number]> = [];
  for (const color of palette) {
    const next = inkBlendHost(color, palette) ?? (paleInkBlend(color, palette) ? [255, 255, 255] as [number, number, number] : color);
    if (!folded.some((existing) => distance(existing, next) < 1)) folded.push(next);
  }
  return folded;
}

/** A pale wash of the ink is paper showing through the stroke, not a fill. */
function paleInkBlend(color: [number, number, number], palette: Array<[number, number, number]>): boolean {
  if (saturation(color) >= 0.2 || luminance(color[0], color[1], color[2]) < 185) return false;
  return palette.some((candidate) => candidate !== color && luminance(candidate[0], candidate[1], candidate[2]) < 160 && liesBetweenInk(color, candidate));
}

function inkBlendHost(color: [number, number, number], palette: Array<[number, number, number]>): [number, number, number] | null {
  const sat = saturation(color);
  if (luminance(color[0], color[1], color[2]) >= 190) return null;
  let host: [number, number, number] | null = null;
  let hostLum = Infinity;
  for (const candidate of palette) {
    if (candidate === color) continue;
    // A second brand colour can be muted. Only a washed-out shade of a
    // stronger ink is folded back into that ink.
    if (sat >= saturation(candidate) - 0.2) continue;
    if (luminance(candidate[0], candidate[1], candidate[2]) >= luminance(color[0], color[1], color[2]) - 8) continue;
    if (!liesBetweenInk(color, candidate)) continue;
    const lum = luminance(candidate[0], candidate[1], candidate[2]);
    if (lum < hostLum) {
      hostLum = lum;
      host = candidate;
    }
  }
  return host;
}

function saturation(color: [number, number, number]): number {
  const max = Math.max(color[0], color[1], color[2]);
  const min = Math.min(color[0], color[1], color[2]);
  return max === 0 ? 0 : (max - min) / max;
}

function liesBetweenInk(color: [number, number, number], ink: [number, number, number]): boolean {
  const paper: [number, number, number] = [255, 255, 255];
  const ab = [paper[0] - ink[0], paper[1] - ink[1], paper[2] - ink[2]];
  const length = ab[0] * ab[0] + ab[1] * ab[1] + ab[2] * ab[2];
  if (length < 1) return false;
  const t = ((color[0] - ink[0]) * ab[0] + (color[1] - ink[1]) * ab[1] + (color[2] - ink[2]) * ab[2]) / length;
  if (t <= 0.12 || t >= 0.9) return false;
  return Math.hypot(color[0] - (ink[0] + ab[0] * t), color[1] - (ink[1] + ab[1] * t), color[2] - (ink[2] + ab[2] * t)) <= 22;
}

function buildPalette(data: Uint8ClampedArray, limit: number, minDistance = 28): Array<[number, number, number]> {
  const buckets = new Map<number, { r: number; g: number; b: number; n: number }>();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 16) continue;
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
    if (palette.some((existing) => distance(existing, color) < minDistance)) continue;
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
