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
  rocket: 'rocket',
  butterfly: 'butterfly',
  lighthouse: 'lighthouse',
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
  const colourful = parsed.colourful && !parsed.colour;
  return {
    label: parsed.colourName ? `${parsed.colourName} ${parsed.subject}` : parsed.subject,
    svg: subjectSvg(parsed.subject, ink, outline, style, colourful),
  };
}

function stripRequestWording(text: string): string {
  for (let pass = 0; pass < 4; pass += 1) {
    text = text.replace(/^(?:please\s+)?(?:draw|make|create|generate)\s+(?:me\s+)?/, '');
    text = text.replace(/^(?:i\s+want|i\s+need|i\s+would\s+like)\s+(?:a\s+|an\s+)?/, '');
    text = text.replace(/^(?:a\s+|an\s+|the\s+)/, '');
    text = text.replace(/^(?:logo|icon|stamp|mark|badge|symbol|picture|image|drawing|illustration|photo|sketch)\s+of\s+/, '');
    text = text.replace(/^(?:a\s+|an\s+|the\s+)/, '');
  }
  return text.replace(/\s+(?:logo|icon|stamp|mark|badge|symbol|design)$/g, '').trim();
}

function parseSubjectPrompt(prompt: string): { subject: string; colour: string | null; colourName: string | null; colourful: boolean } | null {
  let text = stripRequestWording(prompt.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim());
  const colourful = /\b(?:colourful|colorful|multi\s*colou?r(?:ed)?|in\s+colou?r|full\s+colou?r|colou?r)\b/.test(text);
  text = text.replace(/\b(?:simple|plain|minimal|small|basic|colourful|colorful|multi\s*colou?r(?:ed)?|in\s+colou?r|full\s+colou?r|colou?r)\b/g, ' ').replace(/\s+/g, ' ').trim();
  text = stripRequestWording(text);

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
  return { subject, colour, colourName, colourful };
}

function subjectSvg(subject: string, ink: string, outline: string, style: DescribeStyle, colourful = false): string {
  const line = style === 'line-art';
  const fill = line ? 'none' : ink;
  const stroke = line || ink === '#f4f7fb' ? outline : 'none';
  const sw = line ? 16 : ink === '#f4f7fb' ? 10 : 0;
  const body = shapeMarkup(subject, fill, stroke, sw, ink, line, colourful);
  const frame = style === 'stamp'
    ? `<circle cx="256" cy="256" r="214" fill="none" stroke="${outline}" stroke-width="18"/>`
    : '';
  const scaled = style === 'stamp' ? `<g transform="translate(256 256) scale(0.62) translate(-256 -256)">${body}</g>` : body;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">${frame}${scaled}</svg>`;
}

