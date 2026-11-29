import { deltaERgb, type Rgb } from './color';
import type { Pt } from './svgGeometry';
import { parseSvgDrawing } from './svgGeometry';

export interface RasterFidelity {
  score: number;
  meanAbsoluteError: number;
  changedPixelRatio: number;
  warnings: string[];
}

/** Paint Vectraa's SVG subset into an RGBA buffer. Runs in the browser and in tests. */
export function rasterizeSvg(svg: string, width: number, height: number, background: Rgb): Uint8ClampedArray {
  const pixels = new Uint8ClampedArray(width * height * 4);
  for (let index = 0; index < pixels.length; index += 4) {
    pixels[index] = background.r;
    pixels[index + 1] = background.g;
    pixels[index + 2] = background.b;
    pixels[index + 3] = 255;
  }
  for (const shape of parseSvgDrawing(svg)) {
    if (shape.op === 'fill') fillSubpaths(pixels, width, height, shape.subpaths, shape.color);
    else if (shape.op === 'circle' && shape.filled) fillCircle(pixels, width, height, shape.cx, shape.cy, shape.r, shape.color);
    else if (shape.op === 'circle') strokeCircle(pixels, width, height, shape.cx, shape.cy, shape.r, shape.strokeWidth, shape.color);
    else if (shape.op === 'rect' && shape.filled) fillRect(pixels, width, height, shape.x, shape.y, shape.width, shape.height, shape.color);
    else if (shape.op === 'rect') strokeRect(pixels, width, height, shape);
    else strokeLine(pixels, width, height, shape.x1, shape.y1, shape.x2, shape.y2, shape.strokeWidth, shape.color);
  }
  return pixels;
}

export function compareRasterBuffers(source: ImageData, rendered: Uint8ClampedArray, background: Rgb, palette: Rgb[]): RasterFidelity {
  const warnings: string[] = [];
  const threshold = 12;
  let intersection = 0;
  let union = 0;
  let colorError = 0;
  let colorSamples = 0;
  let totalError = 0;
  let changed = 0;
  const count = source.width * source.height;
  for (let index = 0, pixel = 0; pixel < count; index += 4, pixel += 1) {
    // Logo Rescue knocks paper out to alpha 0. Decoding that PNG composites those
    // pixels to black, so the stored RGB is not the paper colour. Treat them as
    // the background; otherwise the whole canvas counts as ink and a clean logo
    // scores as a few percent overlap.
    const original = source.data[index + 3] < 16
      ? background
      : { r: source.data[index], g: source.data[index + 1], b: source.data[index + 2] };
    const vector = { r: rendered[index], g: rendered[index + 1], b: rendered[index + 2] };
    const error = (Math.abs(original.r - vector.r) + Math.abs(original.g - vector.g) + Math.abs(original.b - vector.b)) / 3;
    totalError += error;
    if (error > 28) changed += 1;
    const originalInk = deltaERgb(original, background) > threshold;
    const vectorInk = deltaERgb(vector, background) > threshold;
    if (originalInk || vectorInk) union += 1;
    if (originalInk && vectorInk) {
      intersection += 1;
      colorError += nearestPaletteDelta(original, vector, palette);
      colorSamples += 1;
    }
  }
  const iou = union ? intersection / union : 1;
  const meanDelta = colorSamples ? colorError / colorSamples : 0;
  if (iou < 0.94) warnings.push(`Structural match is ${(iou * 100).toFixed(1)}%; fine geometry may differ from the source.`);
  if (meanDelta > 6) warnings.push(`Mean colour difference is ΔE ${meanDelta.toFixed(1)}; brand colours still need improvement.`);
  const score = Math.round(Math.max(0, Math.min(100, iou * 72 + Math.max(0, 28 - meanDelta * 2.2))));
  return {
    score,
    meanAbsoluteError: totalError / Math.max(1, count),
    changedPixelRatio: changed / Math.max(1, count),
    warnings,
  };
}

function nearestPaletteDelta(source: Rgb, output: Rgb, palette: Rgb[]): number {
  if (!palette.length) return deltaERgb(source, output);
  let nearest = palette[0];
  let best = Infinity;
  for (const color of palette) {
    const distance = deltaERgb(source, color);
    if (distance < best) {
      best = distance;
      nearest = color;
    }
  }
  return deltaERgb(nearest, output);
}

