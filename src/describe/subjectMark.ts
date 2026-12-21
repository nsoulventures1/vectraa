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
  cat: 'cat',
  owl: 'owl',
  fish: 'fish',
  elephant: 'elephant',
  car: 'car',
  bicycle: 'bicycle',
  bike: 'bicycle',
  plane: 'plane',
  airplane: 'plane',
  aeroplane: 'plane',
  boat: 'boat',
  sailboat: 'boat',
  mountains: 'mountains',
  mountain: 'mountains',
  valley: 'valley',
  beach: 'beach',
  sunset: 'sunset',
  skyline: 'skyline',
  fox: 'fox',
  'geometric fox': 'fox',
  dog: 'dog',
  puppy: 'dog',
  horse: 'horse',
  pony: 'horse',
  bird: 'bird',
  rabbit: 'rabbit',
  bunny: 'rabbit',
  duck: 'duck',
  'coffee shop with a cup': 'coffee-shop',
  'coffee shop logo with a cup': 'coffee-shop',
  'coffee shop cup': 'coffee-shop',
};

/**
 * Short requests for a common object, animal, vehicle, or simple scene are
 * drawn as vectors directly. The image model often adds scenery, a lid, or
 * shading, and a high trace score only means the vector matches that drawing.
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
  text = text.replace(/\b(?:simple|plain|minimal|small|basic|colourful|colorful)\b/g, ' ').replace(/\s+/g, ' ').trim();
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
  const body = shapeMarkup(subject, fill, stroke, sw, ink, line);
  const frame = style === 'stamp'
    ? `<circle cx="256" cy="256" r="214" fill="none" stroke="${outline}" stroke-width="18"/>`
    : '';
  const scaled = style === 'stamp' ? `<g transform="translate(256 256) scale(0.62) translate(-256 -256)">${body}</g>` : body;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">${frame}${scaled}</svg>`;
}

function shapeMarkup(subject: string, fill: string, stroke: string, sw: number, ink: string, line: boolean): string {
  const paint = stroke === 'none' ? fill : stroke;
  const p = (d: string, extra = '') => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
  const strokePath = (d: string, width = 18, colour = paint) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${Math.max(sw, width)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const eyeFill = fill === '#f4f7fb' ? stroke : '#ffffff';
  const eye = (cx: number, cy: number, r = 8) => line
    ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${paint}" stroke-width="${Math.max(sw, 8)}"/>`
    : `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${eyeFill}"/>`;

  if (subject === 'cup') {
    return `${p('M128 176 H332 V300 C332 360 286 404 214 404 C150 404 128 360 128 300 Z')}${strokePath('M332 214 H386 C424 214 424 292 386 292 H332', 16)}${strokePath('M176 148 C184 112 206 112 214 148', 12)}${strokePath('M236 140 C244 100 268 100 276 140', 12)}`;
  }
  if (subject === 'chair') {
    return `${p('M168 78 H344 V236 H168 Z')}${p('M132 236 H380 V292 H132 Z')}${strokePath('M168 292 V430', 20)}${strokePath('M344 292 V430', 20)}`;
  }
  if (subject === 'lamp') {
    return `${p('M176 78 H336 L372 210 H140 Z')}${strokePath('M256 210 V360', 18)}${p('M176 360 H336 V396 H176 Z')}`;
  }
  if (subject === 'key') {
    return `<path d="M168 168 A78 78 0 1 1 168 324 A78 78 0 1 1 168 168 Z M168 214 A32 32 0 1 0 168 278 A32 32 0 1 0 168 214 Z" fill="${fill}" fill-rule="evenodd" stroke="${stroke}" stroke-width="${sw}"/>${p('M236 230 H430 V282 H392 V322 H352 V282 H236 Z')}`;
  }
  if (subject === 'umbrella') {
    return `${p('M64 250 C64 140 448 140 448 250 C400 214 352 250 304 214 C256 250 208 214 160 250 C112 214 88 250 64 250 Z')}${strokePath('M256 250 V392 C256 424 214 424 214 392', 16)}`;
  }
  if (subject === 'camera') {
    return `${p('M78 168 H168 L196 124 H316 L344 168 H434 V372 H78 Z')}<circle cx="256" cy="270" r="62" fill="${fill === 'none' ? 'none' : '#ffffff'}" stroke="${paint}" stroke-width="${Math.max(sw, 14)}"/>`;
  }
  if (subject === 'clock') {
    const hand = fill === 'none' ? paint : '#ffffff';
    return `<circle cx="256" cy="256" r="150" fill="${fill}" stroke="${paint}" stroke-width="${Math.max(sw, 16)}"/><path d="M256 256 V156" fill="none" stroke="${hand}" stroke-width="16" stroke-linecap="round"/><path d="M256 256 H344" fill="none" stroke="${hand}" stroke-width="16" stroke-linecap="round"/>`;
  }
  if (subject === 'pencil') {
    const wood = line ? 'none' : '#e0b15a';
    const woodStroke = line ? paint : '#8a5a22';
    const tip = line ? 'none' : '#f3d7a1';
    const graphite = line ? paint : '#2b2f36';
    const ferrule = line ? 'none' : '#c5ced6';
    const eraser = line ? 'none' : '#e7a0b0';
    return [
      `<path d="M118 338 L318 138 L366 186 L166 386 Z" fill="${wood}" stroke="${woodStroke}" stroke-width="${line ? sw : 8}" stroke-linejoin="round"/>`,
      `<path d="M142 314 L342 114" fill="none" stroke="${line ? paint : '#c48a3a'}" stroke-width="${line ? 8 : 6}" stroke-linecap="round"/>`,
      `<path d="M118 338 L78 430 L166 386 Z" fill="${tip}" stroke="${woodStroke}" stroke-width="${line ? sw : 8}" stroke-linejoin="round"/>`,
      `<path d="M78 430 L96 392 L112 408 Z" fill="${graphite}" stroke="${graphite}" stroke-width="4" stroke-linejoin="round"/>`,
      `<path d="M318 138 L352 104 L400 152 L366 186 Z" fill="${ferrule}" stroke="${line ? paint : '#6d7b88'}" stroke-width="${line ? sw : 8}" stroke-linejoin="round"/>`,
      `<path d="M336 120 L384 168" fill="none" stroke="${line ? paint : '#8b98a4'}" stroke-width="6"/>`,
      `<path d="M352 104 L378 78 L426 126 L400 152 Z" fill="${eraser}" stroke="${line ? paint : '#b56b7c'}" stroke-width="${line ? sw : 8}" stroke-linejoin="round"/>`,
    ].join('');
  }
  if (subject === 'heart') {
    return p('M256 404 C118 304 78 232 118 164 C150 112 214 124 256 176 C298 124 362 112 394 164 C434 232 394 304 256 404 Z');
  }
  if (subject === 'star') {
    return `<polygon points="${starPoints(168)}" fill="${fill}" stroke="${paint}" stroke-width="${Math.max(sw, 8)}" stroke-linejoin="round"/>`;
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
    return `<circle cx="256" cy="108" r="28" fill="none" stroke="${paint}" stroke-width="${Math.max(sw, 16)}"/>${strokePath('M256 136 V360', 18)}${strokePath('M196 176 H316', 16)}${strokePath('M126 300 C126 392 386 392 386 300', 18)}${strokePath('M126 300 L92 262', 16)}${strokePath('M386 300 L420 262', 16)}`;
  }
  if (subject === 'compass') {
    const north = line ? paint : '#c62828';
    const south = line ? paint : (fill === 'none' ? paint : '#d9e2ec');
    const face = line ? 'none' : (fill === '#f4f7fb' ? '#f4f7fb' : '#ffffff');
    return [
      `<circle cx="256" cy="256" r="168" fill="${face}" stroke="${paint}" stroke-width="${Math.max(sw, 16)}"/>`,
      `<circle cx="256" cy="256" r="132" fill="none" stroke="${paint}" stroke-width="${Math.max(sw, 8)}"/>`,
      strokePath('M256 96 V124', 10),
      strokePath('M256 388 V416', 10),
      strokePath('M96 256 H124', 10),
      strokePath('M388 256 H416', 10),
      `<path d="M256 118 L286 256 L256 236 L226 256 Z" fill="${north}" stroke="${north}" stroke-width="4" stroke-linejoin="round"/>`,
      `<path d="M256 394 L286 256 L256 276 L226 256 Z" fill="${south}" stroke="${line ? paint : '#8aa0b5'}" stroke-width="4" stroke-linejoin="round"/>`,
      `<circle cx="256" cy="256" r="14" fill="${paint}"/>`,
    ].join('');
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
  if (subject === 'leaf') {
    return p('M256 78 C176 150 132 230 156 318 C176 392 256 434 256 434 C256 434 336 392 356 318 C380 230 336 150 256 78 Z M256 150 V400');
  }
  if (subject === 'cat') {
    return `${p('M176 196 L156 108 L214 156 C236 132 286 132 308 156 L366 108 L346 196 C392 220 392 292 348 322 L348 400 H304 V336 H220 V400 H176 V322 C128 292 132 220 176 196 Z')}${strokePath('M348 300 C410 292 430 240 404 206', 14)}${eye(214, 214, 8)}${eye(292, 214, 8)}${line ? '' : '<path d="M246 246 L256 258 L266 246 Z" fill="#ffffff"/>'}`;
  }
  if (subject === 'owl') {
    const beak = line ? paint : '#e0b15a';
    return `${p('M148 214 C148 132 196 86 256 86 C316 86 364 132 364 214 C364 292 328 348 256 392 C184 348 148 292 148 214 Z')}${p('M176 118 L196 62 L228 112 Z')}${p('M284 112 L316 62 L336 118 Z')}<circle cx="214" cy="196" r="34" fill="${line ? 'none' : '#ffffff'}" stroke="${paint}" stroke-width="${Math.max(sw, 10)}"/><circle cx="298" cy="196" r="34" fill="${line ? 'none' : '#ffffff'}" stroke="${paint}" stroke-width="${Math.max(sw, 10)}"/>${eye(214, 196, 12)}${eye(298, 196, 12)}<path d="M256 214 L238 246 H274 Z" fill="${beak}" stroke="${beak}" stroke-width="4" stroke-linejoin="round"/>${strokePath('M214 368 V404', 12)}${strokePath('M298 368 V404', 12)}${strokePath('M198 404 H230', 10)}${strokePath('M282 404 H314', 10)}`;
  }
  if (subject === 'fish') {
    const dorsal = line
      ? strokePath('M220 198 C252 150 304 158 292 206', 12)
      : p('M214 196 C248 132 318 148 292 206 Z');
    const lower = line
      ? strokePath('M250 300 C278 322 286 346 250 338', 12)
      : p('M248 292 C286 318 292 352 250 340 Z');
    return `${p('M108 256 C156 176 286 160 348 214 L424 164 V348 L348 298 C286 352 156 336 108 256 Z')}${dorsal}${lower}${eye(176, 236, 10)}${strokePath('M214 214 C236 240 236 276 214 300', 10)}`;
  }
  if (subject === 'elephant') {
    return [
      p('M96 292 C96 214 154 168 236 176 L318 188 C336 150 392 146 418 184 C448 196 456 236 438 268 L424 292 H404 V400 H348 V328 H292 V400 H232 V328 H168 V400 H112 V318 C96 312 96 300 96 292 Z'),
      line
        ? `<path d="M286 214 C246 214 236 258 262 292 C292 318 338 292 334 248" fill="none" stroke="${paint}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`
        : `<path d="M292 168 C236 156 214 214 244 274 C274 322 356 300 366 236 C374 186 334 168 292 168 Z" fill="#2f5278" stroke="${paint}" stroke-width="6" stroke-linejoin="round"/><path d="M292 196 C258 190 248 224 266 260 C286 288 332 276 338 236 C342 208 318 196 292 196 Z" fill="#d7e4f0"/>`,
      p('M430 214 C478 206 498 250 478 300 C466 328 430 322 440 294 C456 266 454 236 430 232 Z'),
      strokePath('M108 268 C84 252 80 226 100 210', 12),
      eye(392, 206, 8),
      line ? '' : '<path d="M424 248 L448 268 L428 262 Z" fill="#f4f7fb"/>',
    ].join('');
  }
  if (subject === 'car') {
    return `${p('M78 292 H118 L156 214 H332 L392 292 H434 V348 H78 Z')}<circle cx="156" cy="356" r="36" fill="${line ? 'none' : '#ffffff'}" stroke="${paint}" stroke-width="${Math.max(sw, 14)}"/><circle cx="356" cy="356" r="36" fill="${line ? 'none' : '#ffffff'}" stroke="${paint}" stroke-width="${Math.max(sw, 14)}"/>${line ? '' : '<path d="M176 230 H250 V286 H150 Z" fill="#d9e7f2"/><path d="M266 230 H322 L360 286 H266 Z" fill="#d9e7f2"/>'}`;
  }
  if (subject === 'bicycle') {
    const spokes = (cx: number) => [0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
      const a = (deg * Math.PI) / 180;
      const x = cx + Math.cos(a) * 78;
      const y = 328 + Math.sin(a) * 78;
      return `<path d="M${cx} 328 L${x.toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="${paint}" stroke-width="${Math.max(sw, 6)}" stroke-linecap="round"/>`;
    }).join('');
    return `${spokes(148)}${spokes(372)}<circle cx="148" cy="328" r="86" fill="none" stroke="${paint}" stroke-width="${Math.max(sw, 16)}"/><circle cx="372" cy="328" r="86" fill="none" stroke="${paint}" stroke-width="${Math.max(sw, 16)}"/>${strokePath('M148 328 L214 196 H318 L372 328', 16)}${strokePath('M214 196 L248 328 H318', 16)}${strokePath('M318 196 L348 140 H392', 14)}${strokePath('M214 196 H168 V176', 14)}<circle cx="248" cy="328" r="16" fill="none" stroke="${paint}" stroke-width="${Math.max(sw, 8)}"/><circle cx="148" cy="328" r="12" fill="${paint}"/><circle cx="372" cy="328" r="12" fill="${paint}"/>`;
  }
  if (subject === 'plane') {
    return `${p('M64 268 C64 236 108 220 168 228 L300 228 L360 168 H404 L372 236 L448 248 L448 288 L372 300 L404 368 H360 L300 300 L168 300 C108 308 64 292 64 268 Z')}${p('M196 228 L168 156 H214 L246 228 Z')}${p('M196 300 L168 372 H214 L246 300 Z')}`;
  }
  if (subject === 'boat') {
    return `${p('M96 292 H416 L372 372 H140 Z')}${strokePath('M256 292 V118', 14)}${p('M256 132 L256 276 L372 276 Z')}${p('M256 156 L168 276 H256 Z')}`;
  }
  if (subject === 'mountains') {
    return `${p('M48 372 L176 168 L248 268 L332 132 L464 372 Z')}${line ? '' : '<path d="M176 168 L214 236 L156 236 Z" fill="#ffffff"/><path d="M332 132 L368 196 L304 196 Z" fill="#ffffff"/>'}`;
  }
  if (subject === 'valley') {
    const river = line ? paint : '#7eb6d9';
    return `${p('M40 150 L168 292 L256 214 L344 292 L472 150 L472 400 L40 400 Z')}<path d="M168 300 C210 348 302 348 344 300 C330 360 182 360 168 300 Z" fill="${river}" stroke="${river}" stroke-width="8"/>`;
  }
  if (subject === 'beach') {
    const sun = line ? fill : (ink === '#10243f' ? '#f9a825' : fill);
    const sunStroke = line ? stroke : (ink === '#10243f' ? '#f9a825' : stroke);
    return `${p('M48 312 C128 276 188 340 256 312 C324 284 388 340 464 312 V400 H48 Z')}<circle cx="372" cy="124" r="40" fill="${sun}" stroke="${sunStroke}" stroke-width="${sw}"/>${strokePath('M156 320 C150 250 188 196 214 168', 14)}${p('M214 168 C168 140 132 176 156 206 C176 168 196 156 214 168 Z')}${p('M214 168 C250 132 292 156 274 196 C250 164 230 156 214 168 Z')}${p('M214 168 C214 120 250 108 268 136 C236 132 220 148 214 168 Z')}`;
  }
  if (subject === 'sunset') {
    const sun = line ? fill : (ink === '#10243f' ? '#ef6c00' : fill);
    const sunStroke = line ? stroke : (ink === '#10243f' ? '#ef6c00' : stroke);
    return `<path d="M96 300 A160 160 0 0 1 416 300 Z" fill="${sun}" stroke="${sunStroke}" stroke-width="${sw}"/>${strokePath('M48 300 H464', 16)}${strokePath('M96 348 H416', 12)}${strokePath('M140 392 H372', 12)}`;
  }
  if (subject === 'skyline') {
    return `${p('M64 392 V220 H132 V168 H196 V248 H248 V120 H316 V200 H360 V148 H448 V392 Z')}${line ? '' : '<rect x="148" y="196" width="22" height="28" fill="#ffffff"/><rect x="268" y="156" width="22" height="28" fill="#ffffff"/><rect x="384" y="188" width="22" height="28" fill="#ffffff"/>'}`;
  }
  if (subject === 'fox') {
    const fur = line ? 'none' : (ink === '#10243f' ? '#e07a2f' : ink);
    const cream = line ? 'none' : '#f4e1c8';
    const dark = line ? paint : '#10243f';
    return [
      `<path d="M124 292 L146 92 L214 176 L256 148 L298 176 L366 92 L388 292 C356 368 156 368 124 292 Z" fill="${fur}" stroke="${dark}" stroke-width="${line ? sw : 10}" stroke-linejoin="round"/>`,
      `<path d="M176 292 L214 214 L256 268 L298 214 L336 292 C312 332 200 332 176 292 Z" fill="${cream}" stroke="${dark}" stroke-width="${line ? Math.max(sw - 4, 8) : 8}" stroke-linejoin="round"/>`,
      `<path d="M256 268 L236 312 H276 Z" fill="${dark}"/>`,
      eye(214, 236, 11),
      eye(298, 236, 11),
    ].join('');
  }
  if (subject === 'dog') {
    const muzzle = line ? 'none' : '#d7e4f0';
    const ear = line ? 'none' : (ink === '#10243f' ? '#2f5278' : fill);
    return [
      p('M56 238 C56 188 102 160 160 168 L220 180 L248 146 C270 124 312 132 322 162 L358 174 C378 180 380 200 362 206 L324 214 L312 238 V336 H286 V276 H238 V336 H212 V276 H164 V336 H138 V276 H90 V336 H64 V270 C56 262 56 248 56 238 Z'),
      `<path d="M250 146 C286 158 292 206 262 236 C214 206 214 132 250 146 Z" fill="${ear}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`,
      strokePath('M64 216 C26 198 20 150 54 130', 16),
      line ? '<circle cx="304" cy="158" r="6" fill="#111111"/>' : eye(304, 158, 7),
      `<ellipse cx="362" cy="186" rx="8" ry="6" fill="${muzzle}"/>`,
    ].join('');
  }
  if (subject === 'horse') {
    const mane = ink === '#10243f' ? '#2f5278' : ink === '#f4f7fb' ? '#c5d4e2' : ink;
    const outlined = line || ink === '#f4f7fb';
    const tail = outlined
      ? 'M108 186 C58 188 36 228 48 274'
      : 'M124 184 C72 176 40 214 50 266';
    const manePath = 'M314 92 C272 108 256 162 280 216 C264 234 290 248 306 224 C286 170 294 128 340 108 C332 98 324 92 314 92 Z';
    return [
      p('M108 198 C92 156 140 138 194 148 L232 156 C244 118 268 92 302 84 C308 64 302 40 316 34 C328 30 332 54 324 78 C334 62 342 38 356 34 C368 30 372 54 364 78 L408 96 L486 118 L504 134 L488 148 L450 154 C434 176 408 190 378 182 L348 220 C330 246 300 258 268 254 H294 V376 H272 V268 H230 V376 H208 V268 H166 V376 H144 V268 H112 V376 H90 V236 C96 220 102 208 108 198 Z'),
      strokePath(tail, outlined ? 16 : 18),
      line
        ? strokePath('M310 110 C282 126 276 170 294 202', 12)
        : `<path d="${manePath}" fill="${mane}" stroke="${stroke === 'none' ? 'none' : stroke}" stroke-width="${stroke === 'none' ? 0 : 6}" stroke-linejoin="round"/>`,
      line ? '<circle cx="448" cy="128" r="6" fill="#111111"/>' : eye(448, 128, 7),
      line ? '' : `<circle cx="478" cy="136" r="3.5" fill="${ink === '#10243f' ? '#2f5278' : stroke === 'none' ? '#10243f' : stroke}"/>`,
    ].join('');
  }
  if (subject === 'bird') {
    const wing = line ? 'none' : '#2f5278';
    const beak = line ? paint : '#e0b15a';
    return [
      p('M78 196 C78 140 128 108 186 118 C236 126 268 162 266 206 C246 280 194 310 138 298 C92 288 78 246 78 196 Z'),
      `<path d="M142 184 C170 154 222 162 230 198 C204 216 160 212 142 184 Z" fill="${wing}" stroke="${paint}" stroke-width="${line ? sw : 0}" stroke-linejoin="round"/>`,
      `<path d="M258 176 L338 168 L262 206 Z" fill="${line ? 'none' : beak}" stroke="${beak}" stroke-width="${line ? Math.max(sw, 10) : 4}" stroke-linejoin="round"/>`,
      line ? '<circle cx="230" cy="160" r="7" fill="#111111"/>' : eye(230, 160, 8),
      strokePath('M150 294 L142 336', 12),
      strokePath('M190 298 L200 336', 12),
      strokePath('M128 336 H158', 10),
      strokePath('M186 336 H216', 10),
    ].join('');
  }
  if (subject === 'rabbit') {
    const inner = line ? 'none' : '#d7e4f0';
    return [
      p('M148 140 C132 60 168 32 186 108 L192 158 Z'),
      p('M214 138 C236 56 274 48 258 118 L244 166 Z'),
      `<path d="M156 108 C148 68 172 54 180 102 Z" fill="${inner}"/>`,
      `<path d="M226 106 C240 68 258 66 248 108 Z" fill="${inner}"/>`,
      p('M108 204 C108 146 150 118 206 126 C262 134 296 172 288 222 C280 272 236 306 186 308 C132 310 100 264 108 204 Z'),
      `<circle cx="268" cy="282" r="26" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`,
      line ? '<circle cx="176" cy="178" r="8" fill="#111111"/>' : eye(176, 178, 8),
      line ? '<circle cx="220" cy="178" r="8" fill="#111111"/>' : eye(220, 178, 8),
      line ? '' : '<ellipse cx="198" cy="204" rx="14" ry="10" fill="#f4f7fb"/>',
      p('M146 294 V330 H174 V302 Z'),
      p('M214 302 V330 H242 V294 Z'),
    ].join('');
  }
  if (subject === 'duck') {
    const wing = line ? 'none' : '#2f5278';
    const beak = line ? paint : '#e0b15a';
    return [
      p('M78 236 C78 184 126 156 188 162 C236 166 274 186 286 214 L292 176 C300 132 332 112 360 132 C378 146 374 176 352 188 L318 200 C300 214 292 236 286 252 C270 286 220 304 164 300 C108 296 78 272 78 236 Z'),
      strokePath('M86 214 L48 198', 12),
      `<path d="M350 146 L416 142 L420 160 L352 172 Z" fill="${line ? 'none' : beak}" stroke="${beak}" stroke-width="${line ? Math.max(sw, 10) : 4}" stroke-linejoin="round"/>`,
      `<path d="M132 220 C168 194 218 204 226 236 C194 254 144 248 132 220 Z" fill="${wing}" stroke="${paint}" stroke-width="${line ? sw : 0}" stroke-linejoin="round"/>`,
      line ? '<circle cx="330" cy="142" r="6" fill="#111111"/>' : eye(330, 142, 7),
      strokePath('M154 296 V326', 12),
      strokePath('M210 298 V326', 12),
      strokePath('M136 330 H172', 10),
      strokePath('M194 330 H230', 10),
    ].join('');
  }
  if (subject === 'coffee-shop') {
    return `<circle cx="256" cy="256" r="176" fill="none" stroke="${paint}" stroke-width="${Math.max(sw, 16)}"/>${p('M168 214 H312 V300 C312 348 278 380 240 380 C202 380 168 348 168 300 Z')}${strokePath('M312 244 H352 C378 244 378 304 352 304 H312', 14)}${strokePath('M206 188 C214 160 232 160 240 188', 10)}${strokePath('M258 180 C266 150 286 150 294 180', 10)}`;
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
