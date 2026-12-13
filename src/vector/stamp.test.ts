import { inflateSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { classifyImageSignals, measureSignals, recommendationConfidence } from './analyzeImage';
import { JsVectorEngine } from './JsVectorEngine';
import { DEFAULT_OPTIONS } from './presets';
import { recommendVectorWorkflow } from './recommendation';
import { rasterizeSvg } from './svgRaster';

const engine = new JsVectorEngine();

describe('photographed ink stamp', () => {
  it('keeps two rings, the gap, and drops dust outside the artwork', async () => {
    const source = decodePng(new URL('./fixtures/nsoul-stamp.png', import.meta.url));
    const measured = measureSourceRings(source);
    expect(measured.gap).toBeGreaterThan(2);
    const result = await engine.vectorizeImageData(source, DEFAULT_OPTIONS.logo);
    const rings = largeRings(result.svg);
    expect(rings, result.svg.slice(0, 300)).toHaveLength(2);
    const [inner, outer] = [...rings].sort((a, b) => a.r - b.r);
    expect(Math.hypot(inner.cx - outer.cx, inner.cy - outer.cy)).toBeLessThan(4);
    const gap = (outer.r - outer.stroke / 2) - (inner.r + inner.stroke / 2);
    expect(gap).toBeGreaterThan(2);
    expect(relativeError(inner.stroke, measured.inner)).toBeLessThan(0.15);
    expect(relativeError(outer.stroke, measured.outer)).toBeLessThan(0.15);

    const rendered = rasterizeSvg(result.svg, source.width, source.height, { r: 255, g: 255, b: 255 });
    const openings = ringOpenings(rendered, source.width, source.height, inner, outer);
    expect(openings.closed, `merged at ${openings.closed.join(', ')}°`).toEqual([]);
    expect(openings.minGap).toBeGreaterThanOrEqual(2);
    // The ™ sits just outside the inner ring. Collapsing it to one blob leaves
    // fewer than three strokes at least 3px wide along its top.
    const peaks = Math.max(...[207, 208, 209].map((y) => inkRuns(rendered, source.width, 432, 478, y, 3).length));
    expect(peaks).toBeGreaterThanOrEqual(3);

    const colours = uniqueColours(result.svg);
    expect(colours.length).toBeLessThanOrEqual(2);
    for (const colour of colours) expect(colour.b).toBeGreaterThan(colour.r + 20);

    const specks = strayComponents(rendered, source.width, source.height, outer);
    expect(specks).toEqual([]);
    expect(result.quality.score).toBeGreaterThan(55);
    expect(result.quality.score).toBeLessThan(92);
    expect(result.quality.edgeSmoothness ?? 0).toBeGreaterThan(80);
  }, 20_000);

  it('recommends a mode that keeps an even paper gap all the way around the outer rings', async () => {
    const source = decodePng(new URL('./fixtures/nsoul-stamp.png', import.meta.url));
    // The uploader classifies a 128px-long sample, then traces the full photo.
    const sample = analysisSample(source, 128);
    const sampleSignals = measureSignals(sample.data, sample.width, sample.height, sample.width, sample.height);
    expect(classifyImageSignals(sampleSignals)).toBe('logo');
    const signals = measureSignals(source.data, source.width, source.height, source.width, source.height);
    const likelyKind = classifyImageSignals(signals);
    const recommendation = recommendVectorWorkflow({
      width: source.width,
      height: source.height,
      megapixels: (source.width * source.height) / 1_000_000,
      hasAlpha: signals.hasAlpha,
      likelyKind,
      confidence: recommendationConfidence(signals, likelyKind),
      palette: [],
      warnings: [],
      signals: {
        edgeDensity: signals.edgeDensity,
        colorComplexity: signals.colorComplexity,
        lightBackground: signals.lightBackground,
        alphaCoverage: signals.alphaCoverage,
        midtoneCoverage: signals.midtoneCoverage,
        paletteConcentration: signals.paletteConcentration,
        significantColors: signals.significantColors,
        majorColors: signals.majorColors,
      },
    });
    // Grey paper fails the white-canvas logo gates, so this photo used to be
    // recommended as Illustration at 78% and traced with colour snapping that
    // offset the two rings. Logo mode is what keeps the channel even.
    expect(signals.dominantHueShare).toBeGreaterThan(0.8);
    expect(likelyKind).toBe('logo');
    expect(recommendation.preset).toBe('logo');
    expect(recommendation.logoRescue).toBe(false);
    expect(recommendationConfidence(signals, likelyKind)).toBeGreaterThanOrEqual(80);

    const result = await engine.vectorizeImageData(source, DEFAULT_OPTIONS[recommendation.preset]);
    const rings = largeRings(result.svg);
    expect(rings).toHaveLength(2);
    const [inner, outer] = [...rings].sort((a, b) => a.r - b.r);
    expect(Math.hypot(inner.cx - outer.cx, inner.cy - outer.cy)).toBeLessThan(1);
    const geometricGap = (outer.r - outer.stroke / 2) - (inner.r + inner.stroke / 2);
    expect(geometricGap).toBeGreaterThan(5);

    const rendered = rasterizeSvg(result.svg, source.width, source.height, { r: 255, g: 255, b: 255 });
    const gaps = paperGaps(rendered, source.width, source.height, inner, outer);
    const medianGap = median(gaps);
    // 4 o'clock through 7 o'clock is angle 30°–120° with y increasing downward.
    const lowerSide = gaps.filter((_, index) => {
      const angle = index * 3;
      return angle >= 30 && angle <= 120;
    });
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(4);
    expect(Math.min(...lowerSide)).toBeGreaterThanOrEqual(5);
    expect(medianGap - Math.min(...gaps)).toBeLessThanOrEqual(2);
    expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThanOrEqual(3);
  }, 20_000);
});

/** Area average at the same size analyzeImage inspects before choosing a preset. */
function analysisSample(source: ImageData, longest: number): ImageData {
  const scale = Math.min(1, longest / Math.max(source.width, source.height));
  const width = Math.max(1, Math.round(source.width * scale));
  const height = Math.max(1, Math.round(source.height * scale));
  const image = new ImageData(width, height);
  for (let y = 0; y < height; y += 1) {
    const y0 = Math.floor((y * source.height) / height);
    const y1 = Math.max(y0 + 1, Math.floor(((y + 1) * source.height) / height));
    for (let x = 0; x < width; x += 1) {
      const x0 = Math.floor((x * source.width) / width);
      const x1 = Math.max(x0 + 1, Math.floor(((x + 1) * source.width) / width));
      let r = 0;
      let g = 0;
      let b = 0;
      let n = 0;
      for (let yy = y0; yy < y1; yy += 1) {
        for (let xx = x0; xx < x1; xx += 1) {
          const i = (yy * source.width + xx) * 4;
          r += source.data[i];
          g += source.data[i + 1];
          b += source.data[i + 2];
          n += 1;
        }
      }
      const o = (y * width + x) * 4;
      image.data[o] = Math.round(r / n);
      image.data[o + 1] = Math.round(g / n);
      image.data[o + 2] = Math.round(b / n);
      image.data[o + 3] = 255;
    }
  }
  return image;
}

function relativeError(actual: number, expected: number): number {
  return Math.abs(actual - expected) / expected;
}

/** Paper pixels between the two outer strokes, one sample every 3°. */
function paperGaps(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  inner: { cx: number; cy: number; r: number; stroke: number },
  outer: { cx: number; cy: number; r: number; stroke: number },
): number[] {
  const start = Math.floor(inner.r - inner.stroke / 2 - 1);
  const end = Math.ceil(outer.r + outer.stroke / 2 + 1);
  const gaps: number[] = [];
  for (let angle = 0; angle < 360; angle += 3) {
    const radians = angle * Math.PI / 180;
    const runs: Array<{ start: number; end: number }> = [];
    let open = false;
    let runStart = start;
    for (let radius = start; radius <= end; radius += 1) {
      const x = Math.round(inner.cx + Math.cos(radians) * radius);
      const y = Math.round(inner.cy + Math.sin(radians) * radius);
      const dark = x >= 0 && y >= 0 && x < width && y < height && blueInk(pixels, width, x, y);
      if (dark && !open) {
        open = true;
        runStart = radius;
      } else if (!dark && open) {
        open = false;
        if (radius - runStart >= 2) runs.push({ start: runStart, end: radius - 1 });
      }
    }
    if (open && end - runStart >= 2) runs.push({ start: runStart, end });
    gaps.push(runs.length < 2 ? 0 : runs[runs.length - 1].start - runs[runs.length - 2].end - 1);
  }
  return gaps;
}

/** Paper pixels between the two outer strokes, sampled all the way around. */
function ringOpenings(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  inner: { cx: number; cy: number; r: number; stroke: number },
  outer: { cx: number; cy: number; r: number; stroke: number },
): { minGap: number; closed: number[] } {
  const gaps = paperGaps(pixels, width, height, inner, outer);
  const closed: number[] = [];
  let minGap = Infinity;
  gaps.forEach((gap, index) => {
    if (gap < 2) closed.push(index * 3);
    if (gap < minGap) minGap = gap;
  });
  return { minGap, closed };
}

function blueInk(pixels: Uint8ClampedArray, width: number, x: number, y: number): boolean {
  const index = (y * width + x) * 4;
  return pixels[index] < 80 && pixels[index + 2] > pixels[index] + 20;
}

function inkRuns(pixels: Uint8ClampedArray, width: number, x0: number, x1: number, y: number, minLength: number): Array<{ start: number; end: number }> {
  const runs: Array<{ start: number; end: number }> = [];
  let open = false;
  let start = x0;
  for (let x = x0; x <= x1; x += 1) {
    const dark = blueInk(pixels, width, x, y);
    if (dark && !open) {
      open = true;
      start = x;
    } else if (!dark && open) {
      open = false;
      if (x - start >= minLength) runs.push({ start, end: x - 1 });
    }
  }
  if (open && x1 - start + 1 >= minLength) runs.push({ start, end: x1 });
  return runs;
}

function largeRings(svg: string): Array<{ cx: number; cy: number; r: number; stroke: number }> {
  const rings = [];
  for (const match of svg.matchAll(/<circle\b[^>]*>/g)) {
    const tag = match[0];
    const cx = Number(tag.match(/cx="([\d.]+)"/)?.[1]);
    const cy = Number(tag.match(/cy="([\d.]+)"/)?.[1]);
    const r = Number(tag.match(/\sr="([\d.]+)"/)?.[1]);
    const stroke = Number(tag.match(/stroke-width="([\d.]+)"/)?.[1]);
    if (r > 180 && stroke > 0) rings.push({ cx, cy, r, stroke });
  }
  return rings;
}

function uniqueColours(svg: string): Array<{ r: number; g: number; b: number }> {
  const found = new Map<string, { r: number; g: number; b: number }>();
  for (const match of svg.matchAll(/rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/g)) {
    const color = { r: Number(match[1]), g: Number(match[2]), b: Number(match[3]) };
    found.set(`${color.r},${color.g},${color.b}`, color);
  }
  return [...found.values()];
}

function measureSourceRings(source: ImageData): { inner: number; outer: number; gap: number } {
  let sx = 0;
  let sy = 0;
  let n = 0;
  for (let y = 0; y < source.height; y += 1) {
    for (let x = 0; x < source.width; x += 1) {
      const i = (y * source.width + x) * 4;
      if (ink(source.data[i], source.data[i + 1], source.data[i + 2])) {
        sx += x;
        sy += y;
        n += 1;
      }
    }
  }
  const cx = sx / n;
  const cy = sy / n;
  const inner: number[] = [];
  const outer: number[] = [];
  const gaps: number[] = [];
  for (let angle = 0; angle < 360; angle += 3) {
    const radians = angle * Math.PI / 180;
    const runs: Array<{ start: number; end: number }> = [];
    let open = false;
    let start = 0;
    for (let radius = 230; radius < 350; radius += 1) {
      const x = Math.round(cx + Math.cos(radians) * radius);
      const y = Math.round(cy + Math.sin(radians) * radius);
      const dark = x >= 0 && y >= 0 && x < source.width && y < source.height && pixelInk(source, x, y);
      if (dark && !open) {
        open = true;
        start = radius;
      } else if (!dark && open) {
        open = false;
        if (radius - start >= 3) runs.push({ start, end: radius - 1 });
      }
    }
    if (runs.length !== 2) continue;
    const gap = runs[1].start - runs[0].end - 1;
    if (gap < 2) continue;
    inner.push(runs[0].end - runs[0].start + 1);
    outer.push(runs[1].end - runs[1].start + 1);
    gaps.push(gap);
  }
  expect(inner.length).toBeGreaterThan(20);
  return { inner: median(inner), outer: median(outer), gap: median(gaps) };
}

function strayComponents(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  outer: { cx: number; cy: number; r: number; stroke: number },
): Array<{ area: number; x: number; y: number }> {
  const inkMask = new Uint8Array(width * height);
  for (let index = 0; index < width * height; index += 1) {
    const i = index * 4;
    if (pixels[i] < 80 && pixels[i + 2] > pixels[i] + 20) inkMask[index] = 1;
  }
  const seen = new Uint8Array(inkMask.length);
  const specks: Array<{ area: number; x: number; y: number }> = [];
  const limit = outer.r + outer.stroke / 2 + 10;
  for (let start = 0; start < inkMask.length; start += 1) {
    if (!inkMask[start] || seen[start]) continue;
    const queue = [start];
    seen[start] = 1;
    let area = 0;
    let sx = 0;
    let sy = 0;
    for (let head = 0; head < queue.length; head += 1) {
      const index = queue[head];
      area += 1;
      const x = index % width;
      const y = Math.floor(index / width);
      sx += x;
      sy += y;
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (!dx && !dy) continue;
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
          const next = ny * width + nx;
          if (!inkMask[next] || seen[next]) continue;
          seen[next] = 1;
          queue.push(next);
        }
      }
    }
    const cx = sx / area;
    const cy = sy / area;
    if (Math.hypot(cx - outer.cx, cy - outer.cy) > limit) specks.push({ area, x: Math.round(cx), y: Math.round(cy) });
  }
  return specks;
}