function fillSubpaths(pixels: Uint8ClampedArray, width: number, height: number, subpaths: Pt[][], color: Rgb): void {
  let minY = height;
  let maxY = 0;
  for (const path of subpaths) for (const point of path) {
    minY = Math.min(minY, Math.floor(point.y));
    maxY = Math.max(maxY, Math.ceil(point.y));
  }
  for (let y = Math.max(0, minY); y <= Math.min(height - 1, maxY); y += 1) {
    const scan = y + 0.5;
    const hits: number[] = [];
    for (const path of subpaths) {
      for (let index = 0; index < path.length - 1; index += 1) {
        const a = path[index];
        const b = path[index + 1];
        if ((a.y > scan) === (b.y > scan)) continue;
        hits.push(a.x + ((scan - a.y) / (b.y - a.y)) * (b.x - a.x));
      }
    }
    hits.sort((a, b) => a - b);
    for (let index = 0; index + 1 < hits.length; index += 2) {
      const x0 = Math.max(0, Math.ceil(hits[index] - 1e-6));
      const x1 = Math.min(width - 1, Math.floor(hits[index + 1] - 1e-6));
      for (let x = x0; x <= x1; x += 1) paint(pixels, width, x, y, color);
    }
  }
}

function fillCircle(pixels: Uint8ClampedArray, width: number, height: number, cx: number, cy: number, radius: number, color: Rgb): void {
  const r2 = radius * radius;
  for (let y = Math.max(0, Math.floor(cy - radius)); y <= Math.min(height - 1, Math.ceil(cy + radius)); y += 1) {
    for (let x = Math.max(0, Math.floor(cx - radius)); x <= Math.min(width - 1, Math.ceil(cx + radius)); x += 1) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      if (dx * dx + dy * dy <= r2) paint(pixels, width, x, y, color);
    }
  }
}

function strokeCircle(pixels: Uint8ClampedArray, width: number, height: number, cx: number, cy: number, radius: number, strokeWidth: number, color: Rgb): void {
  const outer = radius + strokeWidth / 2;
  const inner = Math.max(0, radius - strokeWidth / 2);
  for (let y = Math.max(0, Math.floor(cy - outer - 1)); y <= Math.min(height - 1, Math.ceil(cy + outer + 1)); y += 1) {
    for (let x = Math.max(0, Math.floor(cx - outer - 1)); x <= Math.min(width - 1, Math.ceil(cx + outer + 1)); x += 1) {
      const distance = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      if (distance <= outer && distance >= inner) paint(pixels, width, x, y, color);
    }
  }
}

function fillRect(pixels: Uint8ClampedArray, width: number, height: number, x: number, y: number, rectWidth: number, rectHeight: number, color: Rgb): void {
  for (let py = Math.max(0, Math.floor(y)); py <= Math.min(height - 1, Math.ceil(y + rectHeight) - 1); py += 1) {
    for (let px = Math.max(0, Math.floor(x)); px <= Math.min(width - 1, Math.ceil(x + rectWidth) - 1); px += 1) paint(pixels, width, px, py, color);
  }
}

function strokeRect(pixels: Uint8ClampedArray, width: number, height: number, shape: { x: number; y: number; width: number; height: number; strokeWidth: number; color: Rgb }): void {
  fillRect(pixels, width, height, shape.x, shape.y, shape.width, shape.strokeWidth, shape.color);
  fillRect(pixels, width, height, shape.x, shape.y + shape.height - shape.strokeWidth, shape.width, shape.strokeWidth, shape.color);
  fillRect(pixels, width, height, shape.x, shape.y, shape.strokeWidth, shape.height, shape.color);
  fillRect(pixels, width, height, shape.x + shape.width - shape.strokeWidth, shape.y, shape.strokeWidth, shape.height, shape.color);
}

function strokeLine(pixels: Uint8ClampedArray, width: number, height: number, x1: number, y1: number, x2: number, y2: number, strokeWidth: number, color: Rgb): void {
  const half = Math.max(0.5, strokeWidth / 2);
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length2 = dx * dx + dy * dy || 1;
  for (let y = Math.max(0, Math.floor(Math.min(y1, y2) - half - 1)); y <= Math.min(height - 1, Math.ceil(Math.max(y1, y2) + half + 1)); y += 1) {
    for (let x = Math.max(0, Math.floor(Math.min(x1, x2) - half - 1)); x <= Math.min(width - 1, Math.ceil(Math.max(x1, x2) + half + 1)); x += 1) {
      const px = x + 0.5;
      const py = y + 0.5;
      const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / length2));
      if (Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t)) <= half) paint(pixels, width, x, y, color);
    }
  }
}

function paint(pixels: Uint8ClampedArray, width: number, x: number, y: number, color: Rgb): void {
  const index = (y * width + x) * 4;
  pixels[index] = color.r;
  pixels[index + 1] = color.g;
  pixels[index + 2] = color.b;
  pixels[index + 3] = 255;
}
