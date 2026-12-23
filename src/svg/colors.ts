const COLOR_ATTR = /\s(?:fill|stroke|stop-color|flood-color|lighting-color)\s*=\s*("([^"]*)"|'([^']*)')/gi;
const STYLE_COLOR = /(?:fill|stroke|stop-color)\s*:\s*([^;}"']+)/gi;

function normalizeColor(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed || /^(none|transparent|currentColor|inherit|url\()/i.test(trimmed)) return null;
  return trimmed;
}

export function extractSvgColors(svg: string): string[] {
  const found: string[] = [];
  const seen = new Set<string>();
  const add = (value: string | null) => {
    if (!value) return;
    const key = value.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    found.push(value);
  };
  for (const match of svg.matchAll(COLOR_ATTR)) add(normalizeColor(match[2] ?? match[3] ?? ''));
  for (const match of svg.matchAll(STYLE_COLOR)) add(normalizeColor(match[1] ?? ''));
  return found.slice(0, 24);
}

export function replaceSvgColor(svg: string, from: string, to: string): string {
  const escaped = from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const attr = new RegExp(`((?:fill|stroke|stop-color|flood-color|lighting-color)\\s*=\\s*["'])${escaped}(["'])`, 'gi');
  const style = new RegExp(`((?:fill|stroke|stop-color)\\s*:\\s*)${escaped}`, 'gi');
  return svg.replace(attr, `$1${to}$2`).replace(style, `$1${to}`);
}
