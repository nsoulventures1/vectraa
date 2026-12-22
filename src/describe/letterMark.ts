import { LETTER_CAP_HEIGHT, LETTER_PATHS } from './letterPaths';
import type { DescribeStyle } from './styles';

export type DescribedMark = {
  svg: string;
  label: string;
};

type ShapeName = 'circle' | 'square' | 'star' | 'heart' | 'triangle';

/**
 * Letters and simple shape-in-shape marks are drawn as vectors directly.
 * The image model often ignores a short letter request, and a high trace score
 * only means the vector matches that wrong drawing.
 */
export function composeDescribedMark(prompt: string, style: DescribeStyle): DescribedMark | null {
  const text = normalizeMarkPrompt(prompt);
  const ink = style === 'line-art' ? '#111111' : '#10243f';

  const letterInside = text.match(/^(?:the\s+)?(?:letter\s+)?([a-z])\s+(?:inside|in)\s+(?:a\s+|an\s+)?(circle|square|ring)$/);
  const framedLetter = text.match(/^(circle|square|ring)\s+with\s+(?:the\s+)?(?:letter\s+)?([a-z])\s+inside$/);
  if (letterInside || framedLetter) {
    const letter = (letterInside?.[1] ?? framedLetter?.[2] ?? '').toUpperCase();
    const frameName = letterInside?.[2] ?? framedLetter?.[1] ?? 'circle';
    const frame = frameName === 'ring' ? 'circle' : frameName;
    return { label: `${letter} inside a ${frame}`, svg: markSvg(letter, frame as ShapeName, ink, style) };
  }

  const initialsInside = text.match(/^(?:the\s+)?(?:initials|monogram)\s+([a-z]{2,3})\s+(?:inside|in)\s+(?:a\s+|an\s+)?(circle|square|ring)$/)
    ?? text.match(/^([a-z]{2,3})\s+(?:initials|monogram)\s+(?:inside|in)\s+(?:a\s+|an\s+)?(circle|square|ring)$/);
  if (initialsInside) {
    const frame = initialsInside[2] === 'ring' ? 'circle' : initialsInside[2];
    return { label: `${initialsInside[1].toUpperCase()} inside a ${frame}`, svg: markSvg(initialsInside[1].toUpperCase(), frame as ShapeName, ink, style) };
  }

  const shapeInside = text.match(/^(?:a\s+)?(star|heart|circle|triangle|square)\s+(?:inside|in)\s+(?:a\s+|an\s+)?(circle|square)$/);
  if (shapeInside && shapeInside[1] !== shapeInside[2]) {
    return { label: `${shapeInside[1]} inside a ${shapeInside[2]}`, svg: shapeMarkSvg(shapeInside[1] as ShapeName, shapeInside[2] as ShapeName, ink, style) };
  }

  const letter = text.match(/^(?:the\s+)?letter\s+([a-z])$/)
    ?? text.match(/^([a-z])\s+monogram$/)
    ?? text.match(/^monogram\s+([a-z])$/);
  if (letter) {
    return { label: letter[1].toUpperCase(), svg: markSvg(letter[1].toUpperCase(), style === 'stamp' ? 'circle' : null, ink, style) };
  }

  const monogram = text.match(/^([a-z]{2,3})\s+monogram$/)
    ?? text.match(/^monogram\s+([a-z]{2,3})$/)
    ?? text.match(/^initials\s+([a-z]{2,3})$/);
  if (monogram) {
    return { label: monogram[1].toUpperCase(), svg: markSvg(monogram[1].toUpperCase(), style === 'stamp' ? 'circle' : null, ink, style) };
  }

  return null;
}

const FALLBACK_SKIP = new Set([
  'a', 'an', 'the', 'of', 'for', 'to', 'in', 'on', 'with', 'and', 'or',
  'please', 'draw', 'make', 'create', 'generate', 'me', 'i', 'want', 'need',
  'logo', 'icon', 'stamp', 'mark', 'badge', 'symbol', 'picture', 'image',
  'drawing', 'illustration', 'photo', 'sketch', 'design', 'simple', 'plain',
  'minimal', 'small', 'basic', 'letter', 'letters',
]);

/** A tidy letter mark for a prompt the image service could not draw. */
export function composeFallbackLetterMark(prompt: string, style: DescribeStyle): DescribedMark {
  const words = prompt.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
  const meaningful = words.find((word) => !FALLBACK_SKIP.has(word) && /[a-z]/.test(word)) ?? words.find((word) => /[a-z]/.test(word)) ?? 'v';
  const letter = (meaningful.match(/[a-z]/)?.[0] ?? 'v').toUpperCase();
  const ink = style === 'line-art' ? '#111111' : '#10243f';
  return { label: letter, svg: markSvg(letter, style === 'stamp' ? 'circle' : null, ink, style) };
}

