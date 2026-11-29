import type { MaskComponent } from './primitives';

interface Pt {
  x: number;
  y: number;
}

export interface FitTolerances {
  straight: number;
  curve: number;
  cornerDegrees: number;
}

/**
 * Fit one mask component to a short SVG path. Near-straight runs become single
 * lines, circular runs become arcs, and the remaining bends become cubics.
 * Corners — serifs, joins, pointed tips — stay put.
 */
export function fitComponentContours(
  width: number,
  height: number,
  component: MaskComponent,
  labels: Int32Array,
  tolerances: FitTolerances,
): string {
  if (component.area < 6) return '';
  const loops = contourLoops(labels, width, height, component);
  return loops
    .map((loop) => fitLoop(loop, tolerances))
    .filter((path) => path.length > 0)
    .join(' ');
}

function contourLoops(labels: Int32Array, width: number, height: number, component: MaskComponent): Pt[][] {
  const id = component.id;
  const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < width && y < height && labels[y * width + x] === id;
  const outgoing = new Map<string, Pt[]>();
  const add = (x0: number, y0: number, x1: number, y1: number) => {
    const key = `${x0},${y0}`;
    const list = outgoing.get(key);
    if (list) list.push({ x: x1, y: y1 });
    else outgoing.set(key, [{ x: x1, y: y1 }]);
  };

  for (let y = component.minY; y <= component.maxY + 1; y += 1) {
    for (let x = component.minX; x <= component.maxX; x += 1) {
      const below = inside(x, y);
      const above = inside(x, y - 1);
      if (below && !above) add(x, y, x + 1, y);
      else if (above && !below) add(x + 1, y, x, y);
    }
  }
  for (let x = component.minX; x <= component.maxX + 1; x += 1) {
    for (let y = component.minY; y <= component.maxY; y += 1) {
      const right = inside(x, y);
      const left = inside(x - 1, y);
      if (right && !left) add(x, y + 1, x, y);
      else if (left && !right) add(x, y, x, y + 1);
    }
  }

  const loops: Pt[][] = [];
  for (const [startKey, ends] of outgoing) {
    while (ends.length) {
      const [sx, sy] = startKey.split(',').map(Number);
      const loop: Pt[] = [{ x: sx, y: sy }];
      let current = { x: sx, y: sy };
      let guard = width * height * 4;
      while (guard > 0) {
        guard -= 1;
        const nexts = outgoing.get(`${current.x},${current.y}`);
        const next = nexts?.pop();
        if (!next) break;
        if (next.x === sx && next.y === sy) {
          loop.push(next);
          break;
        }
        loop.push(next);
        current = next;
      }
      if (loop.length > 8 && Math.abs(polygonArea(loop)) >= 14) loops.push(loop);
    }
  }
  return loops;
}

function polygonArea(loop: Pt[]): number {
  let area = 0;
  for (let index = 0; index < loop.length - 1; index += 1) {
    area += loop[index].x * loop[index + 1].y - loop[index + 1].x * loop[index].y;
  }
  return area / 2;
}

function fitLoop(loop: Pt[], tolerances: FitTolerances): string {
  const open = loop.length > 1 && same(loop[0], loop[loop.length - 1]) ? loop.slice(0, -1) : loop.slice();
  const compact = dropCollinear(open);
  if (compact.length < 4) return '';
  let corners = cornerIndexes(compact, tolerances.cornerDegrees);
  if (corners.length < 2) corners = oppositeBreaks(compact);
  corners.sort((a, b) => a - b);
  const start = compact[corners[0]];
  const commands = [`M${fmt(start.x)} ${fmt(start.y)}`];
  for (let index = 0; index < corners.length; index += 1) {
    const from = corners[index];
    const to = corners[(index + 1) % corners.length];
    commands.push(fitSpan(sliceCyclic(compact, from, to, compact.length), tolerances, 0));
  }
  commands.push('Z');
  return commands.join(' ');
}

function fitSpan(points: Pt[], tolerances: FitTolerances, depth: number): string {
  if (points.length < 2) return '';
  const end = points[points.length - 1];
  if (points.length === 2 || isNearlyStraight(points, tolerances.straight)) return `L${fmt(end.x)} ${fmt(end.y)}`;
  if (depth > 12 || points.length < 5) {
    return points.slice(1).map((point) => `L${fmt(point.x)} ${fmt(point.y)}`).join(' ');
  }
  const arc = tryArc(points, tolerances.curve);
  if (arc) return arc;
  const curve = tryBezier(points);
  if (curve && curve.max <= tolerances.curve) return cubicCommand(points, curve.c1, curve.c2);
  const splitAt = Math.max(1, Math.min(points.length - 2, curve?.index ?? Math.floor(points.length / 2)));
  return `${fitSpan(points.slice(0, splitAt + 1), tolerances, depth + 1)} ${fitSpan(points.slice(splitAt), tolerances, depth + 1)}`;
}

