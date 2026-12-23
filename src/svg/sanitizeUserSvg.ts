const FORBIDDEN_TAGS = [
  'script',
  'foreignObject',
  'iframe',
  'object',
  'embed',
  'audio',
  'video',
  'canvas',
  'handler',
  'listener',
];

const EVENT_ATTR = /\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi;
const DANGEROUS_PROTOCOL = /(?:javascript:|vbscript:|data:text\/html)/gi;

export type SvgSanitizeResult = {
  svg: string;
  warnings: string[];
};

function stripTag(svg: string, tag: string): string {
  const paired = new RegExp(`<${tag}\\b[\\s\\S]*?<\\/${tag}\\s*>`, 'gi');
  const selfClosing = new RegExp(`<${tag}\\b[^>]*?\\/?>`, 'gi');
  return svg.replace(paired, '').replace(selfClosing, '');
}

function isSafeUrl(value: string): boolean {
  const trimmed = value.trim().replace(/^['"]|['"]$/g, '');
  if (!trimmed) return true;
  if (trimmed.startsWith('#')) return true;
  if (/^data:image\/(?:png|jpeg|jpg|gif|webp);/i.test(trimmed)) return true;
  return false;
}

function stripUnsafeUrls(svg: string): { svg: string; removed: boolean } {
  let removed = false;
  const next = svg.replace(/\s(?:xlink:)?href\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, (match, raw: string) => {
    const value = raw.replace(/^['"]|['"]$/g, '');
    if (isSafeUrl(value)) return match;
    removed = true;
    return '';
  });
  return { svg: next, removed };
}

function stripUnsafeCssUrls(svg: string): string {
  return svg.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi, (match, _quote: string, value: string) => {
    return isSafeUrl(value) ? match : 'none';
  });
}

/** Strip active content from a visitor SVG. Geometry, text, gradients and local fragment links stay. */
export function sanitizeUserSvg(source: string): SvgSanitizeResult {
  const warnings: string[] = [];
  let svg = source.replace(/^\uFEFF/, '').trim();
  if (!svg) throw new Error('Paste or open an SVG file.');
  if (!/<svg[\s>]/i.test(svg)) throw new Error('This file does not look like SVG markup.');

  for (const tag of FORBIDDEN_TAGS) {
    const before = svg;
    svg = stripTag(svg, tag);
    if (svg !== before) warnings.push(`Removed <${tag}> content.`);
  }

  const withoutEvents = svg.replace(EVENT_ATTR, '');
  if (withoutEvents !== svg) warnings.push('Removed event-handler attributes.');
  svg = withoutEvents;

  const urls = stripUnsafeUrls(svg);
  svg = urls.svg;
  if (urls.removed) warnings.push('Removed links that pointed outside this file.');

  svg = stripUnsafeCssUrls(svg);
  svg = svg.replace(DANGEROUS_PROTOCOL, '');

  if (/<image\b/i.test(svg)) {
    warnings.push('Embedded raster images stay in the preview when the browser can paint them.');
  }

  if (!/<svg[\s>]/i.test(svg)) throw new Error('The SVG had no drawable markup after safety checks.');
  return { svg: svg.trim(), warnings };
}

export function containsUnsafeSvg(svg: string): boolean {
  const forbiddenTag = new RegExp(`<(?:${FORBIDDEN_TAGS.join('|')})\\b`, 'i');
  return forbiddenTag.test(svg)
    || /\son[a-z]+\s*=/i.test(svg)
    || /(?:javascript:|vbscript:|data:text\/html)/i.test(svg);
}
