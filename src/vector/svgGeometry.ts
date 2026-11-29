import type { Rgb } from './color';

export interface Pt { x: number; y: number }

export type DrawOp =
  | { op: 'fill'; color: Rgb; subpaths: Pt[][] }
  | { op: 'circle'; color: Rgb; cx: number; cy: number; r: number; filled: boolean; strokeWidth: number }
  | { op: 'rect'; color: Rgb; x: number; y: number; width: number; height: number; filled: boolean; strokeWidth: number }
  | { op: 'line'; color: Rgb; x1: number; y1: number; x2: number; y2: number; strokeWidth: number };

/** Flatten the SVG subset Vectraa emits. No DOM and no upload. */
export function parseSvgDrawing(svg: string): DrawOp[] {
  const ops: DrawOp[] = [];
  const stack = [{ x: 0, y: 0 }];
  const tag = /<\/?g\b[^>]*>|<(?:path|circle|rect|line)\b[^>]*\/?>/gi;
  for (const match of svg.matchAll(tag)) {
    const text = match[0];
    if (/^<g\b/i.test(text)) {
      const current = stack[stack.length - 1];
      const translate = text.match(/translate\(\s*(-?\d*\.?\d+)(?:[\s,]+(-?\d*\.?\d+))?\s*\)/i);
      stack.push({
        x: current.x + (translate ? Number(translate[1]) : 0),
        y: current.y + (translate ? Number(translate[2] ?? 0) : 0),
      });
      continue;
    }
    if (/^<\/g/i.test(text)) {
      if (stack.length > 1) stack.pop();
      continue;
    }
    const shape = parseShape(text, stack[stack.length - 1]);
    if (shape) ops.push(shape);
  }
  return ops;
}

function parseShape(tag: string, origin: { x: number; y: number }): DrawOp | null {
  const fill = readRgb(tag, 'fill');
  const stroke = readRgb(tag, 'stroke');
  const strokeWidth = readNumber(tag, 'stroke-width') ?? 0;
  const name = tag.match(/^<([a-z]+)/i)?.[1]?.toLowerCase();
  if (name === 'circle') {
    const color = fill ?? stroke;
    if (!color) return null;
    return { op: 'circle', color, cx: origin.x + (readNumber(tag, 'cx') ?? 0), cy: origin.y + (readNumber(tag, 'cy') ?? 0), r: readNumber(tag, 'r') ?? 0, filled: Boolean(fill), strokeWidth: fill ? 0 : strokeWidth };
  }
  if (name === 'rect') {
    const color = fill ?? stroke;
    if (!color) return null;
    return { op: 'rect', color, x: origin.x + (readNumber(tag, 'x') ?? 0), y: origin.y + (readNumber(tag, 'y') ?? 0), width: readNumber(tag, 'width') ?? 0, height: readNumber(tag, 'height') ?? 0, filled: Boolean(fill), strokeWidth: fill ? 0 : strokeWidth };
  }
  if (name === 'line') {
    if (!stroke || strokeWidth <= 0) return null;
    return { op: 'line', color: stroke, x1: origin.x + (readNumber(tag, 'x1') ?? 0), y1: origin.y + (readNumber(tag, 'y1') ?? 0), x2: origin.x + (readNumber(tag, 'x2') ?? 0), y2: origin.y + (readNumber(tag, 'y2') ?? 0), strokeWidth };
  }
  if (name !== 'path' || !fill) return null;
  const data = tag.match(/\sd="([^"]*)"/i)?.[1];
  if (!data) return null;
  const subpaths = flattenPath(data).map((path) => path.map((point) => ({ x: point.x + origin.x, y: point.y + origin.y })));
  return subpaths.length ? { op: 'fill', color: fill, subpaths } : null;
}

