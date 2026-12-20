import type { DescribeStyle } from './styles';
import type { DescribedMark } from './letterMark';

const COLOURS: Record<string, string> = {
  red: '#c62828',
  blue: '#1565c0',
  green: '#2e7d32',
  yellow: '#f9a825',
  orange: '#ef6c00',
  purple: '#6a1b9a',
  pink: '#d81b60',
  black: '#111111',
  white: '#f4f7fb',
  navy: '#10243f',
  teal: '#0f766e',
  gold: '#c5922c',
  brown: '#6d4c41',
  gray: '#54606c',
  grey: '#54606c',
};

const SUBJECTS: Record<string, string> = {
  cup: 'cup',
  'coffee cup': 'cup',
  'tea cup': 'cup',
  mug: 'cup',
  chair: 'chair',
  armchair: 'chair',
  lamp: 'lamp',
  key: 'key',
  umbrella: 'umbrella',
  camera: 'camera',
  clock: 'clock',
  pencil: 'pencil',
  heart: 'heart',
  star: 'star',
  arrow: 'arrow',
  lightning: 'lightning',
  'lightning bolt': 'lightning',
  crown: 'crown',
  anchor: 'anchor',
  compass: 'compass',
  sun: 'sun',
  moon: 'moon',
  cloud: 'cloud',
  leaf: 'leaf',
};

/**
 * Short requests for a common object or symbol are drawn as vectors directly.
 * The image model often adds scenery, a lid, or shading, and a high trace score
 * only means the vector matches that drawing.
 */
export function composeDescribedSubject(prompt: string, style: DescribeStyle): DescribedMark | null {
  const parsed = parseSubjectPrompt(prompt);
  if (!parsed) return null;
  const ink = parsed.colour ?? (style === 'line-art' ? '#111111' : '#10243f');
  const outline = parsed.colour === '#f4f7fb' ? '#10243f' : ink;
  return {
    label: parsed.colourName ? `${parsed.colourName} ${parsed.subject}` : parsed.subject,
    svg: subjectSvg(parsed.subject, ink, outline, style),
  };
}

function parseSubjectPrompt(prompt: string): { subject: string; colour: string | null; colourName: string | null } | null {
  let text = prompt.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  text = text.replace(/^(?:please\s+)?(?:draw|make|create|generate)\s+(?:me\s+)?/, '');
  text = text.replace(/^(?:i\s+want|i\s+need)\s+(?:a\s+|an\s+)?/, '');
  text = text.replace(/^(?:a\s+|an\s+|the\s+)/, '');
  text = text.replace(/\s+(?:logo|icon|stamp|mark|badge|symbol)$/g, '');
  text = text.replace(/\b(?:simple|plain|minimal|small|basic)\b/g, ' ').replace(/\s+/g, ' ').trim();
  text = text.replace(/^(?:a\s+|an\s+|the\s+)/, '');

  let colour: string | null = null;
  let colourName: string | null = null;
  const colourMatch = text.match(/^(red|blue|green|yellow|orange|purple|pink|black|white|navy|teal|gold|brown|gray|grey)\s+(.+)$/);
  if (colourMatch) {
    colourName = colourMatch[1];
    colour = COLOURS[colourName];
    text = colourMatch[2].replace(/^(?:a\s+|an\s+|the\s+)/, '');
  }
  const subject = SUBJECTS[text];
  if (!subject) return null;
  return { subject, colour, colourName };
}

function subjectSvg(subject: string, ink: string, outline: string, style: DescribeStyle): string {
  const line = style === 'line-art';
  const fill = line ? 'none' : ink;
  const stroke = line || ink === '#f4f7fb' ? outline : 'none';
  const sw = line ? 16 : ink === '#f4f7fb' ? 10 : 0;
  const body = shapeMarkup(subject, fill, stroke, sw);
  const frame = style === 'stamp'
    ? `<circle cx="256" cy="256" r="214" fill="none" stroke="${outline}" stroke-width="18"/>`
    : '';
  const scaled = style === 'stamp' ? `<g transform="translate(256 256) scale(0.62) translate(-256 -256)">${body}</g>` : body;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">${frame}${scaled}</svg>`;
}