function shapeMarkup(subject: string, fill: string, stroke: string, sw: number, ink: string, line: boolean, colourful = false): string {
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
      line ? '' : `<path d="M282 336 H316 V346 C316 356 282 356 282 346 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`,
      line ? '' : `<path d="M208 336 H242 V346 C242 356 208 356 208 346 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`,
      line ? '' : `<path d="M134 336 H168 V346 C168 356 134 356 134 346 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`,
      line ? '' : `<path d="M60 336 H94 V346 C94 356 60 356 60 346 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`,
    ].join('');
  }
  if (subject === 'horse') {
    const mane = ink === '#10243f' ? '#2f5278' : ink === '#f4f7fb' ? '#c5d4e2' : ink;
    const outlined = line || ink === '#f4f7fb';
    const body = 'M62 196 C54 140 112 116 170 128 L214 140 C220 92 248 52 292 34 L296 16 L308 30 L322 14 L332 32 L350 38 L400 54 C430 64 442 86 428 104 L408 114 C392 122 376 114 368 100 L352 112 C328 138 298 144 276 124 L256 176 C230 236 166 258 108 244 H70 C50 240 42 220 62 196 Z';
    const manePath = 'M288 28 C236 46 210 100 228 158 C210 150 204 176 224 188 C208 206 226 232 254 220 C238 188 248 132 280 86 C294 64 304 44 312 30 C302 22 294 22 288 28 Z';
    const tailFill = 'M108 196 C70 200 48 230 24 250 C8 190 60 150 100 188 Z';
    const tailStroke = 'M66 188 C24 168 8 210 34 246';
    const face = [
      line ? '<circle cx="392" cy="64" r="6" fill="#111111"/>' : eye(392, 64, 7),
      line ? '' : `<ellipse cx="422" cy="96" rx="6" ry="4" fill="${ink === '#10243f' ? '#2f5278' : stroke === 'none' ? '#10243f' : stroke}"/>`,
    ];
    if (outlined) {
      return [
        p(body),
        line
          ? strokePath('M280 46 C236 78 220 128 236 176', 10)
          : `<path d="${manePath}" fill="${mane}" stroke="${stroke}" stroke-width="6" stroke-linejoin="round"/>`,
        strokePath(tailStroke, 16),
        strokePath('M246 214 V340', 16),
        strokePath('M192 236 V340', 16),
        strokePath('M126 250 V340', 16),
        strokePath('M78 246 V340', 16),
        strokePath('M232 348 H262', 12),
        strokePath('M178 348 H208', 12),
        strokePath('M112 348 H142', 12),
        strokePath('M64 348 H94', 12),
        ...face,
      ].join('');
    }
    return [
      p(body),
      p(tailFill),
      `<path d="${manePath}" fill="${mane}" stroke="none" stroke-width="0" stroke-linejoin="round"/>`,
      p('M232 222 H262 L266 340 H278 V358 H222 V340 H232 Z'),
      p('M178 230 H206 L208 340 H220 V358 H168 V340 H178 Z'),
      p('M112 230 H140 L138 340 H150 V358 H102 V340 H112 Z'),
      p('M64 214 H92 L88 340 H100 V358 H54 V340 H64 Z'),
      ...face,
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
    if (line) {
      return [
        strokePath('M176 168 C164 78 198 48 214 132', 14),
        strokePath('M236 164 C252 70 292 58 268 140', 14),
        p('M156 214 C156 168 190 148 228 156 C266 164 284 196 274 228 C304 240 322 276 304 312 C282 352 220 364 176 346 C128 328 112 282 128 246 C136 228 146 218 156 214 Z'),
        strokePath('M292 292 C328 286 340 318 314 338', 12),
        '<circle cx="206" cy="198" r="6" fill="#111111"/>',
        '<circle cx="242" cy="198" r="6" fill="#111111"/>',
        '<ellipse cx="224" cy="220" rx="7" ry="5" fill="#111111"/>',
        strokePath('M168 346 V372 H198', 12),
        strokePath('M214 350 V372 H244', 12),
        strokePath('M278 348 V372 H318', 12),
      ].join('');
    }
    const inner = '#d7e4f0';
    return [
      p('M168 168 C150 70 196 36 214 128 L206 176 Z'),
      p('M214 164 C230 62 286 48 268 140 L246 184 Z'),
      `<path d="M176 150 C168 86 196 68 206 128 Z" fill="${inner}"/>`,
      `<path d="M226 146 C244 82 268 78 256 138 Z" fill="${inner}"/>`,
      p('M150 214 C150 168 188 146 230 156 C268 164 286 196 276 228 C300 236 318 268 304 304 C286 348 230 362 184 348 C132 332 112 286 128 248 C136 230 142 220 150 214 Z'),
      p('M286 300 C330 292 348 328 318 352 C292 372 262 348 286 300 Z'),
      line ? '<circle cx="206" cy="198" r="7" fill="#111111"/>' : eye(206, 198, 8),
      line ? '<circle cx="242" cy="198" r="7" fill="#111111"/>' : eye(242, 198, 8),
      line ? '' : '<ellipse cx="224" cy="222" rx="11" ry="8" fill="#f4f7fb"/>',
      p('M168 336 H206 V358 C206 372 168 372 168 358 Z'),
      p('M222 336 H260 V358 C260 372 222 372 222 358 Z'),
      p('M292 344 H346 V358 C346 372 292 372 292 358 Z'),
    ].join('');
  }
  if (subject === 'rocket') {
    const pale = ink === '#f4f7fb';
    const accent = line ? 'none' : pale ? fill : (ink === '#10243f' ? '#c62828' : fill);
    const accentStroke = line || pale ? paint : accent;
    const windowFill = line ? 'none' : '#d7e4f0';
    const flame = line ? paint : '#ef6c00';
    const core = line ? 'none' : '#f9a825';
    return [
      p('M256 48 C292 96 308 150 308 214 V312 H204 V214 C204 150 220 96 256 48 Z'),
      `<path d="M256 48 C276 78 286 112 288 148 H224 C226 112 236 78 256 48 Z" fill="${accent}" stroke="${accentStroke}" stroke-width="${line || pale ? Math.max(sw, 8) : 0}" stroke-linejoin="round"/>`,
      `<circle cx="256" cy="196" r="28" fill="${windowFill}" stroke="${paint}" stroke-width="${Math.max(sw, 8)}"/>`,
      line ? '' : '<circle cx="256" cy="196" r="14" fill="#7eb6d9"/>',
      `<path d="M204 248 L148 318 L204 312 Z" fill="${accent}" stroke="${accentStroke}" stroke-width="${line || pale ? Math.max(sw, 8) : 0}" stroke-linejoin="round"/>`,
      `<path d="M308 248 L364 318 L308 312 Z" fill="${accent}" stroke="${accentStroke}" stroke-width="${line || pale ? Math.max(sw, 8) : 0}" stroke-linejoin="round"/>`,
      `<path d="M228 312 C228 368 256 430 256 430 C256 430 284 368 284 312 Z" fill="${line ? 'none' : flame}" stroke="${pale ? paint : flame}" stroke-width="${line || pale ? Math.max(sw, 8) : 0}" stroke-linejoin="round"/>`,
      line ? '' : `<path d="M244 312 C244 352 256 392 256 392 C256 392 268 352 268 312 Z" fill="${core}"/>`,
    ].join('');
  }
  if (subject === 'butterfly') {
    const monarch = colourful && !line && ink === '#10243f';
    const wing = line ? 'none' : monarch ? '#1a1a1a' : (ink === '#10243f' ? '#0f766e' : fill);
    const wingStroke = line ? paint : monarch ? '#1a1a1a' : (ink === '#10243f' ? '#0f766e' : fill);
    const upper = line ? 'none' : monarch ? '#f08a24' : (ink === '#10243f' ? '#5ee0c8' : '#d7e4f0');
    const lower = line ? 'none' : monarch ? '#f2c14e' : (ink === '#10243f' ? '#7ddec8' : '#e7eef5');
    const bodyInk = monarch ? '#1a1a1a' : ink;
    return [
      `<path d="M248 168 C180 70 70 92 78 176 C84 236 150 250 214 230 C170 270 150 340 196 372 C236 400 256 340 256 292 Z" fill="${wing}" stroke="${wingStroke}" stroke-width="${line ? sw : 0}" stroke-linejoin="round"/>`,
      `<path d="M264 168 C332 70 442 92 434 176 C428 236 362 250 298 230 C342 270 362 340 316 372 C276 400 256 340 256 292 Z" fill="${wing}" stroke="${wingStroke}" stroke-width="${line ? sw : 0}" stroke-linejoin="round"/>`,
      line ? '' : `<path d="M248 176 C196 108 112 122 118 176 C124 214 176 222 220 206 Z" fill="${upper}"/>`,
      line ? '' : `<path d="M264 176 C316 108 400 122 394 176 C388 214 336 222 292 206 Z" fill="${upper}"/>`,
      line ? '' : `<path d="M236 214 C210 250 206 318 236 348 C250 328 252 270 248 230 Z" fill="${lower}"/>`,
      line ? '' : `<path d="M276 214 C302 250 306 318 276 348 C262 328 260 270 264 230 Z" fill="${lower}"/>`,
      monarch ? '<circle cx="128" cy="150" r="7" fill="#f7f4ee"/><circle cx="384" cy="150" r="7" fill="#f7f4ee"/><circle cx="150" cy="196" r="6" fill="#f7f4ee"/><circle cx="362" cy="196" r="6" fill="#f7f4ee"/><circle cx="196" cy="330" r="6" fill="#f7f4ee"/><circle cx="316" cy="330" r="6" fill="#f7f4ee"/>' : '',
      `<ellipse cx="256" cy="250" rx="16" ry="78" fill="${line ? 'none' : bodyInk}" stroke="${paint}" stroke-width="${line ? sw : 0}"/>`,
      `<circle cx="256" cy="168" r="16" fill="${line ? 'none' : bodyInk}" stroke="${paint}" stroke-width="${line ? sw : 0}"/>`,
      strokePath('M248 156 C230 120 206 108 188 118', 8),
      strokePath('M264 156 C282 120 306 108 324 118', 8),
      `<circle cx="188" cy="118" r="7" fill="${paint}"/>`,
      `<circle cx="324" cy="118" r="7" fill="${paint}"/>`,
    ].join('');
  }
  if (subject === 'lighthouse') {
    const band = line ? 'none' : (ink === '#f4f7fb' ? '#d7e4f0' : '#f4f7fb');
    const lamp = line ? 'none' : '#f9a825';
    const pale = ink === '#f4f7fb';
    const roof = line ? 'none' : pale ? fill : (ink === '#10243f' ? '#c62828' : fill);
    const roofStroke = line || pale ? paint : roof;
    const rock = line ? 'none' : '#54606c';
    const water = line ? paint : '#7eb6d9';
    return [
      p('M214 168 H298 L286 392 H226 Z'),
      `<path d="M226 214 H286 V248 H226 Z" fill="${band}" stroke="${paint}" stroke-width="${line ? Math.max(sw - 4, 8) : 0}"/>`,
      `<path d="M222 292 H290 V326 H222 Z" fill="${band}" stroke="${paint}" stroke-width="${line ? Math.max(sw - 4, 8) : 0}"/>`,
      `<path d="M206 148 H306 V176 H206 Z" fill="${roof}" stroke="${roofStroke}" stroke-width="${line || pale ? sw : 0}" stroke-linejoin="round"/>`,
      `<path d="M222 108 H290 V148 H222 Z" fill="${lamp}" stroke="${paint}" stroke-width="${line ? sw : 6}" stroke-linejoin="round"/>`,
      `<path d="M214 108 L256 72 L298 108 Z" fill="${roof}" stroke="${roofStroke}" stroke-width="${line || pale ? sw : 0}" stroke-linejoin="round"/>`,
      `<circle cx="256" cy="64" r="8" fill="${paint}"/>`,
      `<path d="M196 392 H316 L340 430 H172 Z" fill="${rock}" stroke="${paint}" stroke-width="${line ? sw : 0}" stroke-linejoin="round"/>`,
      `<path d="M150 430 H362 C340 456 172 456 150 430 Z" fill="${line ? 'none' : water}" stroke="${water}" stroke-width="${line ? Math.max(sw, 10) : 0}" stroke-linejoin="round"/>`,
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
