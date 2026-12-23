export type Point = { x: number; y: number };

export type Subpath = {
  points: Point[];
  closed: boolean;
};

const COMMAND = /([MmLlHhVvCcSsQqTtAaZz])|([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)/g;

export function flattenPath(d: string, tolerance: number): Subpath[] {
  const tokens = tokenize(d);
  const subpaths: Subpath[] = [];
  let index = 0;
  let cx = 0;
  let cy = 0;
  let startX = 0;
  let startY = 0;
  let lastCubic: Point | null = null;
  let lastQuad: Point | null = null;
  let current: Subpath | null = null;

  const ensure = () => {
    if (!current) {
      current = { points: [{ x: cx, y: cy }], closed: false };
      subpaths.push(current);
    }
    return current;
  };

  const lineTo = (x: number, y: number) => {
    ensure().points.push({ x, y });
    cx = x;
    cy = y;
    lastCubic = null;
    lastQuad = null;
  };

  while (index < tokens.length) {
    const command = tokens[index++];
    if (!command || /^[+-]?(?:\d|\.)/.test(command)) throw new Error('The SVG path data is not valid.');
    const relative = command === command.toLowerCase();
    const kind = command.toUpperCase();

    if (kind === 'Z') {
      if (current) {
        current.closed = true;
        cx = startX;
        cy = startY;
      }
      current = null;
      lastCubic = null;
      lastQuad = null;
      continue;
    }

    const read = (count: number) => {
      const values: number[] = [];
      for (let i = 0; i < count; i += 1) {
        const token = tokens[index++];
        const value = Number(token);
        if (!Number.isFinite(value)) throw new Error('The SVG path data is not valid.');
        values.push(value);
      }
      return values;
    };

    if (kind === 'M') {
      const [x0, y0] = read(2);
      cx = relative ? cx + x0 : x0;
      cy = relative ? cy + y0 : y0;
      startX = cx;
      startY = cy;
      current = { points: [{ x: cx, y: cy }], closed: false };
      subpaths.push(current);
      lastCubic = null;
      lastQuad = null;
      while (index < tokens.length && !/^[A-Za-z]$/.test(tokens[index])) {
        const [x, y] = read(2);
        lineTo(relative ? cx + x : x, relative ? cy + y : y);
      }
      continue;
    }

    if (kind === 'L') {
      do {
        const [x, y] = read(2);
        lineTo(relative ? cx + x : x, relative ? cy + y : y);
      } while (index < tokens.length && !/^[A-Za-z]$/.test(tokens[index]));
      continue;
    }

    if (kind === 'H') {
      do {
        const [x] = read(1);
        lineTo(relative ? cx + x : x, cy);
      } while (index < tokens.length && !/^[A-Za-z]$/.test(tokens[index]));
      continue;
    }

    if (kind === 'V') {
      do {
        const [y] = read(1);
        lineTo(cx, relative ? cy + y : y);
      } while (index < tokens.length && !/^[A-Za-z]$/.test(tokens[index]));
      continue;
    }

    if (kind === 'C' || kind === 'S') {
      do {
        let x1: number;
        let y1: number;
        if (kind === 'C') {
          const values = read(6);
          x1 = relative ? cx + values[0] : values[0];
          y1 = relative ? cy + values[1] : values[1];
          const x2 = relative ? cx + values[2] : values[2];
          const y2 = relative ? cy + values[3] : values[3];
          const x = relative ? cx + values[4] : values[4];
          const y = relative ? cy + values[5] : values[5];
          flattenCubic(ensure().points, { x: cx, y: cy }, { x: x1, y: y1 }, { x: x2, y: y2 }, { x, y }, tolerance);
          lastCubic = { x: x2, y: y2 };
          cx = x;
          cy = y;
        } else {
          const values = read(4);
          const reflected = lastCubic ? { x: 2 * cx - lastCubic.x, y: 2 * cy - lastCubic.y } : { x: cx, y: cy };
          const x2 = relative ? cx + values[0] : values[0];
          const y2 = relative ? cy + values[1] : values[1];
          const x = relative ? cx + values[2] : values[2];
          const y = relative ? cy + values[3] : values[3];
          flattenCubic(ensure().points, { x: cx, y: cy }, reflected, { x: x2, y: y2 }, { x, y }, tolerance);
          lastCubic = { x: x2, y: y2 };
          cx = x;
          cy = y;
        }
        lastQuad = null;
      } while (index < tokens.length && !/^[A-Za-z]$/.test(tokens[index]));
      continue;
    }

    if (kind === 'Q' || kind === 'T') {
      do {
        let control: Point;
        let x: number;
        let y: number;
        if (kind === 'Q') {
          const values = read(4);
          control = { x: relative ? cx + values[0] : values[0], y: relative ? cy + values[1] : values[1] };
          x = relative ? cx + values[2] : values[2];
          y = relative ? cy + values[3] : values[3];
        } else {
          const values = read(2);
          control = lastQuad ? { x: 2 * cx - lastQuad.x, y: 2 * cy - lastQuad.y } : { x: cx, y: cy };
          x = relative ? cx + values[0] : values[0];
          y = relative ? cy + values[1] : values[1];
        }
        flattenQuad(ensure().points, { x: cx, y: cy }, control, { x, y }, tolerance);
        lastQuad = control;
        lastCubic = null;
        cx = x;
        cy = y;
      } while (index < tokens.length && !/^[A-Za-z]$/.test(tokens[index]));
      continue;
    }

    if (kind === 'A') {
      do {
        const values = read(7);
        const x = relative ? cx + values[5] : values[5];
        const y = relative ? cy + values[6] : values[6];
        flattenArc(ensure().points, cx, cy, values[0], values[1], values[2], values[3] !== 0, values[4] !== 0, x, y, tolerance);
        cx = x;
        cy = y;
        lastCubic = null;
        lastQuad = null;
      } while (index < tokens.length && !/^[A-Za-z]$/.test(tokens[index]));
    }
  }

  return subpaths.filter((subpath) => subpath.points.length > 1);
}

function tokenize(d: string): string[] {
  return Array.from(d.matchAll(COMMAND), (match) => match[0]);
}

function flattenCubic(points: Point[], p0: Point, p1: Point, p2: Point, p3: Point, tolerance: number) {
  if (cubicFlat(p0, p1, p2, p3, tolerance)) {
    points.push(p3);
    return;
  }
  const p01 = mid(p0, p1);
  const p12 = mid(p1, p2);
  const p23 = mid(p2, p3);
  const p012 = mid(p01, p12);
  const p123 = mid(p12, p23);
  const p0123 = mid(p012, p123);
  flattenCubic(points, p0, p01, p012, p0123, tolerance);
  flattenCubic(points, p0123, p123, p23, p3, tolerance);
}

function flattenQuad(points: Point[], p0: Point, p1: Point, p2: Point, tolerance: number) {
  const cubic1 = { x: p0.x + (2 / 3) * (p1.x - p0.x), y: p0.y + (2 / 3) * (p1.y - p0.y) };
  const cubic2 = { x: p2.x + (2 / 3) * (p1.x - p2.x), y: p2.y + (2 / 3) * (p1.y - p2.y) };
  flattenCubic(points, p0, cubic1, cubic2, p2, tolerance);
}

function cubicFlat(p0: Point, p1: Point, p2: Point, p3: Point, tolerance: number): boolean {
  return distanceToSegment(p1, p0, p3) <= tolerance && distanceToSegment(p2, p0, p3) <= tolerance;
}

function flattenArc(points: Point[], x1: number, y1: number, rx: number, ry: number, rotation: number, large: boolean, sweep: boolean, x2: number, y2: number, tolerance: number) {
  if (rx === 0 || ry === 0) {
    points.push({ x: x2, y: y2 });
    return;
  }
  rx = Math.abs(rx);
  ry = Math.abs(ry);
  const phi = (rotation * Math.PI) / 180;
  const cos = Math.cos(phi);
  const sin = Math.sin(phi);
  const dx = (x1 - x2) / 2;
  const dy = (y1 - y2) / 2;
  const x1p = cos * dx + sin * dy;
  const y1p = -sin * dx + cos * dy;
  let lambda = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
  if (lambda > 1) {
    const scale = Math.sqrt(lambda);
    rx *= scale;
    ry *= scale;
  }
  const rx2 = rx * rx;
  const ry2 = ry * ry;
  const numerator = rx2 * ry2 - rx2 * y1p * y1p - ry2 * x1p * x1p;
  const denominator = rx2 * y1p * y1p + ry2 * x1p * x1p;
  const sign = large === sweep ? -1 : 1;
  const coef = denominator === 0 ? 0 : sign * Math.sqrt(Math.max(0, numerator / denominator));
  const cxp = coef * ((rx * y1p) / ry);
  const cyp = coef * (-(ry * x1p) / rx);
  const cx = cos * cxp - sin * cyp + (x1 + x2) / 2;
  const cy = sin * cxp + cos * cyp + (y1 + y2) / 2;
  const start = Math.atan2((y1p - cyp) / ry, (x1p - cxp) / rx);
  let delta = Math.atan2((-y1p - cyp) / ry, (-x1p - cxp) / rx) - start;
  if (!sweep && delta > 0) delta -= Math.PI * 2;
  if (sweep && delta < 0) delta += Math.PI * 2;
  const radius = Math.max(rx, ry);
  const step = Math.max(0.05, Math.min(Math.PI / 8, 2 * Math.acos(Math.max(-1, Math.min(1, 1 - tolerance / Math.max(radius, tolerance))))));
  const segments = Math.max(2, Math.ceil(Math.abs(delta) / step));
  for (let i = 1; i <= segments; i += 1) {
    const angle = start + (delta * i) / segments;
    const x = cos * rx * Math.cos(angle) - sin * ry * Math.sin(angle) + cx;
    const y = sin * rx * Math.cos(angle) + cos * ry * Math.sin(angle) + cy;
    points.push({ x, y });
  }
}

function mid(a: Point, b: Point): Point {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

function distanceToSegment(point: Point, a: Point, b: Point): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = dx * dx + dy * dy;
  if (length === 0) return Math.hypot(point.x - a.x, point.y - a.y);
  const t = Math.max(0, Math.min(1, ((point.x - a.x) * dx + (point.y - a.y) * dy) / length));
  return Math.hypot(point.x - (a.x + t * dx), point.y - (a.y + t * dy));
}
