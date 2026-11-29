import type { Rgb } from './color';

export interface DrawnImage {
  image: ImageData;
  width: number;
  height: number;
  inks: Rgb[];
}

export function blank(width: number, height: number, color: Rgb = { r: 255, g: 255, b: 255 }): ImageData {
  const image = new ImageData(width, height);
  for (let i = 0; i < image.data.length; i += 4) {
    image.data[i] = color.r;
    image.data[i + 1] = color.g;
    image.data[i + 2] = color.b;
    image.data[i + 3] = 255;
  }
  return image;
}

export function blend(image: ImageData, x: number, y: number, color: Rgb, coverage: number): void {
  const px = Math.round(x);
  const py = Math.round(y);
  if (px < 0 || py < 0 || px >= image.width || py >= image.height || coverage <= 0) return;
  const i = (py * image.width + px) * 4;
  const t = Math.max(0, Math.min(1, coverage));
  image.data[i] = Math.round(image.data[i] * (1 - t) + color.r * t);
  image.data[i + 1] = Math.round(image.data[i + 1] * (1 - t) + color.g * t);
  image.data[i + 2] = Math.round(image.data[i + 2] * (1 - t) + color.b * t);
  image.data[i + 3] = 255;
}

export function fillRect(image: ImageData, x: number, y: number, width: number, height: number, color: Rgb): void {
  for (let py = y; py < y + height; py += 1) {
    for (let px = x; px < x + width; px += 1) blend(image, px, py, color, 1);
  }
}

export function fillCircle(image: ImageData, cx: number, cy: number, radius: number, color: Rgb): void {
  const r = radius + 1;
  for (let y = cy - r; y <= cy + r; y += 1) {
    for (let x = cx - r; x <= cx + r; x += 1) {
      const distance = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      const coverage = Math.max(0, Math.min(1, radius + 0.6 - distance));
      if (coverage > 0) blend(image, x, y, color, coverage);
    }
  }
}

export function strokeCircle(image: ImageData, cx: number, cy: number, radius: number, width: number, color: Rgb): void {
  const outer = radius + width / 2;
  for (let y = cy - outer - 1; y <= cy + outer + 1; y += 1) {
    for (let x = cx - outer - 1; x <= cx + outer + 1; x += 1) {
      const distance = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      const coverage = Math.max(0, Math.min(1, width / 2 + 0.65 - Math.abs(distance - radius)));
      if (coverage > 0) blend(image, x, y, color, coverage);
    }
  }
}

export function strokePolyline(image: ImageData, points: Array<[number, number]>, width: number, color: Rgb): void {
  for (let index = 0; index < points.length - 1; index += 1) {
    const [x0, y0] = points[index];
    const [x1, y1] = points[index + 1];
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let step = 0; step <= steps; step += 1) {
      const t = step / steps;
      fillCircle(image, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, width / 2, color);
    }
  }
}

export function cubicPoints(p0: [number, number], p1: [number, number], p2: [number, number], p3: [number, number], steps: number): Array<[number, number]> {
  const points: Array<[number, number]> = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const u = 1 - t;
    points.push([
      u ** 3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t ** 3 * p3[0],
      u ** 3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t ** 3 * p3[1],
    ]);
  }
  return points;
}