function normalizeMarkPrompt(prompt: string): string {
  let text = prompt.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  for (let pass = 0; pass < 4; pass += 1) {
    text = text.replace(/^(?:please\s+)?(?:draw|make|create|generate)\s+(?:me\s+)?/, '');
    text = text.replace(/^(?:i\s+want|i\s+need|i\s+would\s+like)\s+(?:a\s+|an\s+)?/, '');
    text = text.replace(/^(?:a\s+|an\s+|the\s+)/, '');
    text = text.replace(/^(?:logo|icon|stamp|mark|badge|symbol|picture|image|drawing|illustration|photo|sketch)\s+of\s+/, '');
    text = text.replace(/^(?:a\s+|an\s+|the\s+)/, '');
  }
  text = text.replace(/\s+(?:logo|icon|stamp|mark|badge|symbol|design)$/g, '');
  text = text.replace(/\b(?:simple|plain|minimal|small|basic)\b/g, ' ').replace(/\s+/g, ' ').trim();
  for (let pass = 0; pass < 2; pass += 1) {
    text = text.replace(/^(?:a\s+|an\s+|the\s+)/, '');
    text = text.replace(/^(?:logo|icon|stamp|mark|badge|symbol|picture|image|drawing|illustration|photo|sketch)\s+of\s+/, '');
  }
  text = text.replace(/\s+(?:logo|icon|stamp|mark|badge|symbol|design)$/g, '');
  return text.trim();
}

export async function rasterizeDescribedMark(svg: string): Promise<File> {
  const image = new Image();
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 768;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not draw that mark.');
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((next) => (next ? resolve(next) : reject(new Error('Could not draw that mark.'))), 'image/png');
    });
    return new File([blob], 'described-mark.png', { type: 'image/png' });
  } finally {
    URL.revokeObjectURL(url);
  }
}

function markSvg(letters: string, frame: ShapeName | null, ink: string, style: DescribeStyle): string {
  const frameMarkup = frame ? shapeMarkup(frame, ink, style, true) : '';
  const capHeight = letters.length > 1 ? 132 : frame ? 168 : 220;
  return svgWrap(`${frameMarkup}${letterMarkup(letters, ink, capHeight)}`);
}

/** Draw capitals as filled outlines so the SVG does not depend on an installed font. */
function letterMarkup(letters: string, ink: string, capHeight: number): string {
  const glyphs = [...letters].map((letter) => LETTER_PATHS[letter]);
  if (glyphs.some((glyph) => !glyph)) return '';
  const scale = capHeight / LETTER_CAP_HEIGHT;
  const gap = letters.length > 1 ? 18 : 0;
  const width = glyphs.reduce((sum, glyph) => sum + glyph.advance * scale, 0) + gap * (glyphs.length - 1);
  let x = 256 - width / 2;
  const y = 256 + capHeight / 2;
  return glyphs.map((glyph) => {
    const markup = `<path transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${scale.toFixed(5)})" fill="${ink}" d="${glyph.d}"/>`;
    x += glyph.advance * scale + gap;
    return markup;
  }).join('');
}

function shapeMarkSvg(inner: ShapeName, outer: ShapeName, ink: string, style: DescribeStyle): string {
  return svgWrap(`${shapeMarkup(outer, ink, style, true)}${shapeMarkup(inner, ink, style, false)}`);
}

function shapeMarkup(shape: ShapeName, ink: string, style: DescribeStyle, frame: boolean): string {
  const stroke = style === 'line-art' || frame ? ink : 'none';
  const fill = style === 'line-art' || frame ? 'none' : ink;
  const width = frame ? 28 : 0;
  if (shape === 'circle') {
    const radius = frame ? 188 : 92;
    return `<circle cx="256" cy="256" r="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  }
  if (shape === 'square') {
    const inset = frame ? 68 : 164;
    const size = frame ? 376 : 184;
    return `<rect x="${inset}" y="${inset}" width="${size}" height="${size}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  }
  if (shape === 'triangle') {
    const points = frame ? '256,78 434,402 78,402' : '256,168 332,312 180,312';
    return `<polygon points="${points}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"/>`;
  }
  if (shape === 'star') {
    return `<polygon points="${starPoints(frame ? 150 : 78)}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"/>`;
  }
  const scale = frame ? 1 : 0.48;
  return `<path transform="translate(256 268) scale(${scale}) translate(-256 -268)" d="M256 390 C140 300 92 232 132 168 C164 118 220 128 256 176 C292 128 348 118 380 168 C420 232 372 300 256 390 Z" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
}

function starPoints(radius: number): string {
  const points: string[] = [];
  for (let index = 0; index < 10; index += 1) {
    const angle = -Math.PI / 2 + (index * Math.PI) / 5;
    const reach = index % 2 === 0 ? radius : radius * 0.42;
    points.push(`${(256 + Math.cos(angle) * reach).toFixed(1)},${(256 + Math.sin(angle) * reach).toFixed(1)}`);
  }
  return points.join(' ');
}

function svgWrap(body: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">${body}</svg>`;
}