function shapeMarkup(subject: string, fill: string, stroke: string, sw: number): string {
  const ink = stroke === 'none' ? fill : stroke;
  const p = (d: string) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const line = (d: string, width = 18) => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${Math.max(sw, width)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (subject === 'cup') {
    return `${p('M128 176 H332 V300 C332 360 286 404 214 404 C150 404 128 360 128 300 Z')}${line('M332 214 H386 C424 214 424 292 386 292 H332', 16)}${line('M176 148 C184 112 206 112 214 148', 12)}${line('M236 140 C244 100 268 100 276 140', 12)}`;
  }
  if (subject === 'chair') {
    return `${p('M168 78 H344 V236 H168 Z')}${p('M132 236 H380 V292 H132 Z')}${line('M168 292 V430', 20)}${line('M344 292 V430', 20)}`;
  }
  if (subject === 'lamp') {
    return `${p('M176 78 H336 L372 210 H140 Z')}${line('M256 210 V360', 18)}${p('M176 360 H336 V396 H176 Z')}`;
  }
  if (subject === 'key') {
    return `<path d="M168 168 A78 78 0 1 1 168 324 A78 78 0 1 1 168 168 Z M168 214 A32 32 0 1 0 168 278 A32 32 0 1 0 168 214 Z" fill="${fill}" fill-rule="evenodd" stroke="${stroke}" stroke-width="${sw}"/>${p('M236 230 H430 V282 H392 V322 H352 V282 H236 Z')}`;
  }
  if (subject === 'umbrella') {
    return `${p('M64 250 C64 140 448 140 448 250 C400 214 352 250 304 214 C256 250 208 214 160 250 C112 214 88 250 64 250 Z')}${line('M256 250 V392 C256 424 214 424 214 392', 16)}`;
  }
  if (subject === 'camera') {
    return `${p('M78 168 H168 L196 124 H316 L344 168 H434 V372 H78 Z')}<circle cx="256" cy="270" r="62" fill="${fill === 'none' ? 'none' : '#ffffff'}" stroke="${ink}" stroke-width="${Math.max(sw, 14)}"/>`;
  }
  if (subject === 'clock') {
    const hand = fill === 'none' ? ink : '#ffffff';
    return `<circle cx="256" cy="256" r="150" fill="${fill}" stroke="${ink}" stroke-width="${Math.max(sw, 16)}"/><path d="M256 256 V156" fill="none" stroke="${hand}" stroke-width="16" stroke-linecap="round"/><path d="M256 256 H344" fill="none" stroke="${hand}" stroke-width="16" stroke-linecap="round"/>`;
  }
  if (subject === 'pencil') {
    return `${p('M118 330 L330 118 L394 182 L182 394 Z')}${p('M330 118 L372 76 L436 140 L394 182 Z')}${p('M118 330 L96 416 L182 394 Z')}`;
  }
  if (subject === 'heart') {
    return p('M256 404 C118 304 78 232 118 164 C150 112 214 124 256 176 C298 124 362 112 394 164 C434 232 394 304 256 404 Z');
  }
  if (subject === 'star') {
    return `<polygon points="${starPoints(168)}" fill="${fill}" stroke="${ink}" stroke-width="${Math.max(sw, 8)}" stroke-linejoin="round"/>`;
  }
  if (subject === 'arrow') {
    return p('M78 226 H286 V150 L434 256 L286 362 V286 H78 Z');
  }
  if (subject === 'lightning') {
    return p('M292 56 L132 286 H236 L204 456 L392 214 H278 Z');
  }
  if (subject === 'crown') {
    return p('M78 360 L118 150 L196 250 L256 118 L316 250 L394 150 L434 360 Z');
  }
  if (subject === 'anchor') {
    return `<circle cx="256" cy="108" r="28" fill="none" stroke="${ink}" stroke-width="${Math.max(sw, 16)}"/>${line('M256 136 V360', 18)}${line('M196 176 H316', 16)}${line('M126 300 C126 392 386 392 386 300', 18)}${line('M126 300 L92 262', 16)}${line('M386 300 L420 262', 16)}`;
  }
  if (subject === 'compass') {
    const needle = fill === 'none' ? ink : '#ffffff';
    return `<circle cx="256" cy="256" r="156" fill="${fill}" stroke="${ink}" stroke-width="${Math.max(sw, 16)}"/><path d="M256 124 L292 256 L256 388 L220 256 Z" fill="${needle}" stroke="${needle}" stroke-width="4"/>`;
  }
  if (subject === 'sun') {
    return `<circle cx="256" cy="256" r="78" fill="${fill}" stroke="${stroke === 'none' ? fill : stroke}" stroke-width="${Math.max(sw, 12)}"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
      const a = (deg * Math.PI) / 180;
      const x1 = 256 + Math.cos(a) * 112;
      const y1 = 256 + Math.sin(a) * 112;
      const x2 = 256 + Math.cos(a) * 168;
      const y2 = 256 + Math.sin(a) * 168;
      return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${stroke === 'none' ? fill : stroke}" stroke-width="${Math.max(sw, 16)}" stroke-linecap="round"/>`;
    }).join('')}`;
  }
  if (subject === 'moon') {
    return p('M292 78 C188 108 132 196 148 292 C164 392 262 446 356 412 C292 392 250 332 250 256 C250 176 292 118 292 78 Z');
  }
  if (subject === 'cloud') {
    return p('M150 330 H372 C424 330 448 292 430 252 C416 220 380 206 348 216 C332 156 250 140 214 188 C168 176 118 210 122 258 C90 270 96 330 150 330 Z');
  }
  return p('M256 78 C176 150 132 230 156 318 C176 392 256 434 256 434 C256 434 336 392 356 318 C380 230 336 150 256 78 Z M256 150 V400');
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
