import { parseSvgLength, parseViewBox } from '../svg/parseSvg';
import { apply, IDENTITY, multiply, parseTransform, uniformScale, type Matrix } from './matrix';
import { flattenPath, type Point } from './path';
import { writeDxf, type DxfEntity, type DxfUnit } from './writeDxf';

export type SvgToDxfOptions = {
  unit: DxfUnit;
  dpi: number;
  scale: number;
  tolerance: number;
  dropFills: boolean;
  dropText: boolean;
  layersByColor: boolean;
};

export type SvgToDxfResult = {
  dxf: string;
  warnings: string[];
  width: number;
  height: number;
  entityCount: number;
  unit: DxfUnit;
};

type ElementNode = {
  name: string;
  attrs: Record<string, string>;
  children: ElementNode[];
};

const SKIP = new Set(['defs', 'clippath', 'mask', 'style', 'title', 'desc', 'metadata', 'symbol', 'lineargradient', 'radialgradient', 'pattern', 'filter']);

export function svgToDxf(source: string, options: SvgToDxfOptions): SvgToDxfResult {
  const root = parseSvg(source);
  if (!root || root.name !== 'svg') throw new Error('This file does not look like SVG markup.');
  const warnings: string[] = [];
  const viewBox = parseViewBox(root.attrs.viewbox) ?? {
    x: 0,
    y: 0,
    width: parseSvgLength(root.attrs.width) ?? 512,
    height: parseSvgLength(root.attrs.height) ?? 512,
  };
  const cssWidth = parseSvgLength(root.attrs.width) ?? viewBox.width;
  const cssHeight = parseSvgLength(root.attrs.height) ?? viewBox.height;
  const unit = options.unit;
  const dpi = options.dpi > 0 ? options.dpi : 96;
  const scale = options.scale > 0 ? options.scale : 1;
  const width = cssPxToUnit(cssWidth, unit, dpi) * scale;
  const height = cssPxToUnit(cssHeight, unit, dpi) * scale;
  const toleranceUser = Math.max(1e-4, options.tolerance) * (viewBox.width / Math.max(width, 1e-6));

  const entities: DxfEntity[] = [];
  let sawFill = false;
  let sawText = false;
  let sawImage = false;

  const visit = (node: ElementNode, parent: Matrix, inherited: Record<string, string>) => {
    if (SKIP.has(node.name)) return;
    const attrs = { ...inherited, ...node.attrs };
    if (isHidden(attrs)) return;
    const matrix = multiply(parent, parseTransform(node.attrs.transform));

    if (node.name === 'text' || node.name === 'tspan') {
      sawText = true;
      return;
    }
    if (node.name === 'image') {
      sawImage = true;
      return;
    }

    const geometry = geometryOf(node, toleranceUser);
    if (geometry) {
      const paint = paintOf(attrs);
      if (paint.filled) sawFill = true;
      if (!paint.filled && !paint.stroked) {
        // Default SVG fill is black, so an unpainted shape is still a filled outline.
        sawFill = true;
      }
      const layer = options.layersByColor ? layerName(paint.color) : '0';
      for (const shape of geometry) {
        const mapped = mapShape(shape, matrix, viewBox, width, height);
        if (mapped) entities.push({ ...mapped, layer });
      }
    }

    for (const child of node.children) visit(child, matrix, attrs);
  };

  const rootMatrix = multiply(IDENTITY, parseTransform(root.attrs.transform));
  for (const child of root.children) visit(child, rootMatrix, root.attrs);

  if (sawFill && !options.dropFills) warnings.push('Filled areas are exported as outlines. DXF from this tool does not include hatch fills.');
  if (sawFill && options.dropFills) warnings.push('Fills were dropped. Each filled shape is kept as a closed outline for cutting.');
  if (sawText && !options.dropText) warnings.push('Text was left out. Convert text to paths before cutting if the letters must be in the DXF.');
  if (sawText && options.dropText) warnings.push('Text was dropped.');
  if (sawImage) warnings.push('Embedded images were skipped. Trace the picture to SVG paths first.');
  if (entities.length === 0) throw new Error('No cuttable paths, shapes or curves were found in this SVG.');

  return {
    dxf: writeDxf(entities, unit),
    warnings,
    width,
    height,
    entityCount: entities.length,
    unit,
  };
}

function geometryOf(node: ElementNode, tolerance: number): Array<{ points: Point[]; closed: boolean; circle?: { cx: number; cy: number; r: number } }> | null {
  const num = (name: string, fallback = 0) => {
    const value = Number(node.attrs[name]);
    return Number.isFinite(value) ? value : fallback;
  };
  if (node.name === 'path' && node.attrs.d) {
    return flattenPath(node.attrs.d, tolerance).map((subpath) => ({ points: subpath.points, closed: subpath.closed }));
  }
  if (node.name === 'rect') {
    const x = num('x');
    const y = num('y');
    const width = num('width');
    const height = num('height');
    if (width <= 0 || height <= 0) return null;
    const rx = Math.min(num('rx', num('ry')), width / 2);
    const ry = Math.min(num('ry', num('rx')), height / 2);
    if (rx > 0 && ry > 0) {
      const d = `M${x + rx} ${y} H${x + width - rx} A${rx} ${ry} 0 0 1 ${x + width} ${y + ry} V${y + height - ry} A${rx} ${ry} 0 0 1 ${x + width - rx} ${y + height} H${x + rx} A${rx} ${ry} 0 0 1 ${x} ${y + height - ry} V${y + ry} A${rx} ${ry} 0 0 1 ${x + rx} ${y} Z`;
      return flattenPath(d, tolerance).map((subpath) => ({ points: subpath.points, closed: true }));
    }
    return [{ closed: true, points: [{ x, y }, { x: x + width, y }, { x: x + width, y: y + height }, { x, y: y + height }] }];
  }
  if (node.name === 'circle') {
    const r = num('r');
    if (r <= 0) return null;
    return [{ closed: true, points: [], circle: { cx: num('cx'), cy: num('cy'), r } }];
  }
  if (node.name === 'ellipse') {
    const rx = num('rx');
    const ry = num('ry');
    if (rx <= 0 || ry <= 0) return null;
    const cx = num('cx');
    const cy = num('cy');
    const d = `M${cx - rx} ${cy} A${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`;
    return flattenPath(d, tolerance).map((subpath) => ({ points: subpath.points, closed: true }));
  }
  if (node.name === 'line') {
    return [{ closed: false, points: [{ x: num('x1'), y: num('y1') }, { x: num('x2'), y: num('y2') }] }];
  }
  if (node.name === 'polyline' || node.name === 'polygon') {
    const points = parsePoints(node.attrs.points);
    if (points.length < 2) return null;
    return [{ closed: node.name === 'polygon', points }];
  }
  return null;
}