function isNearlyStraight(points: Pt[], tolerance: number): boolean {
  const max = maxChordDistance(points);
  if (max <= tolerance) return true;
  return max <= tolerance * 1.85 && signedConsistency(points) < 0.62;
}

function signedConsistency(points: Pt[]): number {
  const start = points[0];
  const end = points[points.length - 1];
  let positive = 0;
  let negative = 0;
  for (let index = 1; index < points.length - 1; index += 1) {
    const signed = signedDistance(points[index], start, end);
    if (signed > 0.15) positive += signed;
    else if (signed < -0.15) negative -= signed;
  }
  const total = positive + negative;
  if (total < 1e-6) return 0;
  return Math.abs(positive - negative) / total;
}

function tryArc(points: Pt[], tolerance: number): string | null {
  const start = points[0];
  const mid = points[Math.floor(points.length / 2)];
  const end = points[points.length - 1];
  const circle = circumcircle(start, mid, end);
  if (!circle || circle.r < 3 || circle.r > 280) return null;
  let worst = 0;
  for (const point of points) {
    worst = Math.max(worst, Math.abs(Math.hypot(point.x - circle.cx, point.y - circle.cy) - circle.r));
  }
  if (worst > tolerance) return null;
  const sweep = sweepFlag(circle, start, mid, end);
  const large = arcAngle(circle, start, end, sweep) > Math.PI ? 1 : 0;
  const radius = fmt(circle.r);
  return `A${radius} ${radius} 0 ${large} ${sweep} ${fmt(end.x)} ${fmt(end.y)}`;
}

function circumcircle(a: Pt, b: Pt, c: Pt): { cx: number; cy: number; r: number } | null {
  const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
  if (Math.abs(d) < 1e-4) return null;
  const a2 = a.x * a.x + a.y * a.y;
  const b2 = b.x * b.x + b.y * b.y;
  const c2 = c.x * c.x + c.y * c.y;
  const cx = (a2 * (b.y - c.y) + b2 * (c.y - a.y) + c2 * (a.y - b.y)) / d;
  const cy = (a2 * (c.x - b.x) + b2 * (a.x - c.x) + c2 * (b.x - a.x)) / d;
  const r = Math.hypot(a.x - cx, a.y - cy);
  if (!Number.isFinite(r) || r < 0.5) return null;
  return { cx, cy, r };
}

function sweepFlag(circle: { cx: number; cy: number }, start: Pt, mid: Pt, end: Pt): 0 | 1 {
  const startAngle = Math.atan2(start.y - circle.cy, start.x - circle.cx);
  const midAngle = normalize(Math.atan2(mid.y - circle.cy, mid.x - circle.cx) - startAngle);
  const endAngle = normalize(Math.atan2(end.y - circle.cy, end.x - circle.cx) - startAngle);
  return midAngle <= endAngle ? 1 : 0;
}

function arcAngle(circle: { cx: number; cy: number }, start: Pt, end: Pt, sweep: 0 | 1): number {
  const startAngle = Math.atan2(start.y - circle.cy, start.x - circle.cx);
  const endAngle = Math.atan2(end.y - circle.cy, end.x - circle.cx);
  const delta = normalize(endAngle - startAngle);
  return sweep === 1 ? delta : Math.PI * 2 - delta;
}

function normalize(angle: number): number {
  const turn = angle % (Math.PI * 2);
  return turn < 0 ? turn + Math.PI * 2 : turn;
}

function tryBezier(points: Pt[]): { max: number; index: number; c1: Pt; c2: Pt } | null {
  const start = points[0];
  const end = points[points.length - 1];
  const chord = Math.hypot(end.x - start.x, end.y - start.y);
  if (chord < 1e-3) return null;
  const forward = tangent(points, true);
  const backward = tangent(points, false);
  let best: { max: number; index: number; c1: Pt; c2: Pt } | null = null;
  for (const scale of [0.25, 0.35, 0.5, 0.65]) {
    const length = chord * scale;
    const c1 = { x: start.x + forward.x * length, y: start.y + forward.y * length };
    const c2 = { x: end.x - backward.x * length, y: end.y - backward.y * length };
    let max = 0;
    let index = Math.floor(points.length / 2);
    for (let i = 1; i < points.length - 1; i += 1) {
      const t = i / (points.length - 1);
      const point = cubicAt(start, c1, c2, end, t);
      const distance = Math.hypot(point.x - points[i].x, point.y - points[i].y);
      if (distance > max) {
        max = distance;
        index = i;
      }
    }
    if (!best || max < best.max) best = { max, index, c1, c2 };
  }
  return best;
}

function cubicCommand(points: Pt[], c1: Pt, c2: Pt): string {
  const end = points[points.length - 1];
  return `C${fmt(c1.x)} ${fmt(c1.y)} ${fmt(c2.x)} ${fmt(c2.y)} ${fmt(end.x)} ${fmt(end.y)}`;
}