function pixelInk(source: ImageData, x: number, y: number): boolean {
  const i = (y * source.width + x) * 4;
  return ink(source.data[i], source.data[i + 1], source.data[i + 2]);
}

function ink(r: number, g: number, b: number): boolean {
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance < 115 && b + 8 > r;
}

function median(values: number[]): number {
  const sorted = values.slice().sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

function decodePng(url: URL): ImageData {
  const data = readFileSync(url);
  let offset = 8;
  let width = 0;
  let height = 0;
  let colorType = 0;
  const idat: Buffer[] = [];
  while (offset < data.length) {
    const length = data.readUInt32BE(offset);
    const type = data.toString('ascii', offset + 4, offset + 8);
    const chunk = data.subarray(offset + 8, offset + 8 + length);
    if (type === 'IHDR') {
      width = chunk.readUInt32BE(0);
      height = chunk.readUInt32BE(4);
      colorType = chunk[9];
    } else if (type === 'IDAT') idat.push(chunk);
    offset += 12 + length;
  }
  const channels = colorType === 6 ? 4 : 3;
  const stride = width * channels;
  const raw = inflateSync(Buffer.concat(idat));
  const pixels = new Uint8ClampedArray(width * height * 4);
  let previous = Buffer.alloc(stride);
  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)];
    const row = Buffer.from(raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)));
    if (filter === 1) for (let x = channels; x < row.length; x += 1) row[x] = (row[x] + row[x - channels]) & 255;
    else if (filter === 2) for (let x = 0; x < row.length; x += 1) row[x] = (row[x] + previous[x]) & 255;
    else if (filter === 3) {
      for (let x = 0; x < row.length; x += 1) row[x] = (row[x] + (((x >= channels ? row[x - channels] : 0) + previous[x]) >> 1)) & 255;
    } else if (filter === 4) {
      for (let x = 0; x < row.length; x += 1) {
        const left = x >= channels ? row[x - channels] : 0;
        const up = previous[x];
        const upperLeft = x >= channels ? previous[x - channels] : 0;
        const estimate = left + up - upperLeft;
        const pa = Math.abs(estimate - left);
        const pb = Math.abs(estimate - up);
        const pc = Math.abs(estimate - upperLeft);
        const predicted = pa <= pb && pa <= pc ? left : pb <= pc ? up : upperLeft;
        row[x] = (row[x] + predicted) & 255;
      }
    }
    previous = row;
    for (let x = 0; x < width; x += 1) {
      const source = x * channels;
      const destination = (y * width + x) * 4;
      pixels[destination] = row[source];
      pixels[destination + 1] = row[source + 1];
      pixels[destination + 2] = row[source + 2];
      pixels[destination + 3] = channels === 4 ? row[source + 3] : 255;
    }
  }
  return new ImageData(pixels, width, height);
}