const GLYPHS: Record<string, string[]> = {
  V: ['#...#', '#...#', '#...#', '#...#', '.#.#.', '.#.#.', '..#..'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
};

export function fillText(image: ImageData, word: string, x: number, y: number, scale: number, color: Rgb): void {
  let cursor = x;
  for (const char of word) {
    const glyph = GLYPHS[char];
    if (!glyph) {
      cursor += 6 * scale;
      continue;
    }
    for (let row = 0; row < glyph.length; row += 1) {
      for (let col = 0; col < glyph[row].length; col += 1) {
        if (glyph[row][col] !== '#') continue;
        fillRect(image, cursor + col * scale, y + row * scale, scale, scale, color);
      }
    }
    cursor += 6 * scale;
  }
}

const GREEN: Rgb = { r: 31, g: 85, b: 54 };
const INK: Rgb = { r: 24, g: 35, b: 30 };

/** Flat three-colour logo: green ring, green dot, near-black wordmark. */
export function flatLogoFixture(): DrawnImage {
  const image = blank(360, 220);
  strokeCircle(image, 92, 110, 58, 8, GREEN);
  fillCircle(image, 92, 110, 14, GREEN);
  fillText(image, 'VECTRAA', 176, 86, 4, INK);
  return { image, width: 360, height: 220, inks: [GREEN, INK] };
}

export function signatureFixture(): DrawnImage {
  const image = blank(460, 180);
  const ink = { r: 22, g: 22, b: 24 };
  strokePolyline(image, cubicPoints([28, 100], [90, 24], [150, 150], [230, 48], 70), 3.2, ink);
  strokePolyline(image, cubicPoints([210, 78], [270, 28], [320, 140], [430, 64], 70), 2.6, ink);
  strokePolyline(image, cubicPoints([36, 128], [140, 168], [250, 40], [420, 132], 80), 2.2, ink);
  fillCircle(image, 248, 58, 3.2, ink);
  return { image, width: 460, height: 180, inks: [ink] };
}

export function lineArtFixture(): DrawnImage {
  const image = blank(300, 220);
  const ink = { r: 10, g: 10, b: 12 };
  strokePolyline(image, [[24, 28], [250, 28], [250, 180], [24, 180], [24, 28]], 3, ink);
  strokePolyline(image, [[70, 52], [200, 78]], 3, ink);
  strokeCircle(image, 86, 142, 22, 3, ink);
  return { image, width: 300, height: 220, inks: [ink] };
}

export function illustrationFixture(): DrawnImage {
  const red = { r: 214, g: 48, b: 42 };
  const blue = { r: 36, g: 92, b: 196 };
  const yellow = { r: 236, g: 176, b: 32 };
  const purple = { r: 132, g: 42, b: 168 };
  const teal = { r: 18, g: 148, b: 132 };
  const orange = { r: 224, g: 112, b: 28 };
  const image = blank(320, 220);
  fillCircle(image, 62, 64, 36, red);
  fillCircle(image, 160, 70, 40, blue);
  fillRect(image, 220, 36, 72, 70, purple);
  fillRect(image, 36, 130, 110, 58, yellow);
  fillCircle(image, 200, 158, 30, teal);
  fillRect(image, 246, 128, 52, 58, orange);
  return { image, width: 320, height: 220, inks: [red, blue, yellow, purple, teal, orange] };
}

export interface VentureMarkFixture extends DrawnImage {
  blue: Rgb;
  orange: Rgb;
  ink: Rgb;
  ring: { cx: number; cy: number; radius: number; width: number };
  /** Centreline of the thin blue wave, ending at the pointed tip. */
  wave: Array<[number, number]>;
  tip: [number, number];
}

const VENTURE_BLUE: Rgb = { r: 22, g: 78, b: 168 };
const VENTURE_ORANGE_DARK: Rgb = { r: 226, g: 96, b: 18 };
const VENTURE_ORANGE_LIGHT: Rgb = { r: 252, g: 176, b: 62 };
const VENTURE_INK: Rgb = { r: 26, g: 30, b: 38 };

/**
 * Synthetic stand-in for a compact brand mark: a blue ring around a serif N,
 * an orange swoosh with a soft gradient, a thin blue wave that ends in a
 * point, and a two-line sans wordmark. Edges are antialiased and lightly
 * jittered the way a real logo raster is.
 */
export function ventureMarkFixture(): VentureMarkFixture {
  const width = 680;
  const height = 380;
  const image = blank(width, height);
  const ring = { cx: 148, cy: 132, radius: 86, width: 14 };
  strokeCircle(image, ring.cx, ring.cy, ring.radius, ring.width, VENTURE_BLUE);
  drawSerifN(image, ring.cx, ring.cy, VENTURE_BLUE);

  const swoosh = cubicPoints([196, 168], [300, 236], [430, 78], [610, 132], 90);
  strokeGradient(image, swoosh, 20, VENTURE_ORANGE_DARK, VENTURE_ORANGE_LIGHT);

  const wave = cubicPoints([214, 196], [320, 248], [450, 118], [632, 156], 100);
  const waveWidths = wave.map((_, index) => {
    const t = index / (wave.length - 1);
    if (t < 0.86) return 2.15;
    return 2.15 * (1 - (t - 0.86) / 0.14);
  });
  strokeVariable(image, wave, waveWidths, VENTURE_BLUE);

  drawWordmark(image, 'NSOUL', 236, 214, 50, VENTURE_INK);
  drawWordmark(image, 'VENTURES', 238, 276, 26, VENTURE_INK);
  jitterInkEdges(image, 0.55);

  return {
    image,
    width,
    height,
    inks: [VENTURE_BLUE, VENTURE_ORANGE_DARK, VENTURE_INK],
    blue: VENTURE_BLUE,
    orange: VENTURE_ORANGE_DARK,
    ink: VENTURE_INK,
    ring,
    wave,
    tip: wave[wave.length - 1],
  };
}

function drawSerifN(image: ImageData, cx: number, cy: number, color: Rgb): void {
  const stem = 13;
  const height = 92;
  const top = cy - height / 2;
  const bottom = cy + height / 2;
  fillPolygon(image, serifStem(cx - 28, top, bottom, stem, 24), color);
  fillPolygon(image, serifStem(cx + 28, top, bottom, stem, 24), color);
  const inset = 8;
  fillPolygon(image, [
    [cx - 28 + stem / 2, top + inset],
    [cx - 28 + stem / 2 + 12, top + inset],
    [cx + 28 - stem / 2, bottom - inset],
    [cx + 28 - stem / 2 - 12, bottom - inset],
  ], color);
}

function serifStem(x: number, top: number, bottom: number, stem: number, serif: number): Array<[number, number]> {
  const half = stem / 2;
  const wing = serif / 2;
  const bar = Math.max(4.5, stem * 0.46);
  return [
    [x - wing, top],
    [x + wing, top],
    [x + wing, top + bar],
    [x + half, top + bar],
    [x + half, bottom - bar],
    [x + wing, bottom - bar],
    [x + wing, bottom],
    [x - wing, bottom],
    [x - wing, bottom - bar],
    [x - half, bottom - bar],
    [x - half, top + bar],
    [x - wing, top + bar],
  ];
}

function drawWordmark(image: ImageData, word: string, x: number, y: number, cap: number, color: Rgb): void {
  let cursor = x;
  const gap = cap * 0.16;
  for (const char of word) {
    cursor += drawSansGlyph(image, char, cursor, y, cap, color) + gap;
  }
}

function drawSansGlyph(image: ImageData, char: string, x: number, y: number, cap: number, color: Rgb): number {
  const u = (px: number, py: number): [number, number] => [x + px * cap, y + py * cap];
  const rect = (x0: number, y0: number, x1: number, y1: number) => {
    fillPolygon(image, [u(x0, y0), u(x1, y0), u(x1, y1), u(x0, y1)], color);
  };
  const thick = 0.2;
  switch (char) {
    case 'N':
      rect(0.02, 0, 0.02 + thick, 1);
      rect(0.72 - thick, 0, 0.72, 1);
      fillPolygon(image, [u(0.18, 0.02), u(0.18 + thick, 0.02), u(0.72, 0.98), u(0.72 - thick, 0.98)], color);
      return cap * 0.74;
    case 'S':
      fillPolygon(image, ribbon(sampleCubic([0.7, 0.16], [0.08, 0.02], [0.02, 0.48], [0.62, 0.42], 16)
        .concat(sampleCubic([0.62, 0.42], [1.02, 0.38], [0.96, 0.98], [0.16, 0.84], 16)), thick * 0.92)
        .map(([px, py]) => u(px, py)), color);
      return cap * 0.72;
    case 'O':
      strokeCircle(image, x + cap * 0.38, y + cap * 0.5, cap * 0.34, cap * thick, color);
      return cap * 0.78;
    case 'U':
      fillPolygon(image, ribbon(sampleCubic([0.12, 0.02], [0.12, 0.78], [0.12, 1.02], [0.4, 1.02], 12)
        .concat(sampleCubic([0.4, 1.02], [0.7, 1.02], [0.7, 0.78], [0.7, 0.02], 12)), thick * 0.85)
        .map(([px, py]) => u(px, py)), color);
      return cap * 0.82;
    case 'L':
      rect(0.04, 0, 0.04 + thick, 1);
      rect(0.04, 1 - thick, 0.62, 1);
      return cap * 0.66;
    case 'V':
      fillPolygon(image, ribbon([[0.08, 0], [0.4, 1], [0.72, 0]], thick * 0.85).map(([px, py]) => u(px, py)), color);
      return cap * 0.8;
    case 'E':
      rect(0.04, 0, 0.04 + thick, 1);
      rect(0.04, 0, 0.66, thick);
      rect(0.04, 0.5 - thick / 2, 0.56, 0.5 + thick / 2);
      rect(0.04, 1 - thick, 0.66, 1);
      return cap * 0.7;
    case 'T':
      rect(0, 0, 0.72, thick);
      rect(0.36 - thick / 2, 0, 0.36 + thick / 2, 1);
      return cap * 0.74;
    case 'R':
      rect(0.04, 0, 0.04 + thick, 1);
      strokeCircle(image, x + cap * 0.34, y + cap * 0.24, cap * 0.2, cap * thick * 0.85, color);
      fillPolygon(image, ribbon([[0.3, 0.46], [0.66, 1]], thick * 0.8).map(([px, py]) => u(px, py)), color);
      return cap * 0.74;
    default:
      return cap * 0.4;
  }
}

function sampleCubic(p0: [number, number], p1: [number, number], p2: [number, number], p3: [number, number], steps: number): Array<[number, number]> {
  return cubicPoints(p0, p1, p2, p3, steps);
}

function ribbon(points: Array<[number, number]>, width: number): Array<[number, number]> {
  if (points.length < 2) return points.slice();
  const half = width / 2;
  const left: Array<[number, number]> = [];
  const right: Array<[number, number]> = [];
  for (let index = 0; index < points.length; index += 1) {
    const prev = points[Math.max(0, index - 1)];
    const next = points[Math.min(points.length - 1, index + 1)];
    let dx = next[0] - prev[0];
    let dy = next[1] - prev[1];
    const length = Math.hypot(dx, dy) || 1;
    dx /= length;
    dy /= length;
    left.push([points[index][0] - dy * half, points[index][1] + dx * half]);
    right.push([points[index][0] + dy * half, points[index][1] - dx * half]);
  }
  return [...left, ...right.reverse()];
}

function strokeGradient(image: ImageData, points: Array<[number, number]>, width: number, from: Rgb, to: Rgb): void {
  for (let index = 0; index < points.length; index += 1) {
    const t = index / Math.max(1, points.length - 1);
    fillCircle(image, points[index][0], points[index][1], width / 2, mixRgb(from, to, t));
  }
}

function strokeVariable(image: ImageData, points: Array<[number, number]>, widths: number[], color: Rgb): void {
  for (let index = 0; index < points.length; index += 1) {
    const radius = Math.max(0, widths[index] / 2);
    if (radius <= 0.05) continue;
    fillCircle(image, points[index][0], points[index][1], radius, color);
  }
}

function mixRgb(from: Rgb, to: Rgb, t: number): Rgb {
  const mix = Math.max(0, Math.min(1, t));
  return {
    r: Math.round(from.r + (to.r - from.r) * mix),
    g: Math.round(from.g + (to.g - from.g) * mix),
    b: Math.round(from.b + (to.b - from.b) * mix),
  };
}

export function fillPolygon(image: ImageData, polygon: Array<[number, number]>, color: Rgb): void {
  if (polygon.length < 3) return;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const [x, y] of polygon) {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }
  const x0 = Math.max(0, Math.floor(minX));
  const y0 = Math.max(0, Math.floor(minY));
  const x1 = Math.min(image.width - 1, Math.ceil(maxX));
  const y1 = Math.min(image.height - 1, Math.ceil(maxY));
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      let cover = 0;
      for (let sy = 0; sy < 4; sy += 1) {
        for (let sx = 0; sx < 4; sx += 1) {
          if (pointInPolygon(x + (sx + 0.5) / 4, y + (sy + 0.5) / 4, polygon)) cover += 1;
        }
      }
      if (cover) blend(image, x, y, color, cover / 16);
    }
  }
}