export function flattenPath(data: string): Pt[][] {
  const tokens = data.match(/[MmLlHhVvCcQqAaZz]|-?\d*\.?\d+(?:e[-+]?\d+)?/gi) ?? [];
  const subpaths: Pt[][] = [];
  let current: Pt[] = [];
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  let index = 0;
  const read = () => Number(tokens[index++]);
  const push = (point: Pt) => {
    const last = current[current.length - 1];
    if (!last || last.x !== point.x || last.y !== point.y) current.push(point);
    cx = point.x;
    cy = point.y;
  };
  while (index < tokens.length) {
    const command = tokens[index];
    if (!/^[MmLlHhVvCcQqAaZz]$/.test(command)) break;
    index += 1;
    const relative = command === command.toLowerCase();
    const op = command.toUpperCase();
    if (op === 'Z') {
      if (current.length) {
        push({ x: sx, y: sy });
        subpaths.push(current);
      }
      current = [];
      cx = sx;
      cy = sy;
      continue;
    }
    let first = true;
    while (index < tokens.length && !/^[MmLlHhVvCcQqAaZz]$/.test(tokens[index])) {
      const mode = op === 'M' && !first ? 'L' : op;
      if (mode === 'M' || mode === 'L') {
        const point = { x: (relative ? cx : 0) + read(), y: (relative ? cy : 0) + read() };
        if (mode === 'M') {
          if (current.length) subpaths.push(current);
          current = [];
          sx = point.x;
          sy = point.y;
        }
        push(point);
      } else if (mode === 'H') push({ x: (relative ? cx : 0) + read(), y: cy });
      else if (mode === 'V') push({ x: cx, y: (relative ? cy : 0) + read() });
      else if (mode === 'C') {
        const raw = [read(), read(), read(), read(), read(), read()];
        const c1 = { x: (relative ? cx : 0) + raw[0], y: (relative ? cy : 0) + raw[1] };
        const c2 = { x: (relative ? cx : 0) + raw[2], y: (relative ? cy : 0) + raw[3] };
        const end = { x: (relative ? cx : 0) + raw[4], y: (relative ? cy : 0) + raw[5] };
        flattenCubic({ x: cx, y: cy }, c1, c2, end, push);
      } else if (mode === 'Q') {
        const raw = [read(), read(), read(), read()];
        const control = { x: (relative ? cx : 0) + raw[0], y: (relative ? cy : 0) + raw[1] };
        const end = { x: (relative ? cx : 0) + raw[2], y: (relative ? cy : 0) + raw[3] };
        const c1 = { x: cx + (2 / 3) * (control.x - cx), y: cy + (2 / 3) * (control.y - cy) };
        const c2 = { x: end.x + (2 / 3) * (control.x - end.x), y: end.y + (2 / 3) * (control.y - end.y) };
        flattenCubic({ x: cx, y: cy }, c1, c2, end, push);
      } else if (mode === 'A') {
        const rx = Math.abs(read());
        const ry = Math.abs(read());
        read();
        const large = read();
        const sweep = read();
        const end = { x: (relative ? cx : 0) + read(), y: (relative ? cy : 0) + read() };
        flattenArc({ x: cx, y: cy }, end, rx, ry, large !== 0, sweep !== 0, push);
      } else break;
      first = false;
    }
  }
  if (current.length) subpaths.push(current);
  return subpaths.filter((path) => path.length > 1);
}

function flattenCubic(p0: Pt, c1: Pt, c2: Pt, p3: Pt, push: (point: Pt) => void, depth = 0): void {
  const flat = depth > 8 || (pointLineDistance(c1, p0, p3) < 0.35 && pointLineDistance(c2, p0, p3) < 0.35);
  if (flat) {
    push(p3);
    return;
  }
  const m01 = mid(p0, c1);
  const m12 = mid(c1, c2);
  const m23 = mid(c2, p3);
  const m012 = mid(m01, m12);
  const m123 = mid(m12, m23);
  const split = mid(m012, m123);
  flattenCubic(p0, m01, m012, split, push, depth + 1);
  flattenCubic(split, m123, m23, p3, push, depth + 1);
}

function flattenArc(start: Pt, end: Pt, rx: number, ry: number, large: boolean, sweep: boolean, push: (point: Pt) => void): void {
  if (rx < 1e-3 || ry < 1e-3) {
    push(end);
    return;
  }
  const dx = (start.x - end.x) / 2;
  const dy = (start.y - end.y) / 2;
  let radiusX = rx;
  let radiusY = ry;
  const lambda = (dx * dx) / (radiusX * radiusX) + (dy * dy) / (radiusY * radiusY);
  if (lambda > 1) {
    const scale = Math.sqrt(lambda);
    radiusX *= scale;
    radiusY *= scale;
  }
  const sign = large === sweep ? -1 : 1;
  const numerator = radiusX * radiusX * radiusY * radiusY - radiusX * radiusX * dy * dy - radiusY * radiusY * dx * dx;
  const denominator = radiusX * radiusX * dy * dy + radiusY * radiusY * dx * dx;
  const coef = sign * Math.sqrt(Math.max(0, numerator / (denominator || 1)));
  const cxp = coef * (radiusX * dy / radiusY);
  const cyp = coef * (-radiusY * dx / radiusX);
  const cx = cxp + (start.x + end.x) / 2;
  const cy = cyp + (start.y + end.y) / 2;
  const theta = Math.atan2((dy - cyp) / radiusY, (dx - cxp) / radiusX);
  let delta = Math.atan2((-dy - cyp) / radiusY, (-dx - cxp) / radiusX) - theta;
  if (!sweep && delta > 0) delta -= Math.PI * 2;
  if (sweep && delta < 0) delta += Math.PI * 2;
  const steps = Math.max(4, Math.ceil(Math.abs(delta) / (Math.PI / 16)));
  for (let step = 1; step <= steps; step += 1) {
    const angle = theta + delta * (step / steps);
    push({ x: cx + radiusX * Math.cos(angle), y: cy + radiusY * Math.sin(angle) });
  }
}

function mid(a: Pt, b: Pt): Pt {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

function pointLineDistance(point: Pt, a: Pt, b: Pt): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy);
  if (length < 1e-6) return Math.hypot(point.x - a.x, point.y - a.y);
  return Math.abs((point.x - a.x) * dy - (point.y - a.y) * dx) / length;
}

function readNumber(tag: string, name: string): number | null {
  const match = tag.match(new RegExp(`\\b${name}\\s*=\\s*"(-?\\d*\\.?\\d+)"`, 'i'));
  return match ? Number(match[1]) : null;
}

function readRgb(tag: string, name: string): Rgb | null {
  const match = tag.match(new RegExp(`\\b${name}\\s*=\\s*"rgb\\(\\s*(\\d+)\\s*,\\s*(\\d+)\\s*,\\s*(\\d+)\\s*\\)"`, 'i'));
  return match ? { r: Number(match[1]), g: Number(match[2]), b: Number(match[3]) } : null;
}