function cubicAt(p0: Pt, c1: Pt, c2: Pt, p3: Pt, t: number): Pt {
  const u = 1 - t;
  return {
    x: u ** 3 * p0.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t ** 3 * p3.x,
    y: u ** 3 * p0.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t ** 3 * p3.y,
  };
}

function tangent(points: Pt[], atStart: boolean): Pt {
  const count = Math.min(4, points.length - 1);
  const origin = atStart ? points[0] : points[points.length - 1];
  const far = atStart ? points[count] : points[points.length - 1 - count];
  const dx = atStart ? far.x - origin.x : origin.x - far.x;
  const dy = atStart ? far.y - origin.y : origin.y - far.y;
  const length = Math.hypot(dx, dy) || 1;
  return { x: dx / length, y: dy / length };
}

function cornerIndexes(points: Pt[], minimum: number): number[] {
  const indexes: number[] = [];
  for (let index = 0; index < points.length; index += 1) {
    const prev = pointAtLeast(points, index, -1, 5.4);
    const next = pointAtLeast(points, index, 1, 5.4);
    if (turnDegrees(prev, points[index], next) >= minimum) indexes.push(index);
  }
  return dedupeCorners(points, indexes);
}

function dedupeCorners(points: Pt[], indexes: number[]): number[] {
  if (indexes.length < 3) return indexes;
  const kept: number[] = [];
  for (const index of indexes) {
    const previous = kept[kept.length - 1];
    if (previous === undefined || chord(points[previous], points[index]) >= 4.5) kept.push(index);
  }
  if (kept.length >= 2 && chord(points[kept[0]], points[kept[kept.length - 1]]) < 4.5) kept.pop();
  return kept;
}

function pointAtLeast(points: Pt[], index: number, direction: number, minimum: number): Pt {
  const count = points.length;
  let walked = 0;
  let cursor = index;
  while (walked < count) {
    cursor = (cursor + direction + count) % count;
    walked += 1;
    if (chord(points[cursor], points[index]) >= minimum) return points[cursor];
  }
  return points[(index + direction + count) % count];
}

function oppositeBreaks(points: Pt[]): number[] {
  let far = 0;
  let farDistance = -1;
  const cx = points.reduce((sum, point) => sum + point.x, 0) / points.length;
  const cy = points.reduce((sum, point) => sum + point.y, 0) / points.length;
  points.forEach((point, index) => {
    const distance = (point.x - cx) ** 2 + (point.y - cy) ** 2;
    if (distance > farDistance) {
      farDistance = distance;
      far = index;
    }
  });
  let opposite = (far + Math.floor(points.length / 2)) % points.length;
  points.forEach((point, index) => {
    const distance = (point.x - points[far].x) ** 2 + (point.y - points[far].y) ** 2;
    if (distance > (points[opposite].x - points[far].x) ** 2 + (points[opposite].y - points[far].y) ** 2) opposite = index;
  });
  if (opposite === far) opposite = (far + Math.max(1, Math.floor(points.length / 2))) % points.length;
  return [far, opposite];
}

function sliceCyclic(points: Pt[], from: number, to: number, count: number): Pt[] {
  const span: Pt[] = [points[from]];
  let index = from;
  let guard = count + 2;
  while (index !== to && guard > 0) {
    guard -= 1;
    index = (index + 1) % count;
    span.push(points[index]);
  }
  return span;
}

function dropCollinear(points: Pt[]): Pt[] {
  if (points.length <= 4) return points.slice();
  const kept: Pt[] = [];
  for (let index = 0; index < points.length; index += 1) {
    const prev = points[(index - 1 + points.length) % points.length];
    const next = points[(index + 1) % points.length];
    if (Math.abs(signedDistance(points[index], prev, next)) > 0.02) kept.push(points[index]);
  }
  return kept.length >= 4 ? kept : points.slice();
}

function maxChordDistance(points: Pt[]): number {
  let max = 0;
  for (let index = 1; index < points.length - 1; index += 1) {
    max = Math.max(max, Math.abs(signedDistance(points[index], points[0], points[points.length - 1])));
  }
  return max;
}

function signedDistance(point: Pt, a: Pt, b: Pt): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy);
  if (length < 1e-6) return Math.hypot(point.x - a.x, point.y - a.y);
  return ((point.x - a.x) * dy - (point.y - a.y) * dx) / length;
}

function turnDegrees(a: Pt, b: Pt, c: Pt): number {
  const v1x = b.x - a.x;
  const v1y = b.y - a.y;
  const v2x = c.x - b.x;
  const v2y = c.y - b.y;
  return Math.abs(Math.atan2(v1x * v2y - v1y * v2x, v1x * v2x + v1y * v2y) * 180 / Math.PI);
}

function chord(a: Pt, b: Pt): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function same(a: Pt, b: Pt): boolean {
  return a.x === b.x && a.y === b.y;
}

function fmt(value: number): string {
  return Number(value.toFixed(2)).toString();
}