function pointInPolygon(x: number, y: number, polygon: Array<[number, number]>): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    if ((yi > y) === (yj > y)) continue;
    const cross = ((xj - xi) * (y - yi)) / ((yj - yi) || 1e-9) + xi;
    if (x < cross) inside = !inside;
  }
  return inside;
}

function jitterInkEdges(image: ImageData, amplitude: number): void {
  const copy = new Uint8ClampedArray(image.data);
  for (let y = 1; y < image.height - 1; y += 1) {
    for (let x = 1; x < image.width - 1; x += 1) {
      const i = (y * image.width + x) * 4;
      const left = i - 4;
      const up = i - image.width * 4;
      const edge = channelGap(copy, i, left) + channelGap(copy, i, up);
      if (edge < 28) continue;
      const shift = (hash01(x, y) - 0.5) * amplitude;
      const source = shift > 0 ? left : up;
      const t = Math.min(0.85, Math.abs(shift));
      image.data[i] = Math.round(copy[i] * (1 - t) + copy[source] * t);
      image.data[i + 1] = Math.round(copy[i + 1] * (1 - t) + copy[source + 1] * t);
      image.data[i + 2] = Math.round(copy[i + 2] * (1 - t) + copy[source + 2] * t);
    }
  }
}

function channelGap(data: Uint8ClampedArray, a: number, b: number): number {
  return Math.abs(data[a] - data[b]) + Math.abs(data[a + 1] - data[b + 1]) + Math.abs(data[a + 2] - data[b + 2]);
}

function hash01(x: number, y: number): number {
  let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
