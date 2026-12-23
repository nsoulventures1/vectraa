import { svgByteLength } from './parseSvg';

export type OptimizeResult = {
  svg: string;
  beforeBytes: number;
  afterBytes: number;
  savedBytes: number;
  savedRatio: number;
};

const EDITOR_ATTR = /\s(?:inkscape|sodipodi|adobe|sketch|figma|serif|illustrator):[\w:-]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi;
const EDITOR_NS = /\sxmlns:(?:inkscape|sodipodi|adobe|sketch|figma|serif|i|x|dc|cc|rdf)\s*=\s*("[^"]*"|'[^']*')/gi;
const XML_DECL = /<\?xml[\s\S]*?\?>/gi;
const COMMENTS = /<!--([\s\S]*?)-->/g;
const METADATA = /<metadata\b[\s\S]*?<\/metadata>/gi;
const EMPTY_DEFS = /<defs\b[^>]*>\s*<\/defs>/gi;
const DEFAULT_ATTRS: Array<[RegExp, string]> = [
  [/\sfill-opacity\s*=\s*("1(?:\.0+)?"|'1(?:\.0+)?')/gi, ''],
  [/\sstroke-opacity\s*=\s*("1(?:\.0+)?"|'1(?:\.0+)?')/gi, ''],
  [/\sopacity\s*=\s*("1(?:\.0+)?"|'1(?:\.0+)?')/gi, ''],
  [/\sstroke-miterlimit\s*=\s*("4(?:\.0+)?"|'4(?:\.0+)?')/gi, ''],
];

function shortenHex(value: string): string {
  const hex = value.toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(hex) && hex[1] === hex[2] && hex[3] === hex[4] && hex[5] === hex[6]) {
    return `#${hex[1]}${hex[3]}${hex[5]}`;
  }
  return hex;
}

function shortenColors(svg: string): string {
  return svg
    .replace(/#([0-9a-f]{3}|[0-9a-f]{6})\b/gi, (match) => shortenHex(match))
    .replace(/rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/gi, (_match, r: string, g: string, b: string) => {
      const toHex = (part: string) => Number(part).toString(16).padStart(2, '0');
      return shortenHex(`#${toHex(r)}${toHex(g)}${toHex(b)}`);
    });
}

function roundNumber(value: string, precision: number): string {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return value;
  const factor = 10 ** precision;
  const rounded = Math.round(amount * factor) / factor;
  return String(rounded);
}

function roundNumericData(svg: string, precision: number): string {
  return svg.replace(/\s(?:d|points|x|y|x1|y1|x2|y2|cx|cy|r|rx|ry|width|height|dx|dy|fx|fy|offset|stroke-width|stroke-dashoffset)\s*=\s*("[^"]*"|'[^']*')/gi, (match) => {
    return match.replace(/[+-]?(?:\d+\.\d+|\.\d+|\d+)(?:e[+-]?\d+)?/gi, (value) => roundNumber(value, precision));
  });
}

function collapseWhitespace(svg: string): string {
  return svg
    .replace(/>\s+</g, '><')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+\/>/g, '/>')
    .trim();
}

/** Conservative in-browser SVG minify. Does not rewrite path topology. */
export function optimizeSvg(source: string, precision = 3): OptimizeResult {
  const beforeBytes = svgByteLength(source);
  let svg = source.replace(/^\uFEFF/, '');
  svg = svg.replace(XML_DECL, '');
  svg = svg.replace(COMMENTS, '');
  svg = svg.replace(METADATA, '');
  svg = svg.replace(EDITOR_ATTR, '');
  svg = svg.replace(EDITOR_NS, '');
  svg = svg.replace(/\s(?:xml:space)\s*=\s*("[^"]*"|'[^']*')/gi, '');
  for (const [pattern, replacement] of DEFAULT_ATTRS) svg = svg.replace(pattern, replacement);
  svg = shortenColors(svg);
  svg = roundNumericData(svg, precision);
  svg = svg.replace(EMPTY_DEFS, '');
  svg = collapseWhitespace(svg);
  if (!svg.includes('<svg')) svg = source.trim();
  const afterBytes = svgByteLength(svg);
  const chosen = afterBytes <= beforeBytes ? svg : source.trim();
  const chosenBytes = svgByteLength(chosen);
  return {
    svg: chosen,
    beforeBytes,
    afterBytes: chosenBytes,
    savedBytes: Math.max(0, beforeBytes - chosenBytes),
    savedRatio: beforeBytes ? Math.max(0, (beforeBytes - chosenBytes) / beforeBytes) : 0,
  };
}
