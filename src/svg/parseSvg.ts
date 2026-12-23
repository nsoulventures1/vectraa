export type SvgSize = {
  width: number;
  height: number;
  viewBox: { x: number; y: number; width: number; height: number } | null;
};

const LENGTH = /^([+-]?(?:\d+\.?\d*|\.\d+))(px|pt|pc|mm|cm|in|q)?$/i;

function attr(svg: string, name: string): string | null {
  const match = svg.match(new RegExp(`<svg\\b[^>]*\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i'));
  return match ? (match[2] ?? match[3] ?? '') : null;
}

export function parseSvgLength(value: string | null | undefined): number | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.endsWith('%')) return null;
  const match = trimmed.match(LENGTH);
  if (!match) return null;
  const amount = Number(match[1]);
  if (!Number.isFinite(amount) || amount <= 0) return null;
  const unit = (match[2] ?? 'px').toLowerCase();
  if (unit === 'px') return amount;
  if (unit === 'pt') return amount * (96 / 72);
  if (unit === 'pc') return amount * 16;
  if (unit === 'mm') return amount * (96 / 25.4);
  if (unit === 'cm') return amount * (96 / 2.54);
  if (unit === 'in') return amount * 96;
  if (unit === 'q') return amount * (96 / 101.6);
  return amount;
}

export function parseViewBox(value: string | null | undefined): SvgSize['viewBox'] {
  if (!value) return null;
  const parts = value.trim().split(/[\s,]+/).map(Number);
  if (parts.length !== 4 || parts.some((part) => !Number.isFinite(part))) return null;
  if (parts[2] <= 0 || parts[3] <= 0) return null;
  return { x: parts[0], y: parts[1], width: parts[2], height: parts[3] };
}

export function readSvgSize(svg: string): SvgSize {
  const viewBox = parseViewBox(attr(svg, 'viewBox'));
  const width = parseSvgLength(attr(svg, 'width')) ?? viewBox?.width ?? 512;
  const height = parseSvgLength(attr(svg, 'height')) ?? viewBox?.height ?? 512;
  return { width, height, viewBox };
}

export function ensureSvgXmlns(svg: string): string {
  if (/\sxmlns\s*=/.test(svg)) return svg;
  return svg.replace(/<svg\b/i, '<svg xmlns="http://www.w3.org/2000/svg"');
}

export function setSvgPixelSize(svg: string, width: number, height: number): string {
  let next = ensureSvgXmlns(svg);
  const size = readSvgSize(next);
  if (!size.viewBox) {
    next = next.replace(/<svg\b/i, `<svg viewBox="0 0 ${round(size.width)} ${round(size.height)}"`);
  }
  if (/\swidth\s*=/.test(next)) next = next.replace(/(<svg\b[^>]*?)\swidth\s*=\s*("[^"]*"|'[^']*')/i, `$1 width="${round(width)}"`);
  else next = next.replace(/<svg\b/i, `<svg width="${round(width)}"`);
  if (/\sheight\s*=/.test(next)) next = next.replace(/(<svg\b[^>]*?)\sheight\s*=\s*("[^"]*"|'[^']*')/i, `$1 height="${round(height)}"`);
  else next = next.replace(/<svg\b/i, `<svg height="${round(height)}"`);
  return next;
}

export function prepareSvgForRender(svg: string, width?: number, height?: number): string {
  const size = readSvgSize(svg);
  return setSvgPixelSize(svg, width ?? size.width, height ?? size.height);
}

function round(value: number): string {
  return String(Math.round(value * 1000) / 1000);
}

export function svgByteLength(svg: string): number {
  return new TextEncoder().encode(svg).length;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10_240 ? 1 : 0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function downloadName(original: string | undefined, extension: string): string {
  const base = (original || 'vectraa')
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9_-]+/gi, '-')
    .replace(/^-+|-+$/g, '') || 'vectraa';
  return `${base}.${extension}`;
}
