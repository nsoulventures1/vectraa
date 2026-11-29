import type { Pt } from './svgGeometry';
import { parseSvgDrawing } from './svgGeometry';

export interface SmoothnessReport {
  score: number;
  flipsPer100: number;
  fragmentRatio: number;
  perimeter: number;
}

/**
 * Smoothness of the vector itself. A pixel staircase flips direction every
 * sample; real corners and fitted curves do not. Speck-sized paths, the usual
 * remains of a broken hairline, count as rough even when each speck is square.
 */
export function measureEdgeSmoothness(svg: string): SmoothnessReport {
  let perimeter = 0;
  let flips = 0;
  let fragmentPerimeter = 0;
  for (const shape of parseSvgDrawing(svg)) {
    if (shape.op === 'circle') {
      const length = 2 * Math.PI * Math.max(0, shape.r);
      perimeter += length;
      if (shape.r > 0 && shape.r <= 3.5) fragmentPerimeter += length;
      continue;
    }
    if (shape.op === 'line') {
      const length = Math.hypot(shape.x2 - shape.x1, shape.y2 - shape.y1);
      perimeter += length;
      if (length <= 8) fragmentPerimeter += length;
      continue;
    }
    if (shape.op === 'rect') {
      const length = 2 * (Math.abs(shape.width) + Math.abs(shape.height));
      perimeter += length;
      if (Math.max(Math.abs(shape.width), Math.abs(shape.height)) <= 7) fragmentPerimeter += length;
      continue;
    }
    for (const subpath of shape.subpaths) {
      const length = polylineLength(subpath);
      if (length < 1) continue;
      perimeter += length;
      flips += directionFlips(resample(subpath, 1.45));
      const bounds = bbox(subpath);
      if (Math.max(bounds.width, bounds.height) <= 7 && length <= 30) fragmentPerimeter += length;
    }
  }
  const flipsPer100 = perimeter > 0 ? (flips / perimeter) * 100 : 0;
  const fragmentRatio = perimeter > 0 ? fragmentPerimeter / perimeter : 0;
  const curveScore = Math.max(0, 100 - Math.max(0, flipsPer100 - 8) * 2.5);
  // Broken hairlines show up as many speck-sized paths. That has to move the
  // score well below the old blanket 90, not just shave a few points.
  const fragmentPenalty = Math.min(0.75, fragmentRatio * 1.6);
  const score = Math.max(0, Math.min(100, Math.round(curveScore * (1 - fragmentPenalty))));
  return { score, flipsPer100, fragmentRatio, perimeter };
}

/**
 * Coverage alone used to leave a visibly rough logo in the 90s, because a
 * wobbly outline can still paint the same pixels. Smoothness pulls that score
 * down; a crisp trace keeps most of the coverage score.
 */
export function combineLogoScore(structural: number, coverage: number, smoothness: number): number {
  const base = Math.max(0, Math.min(structural, coverage, 100));
  const smooth = Math.max(0, Math.min(100, smoothness)) / 100;
  return Math.max(0, Math.min(100, Math.round(base * (0.38 + 0.62 * smooth))));
}

function directionFlips(points: Pt[]): number {
  if (points.length < 4) return 0;
  let flips = 0;
  let previous = 0;
  for (let index = 1; index < points.length - 1; index += 1) {
    const turn = signedTurn(points[index - 1], points[index], points[index + 1]);
    if (Math.abs(turn) < 16) continue;
    if (Math.abs(previous) >= 16 && Math.sign(turn) !== Math.sign(previous)) flips += 1;
    previous = turn;
  }
  return flips;
}

function resample(points: Pt[], spacing: number): Pt[] {
  if (points.length < 2) return points.slice();
  const out: Pt[] = [{ ...points[0] }];
  let since = 0;
  for (let index = 1; index < points.length; index += 1) {
    const from = points[index - 1];
    const to = points[index];
    const segment = Math.hypot(to.x - from.x, to.y - from.y);
    if (segment < 1e-6) continue;
    let walked = 0;
    while (since + (segment - walked) >= spacing) {
      const need = spacing - since;
      walked += need;
      const t = walked / segment;
      out.push({ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t });
      since = 0;
    }
    since += segment - walked;
  }
  return out.length >= 2 ? out : points.slice();
}

function polylineLength(points: Pt[]): number {
  let length = 0;
  for (let index = 1; index < points.length; index += 1) length += Math.hypot(points[index].x - points[index - 1].x, points[index].y - points[index - 1].y);
  return length;
}

function bbox(points: Pt[]): { width: number; height: number } {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const point of points) {
    minX = Math.min(minX, point.x);
    minY = Math.min(minY, point.y);
    maxX = Math.max(maxX, point.x);
    maxY = Math.max(maxY, point.y);
  }
  return { width: maxX - minX, height: maxY - minY };
}

function signedTurn(a: Pt, b: Pt, c: Pt): number {
  const v1x = b.x - a.x;
  const v1y = b.y - a.y;
  const v2x = c.x - b.x;
  const v2y = c.y - b.y;
  return Math.atan2(v1x * v2y - v1y * v2x, v1x * v2x + v1y * v2y) * 180 / Math.PI;
}