function mapShape(
  shape: { points: Point[]; closed: boolean; circle?: { cx: number; cy: number; r: number } },
  matrix: Matrix,
  viewBox: { x: number; y: number; width: number; height: number },
  width: number,
  height: number,
): DxfEntity | null {
  const project = (point: Point) => {
    const transformed = apply(matrix, point.x, point.y);
    const x = ((transformed.x - viewBox.x) / viewBox.width) * width;
    const ySvg = ((transformed.y - viewBox.y) / viewBox.height) * height;
    return { x, y: height - ySvg };
  };

  if (shape.circle) {
    const scale = uniformScale(matrix);
    const viewScaleX = width / viewBox.width;
    const viewScaleY = height / viewBox.height;
    if (scale && Math.abs(viewScaleX - viewScaleY) < 1e-6) {
      const center = project({ x: shape.circle.cx, y: shape.circle.cy });
      return { kind: 'circle', layer: '0', cx: center.x, cy: center.y, radius: shape.circle.r * scale * viewScaleX };
    }
    const points: Point[] = [];
    const steps = 48;
    for (let i = 0; i < steps; i += 1) {
      const angle = (i / steps) * Math.PI * 2;
      points.push(project({ x: shape.circle.cx + Math.cos(angle) * shape.circle.r, y: shape.circle.cy + Math.sin(angle) * shape.circle.r }));
    }
    return { kind: 'polyline', layer: '0', closed: true, points };
  }

  const points = shape.points.map(project);
  if (points.length < 2) return null;
  return { kind: 'polyline', layer: '0', closed: shape.closed, points };
}

function paintOf(attrs: Record<string, string>): { filled: boolean; stroked: boolean; color: string } {
  const style = parseStyle(attrs.style);
  const fill = (style.fill ?? attrs.fill ?? '#000000').trim();
  const stroke = (style.stroke ?? attrs.stroke ?? 'none').trim();
  const filled = fill !== 'none' && fill !== 'transparent';
  const stroked = stroke !== 'none' && stroke !== 'transparent';
  return { filled, stroked, color: stroked && !filled ? stroke : fill };
}

function layerName(color: string): string {
  const cleaned = color.replace(/[^a-z0-9]+/gi, '_').replace(/^_+|_+$/g, '').toUpperCase();
  return (cleaned || '0').slice(0, 31);
}

function cssPxToUnit(px: number, unit: DxfUnit, dpi: number): number {
  if (unit === 'px') return px * (dpi / 96);
  const inches = px / 96;
  return unit === 'in' ? inches : inches * 25.4;
}

function isHidden(attrs: Record<string, string>): boolean {
  const style = parseStyle(attrs.style);
  return attrs.display === 'none' || style.display === 'none' || attrs.visibility === 'hidden' || style.visibility === 'hidden';
}

function parseStyle(style: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!style) return out;
  for (const part of style.split(';')) {
    const [key, value] = part.split(':');
    if (key && value) out[key.trim().toLowerCase()] = value.trim();
  }
  return out;
}

function parsePoints(value: string | undefined): Point[] {
  if (!value) return [];
  const nums = value.trim().split(/[\s,]+/).map(Number).filter((num) => Number.isFinite(num));
  const points: Point[] = [];
  for (let i = 0; i + 1 < nums.length; i += 2) points.push({ x: nums[i], y: nums[i + 1] });
  return points;
}

function parseSvg(source: string): ElementNode | null {
  const cleaned = source.replace(/<!--[\s\S]*?-->/g, '').replace(/<\?[\s\S]*?\?>/g, '');
  const tokens = cleaned.match(/<\/?[^>]+>/g) ?? [];
  const stack: ElementNode[] = [];
  let root: ElementNode | null = null;
  for (const token of tokens) {
    if (token.startsWith('</')) {
      stack.pop();
      continue;
    }
    const selfClosing = token.endsWith('/>');
    const body = token.slice(1, selfClosing ? -2 : -1).trim();
    const name = body.split(/\s+/)[0]?.toLowerCase();
    if (!name) continue;
    const node: ElementNode = { name, attrs: parseAttrs(body.slice(name.length)), children: [] };
    if (stack.length === 0) root = node;
    else stack[stack.length - 1].children.push(node);
    if (!selfClosing) stack.push(node);
  }
  return root;
}

function parseAttrs(source: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const pattern = /([:@A-Za-z_][\w:.-]*)\s*=\s*("([^"]*)"|'([^']*)'|([^\s"'>]+))/g;
  for (const match of source.matchAll(pattern)) {
    attrs[match[1].toLowerCase()] = match[3] ?? match[4] ?? match[5] ?? '';
  }
  return attrs;
}
