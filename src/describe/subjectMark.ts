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
  scissors: 'scissors',
  teapot: 'teapot',
  shoe: 'shoe',
  shoes: 'shoe',
  sneaker: 'shoe',
  boot: 'shoe',
  hat: 'hat',
  cap: 'hat',
  bell: 'bell',
  bottle: 'bottle',
  candle: 'candle',
  bag: 'bag',
  handbag: 'bag',
  glasses: 'glasses',
  spectacles: 'glasses',
  watch: 'watch',
  wristwatch: 'watch',
  ring: 'ring',
  envelope: 'envelope',
  hammer: 'hammer',
  spoon: 'spoon',
  fork: 'fork',
  flag: 'flag',
  diamond: 'diamond',
  trophy: 'trophy',
  castle: 'castle',
  bridge: 'bridge',
  train: 'train',
  bus: 'bus',
  truck: 'truck',
  lorry: 'truck',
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
  apple: 'apple',
  house: 'house',
  home: 'house',
  tree: 'tree',
  flower: 'flower',
  book: 'book',
  balloon: 'balloon',
  cake: 'cake',
  guitar: 'guitar',
  phone: 'phone',
  smartphone: 'phone',
  feather: 'feather',
  mushroom: 'mushroom',
  cactus: 'cactus',
  snowflake: 'snowflake',
  gift: 'gift',
  present: 'gift',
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
  const wood = parsed.wooden && !parsed.colour ? '#6d4c41' : null;
  const ink = parsed.colour ?? wood ?? (style === 'line-art' ? '#111111' : '#10243f');
  const outline = parsed.colour === '#f4f7fb' ? '#10243f' : ink;
  const colourful = parsed.colourful && !parsed.colour;
  return {
    label: parsed.colourName ? `${parsed.colourName} ${parsed.subject}` : parsed.wooden ? `wooden ${parsed.subject}` : parsed.subject,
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

function parseSubjectPrompt(prompt: string): { subject: string; colour: string | null; colourName: string | null; colourful: boolean; wooden: boolean } | null {
  let text = stripRequestWording(prompt.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim());
  const colourful = /\b(?:colourful|colorful|multi\s*colou?r(?:ed)?|in\s+colou?r|full\s+colou?r|colou?r)\b/.test(text);
  const wooden = /\bwooden\b/.test(text);
  text = text.replace(/\b(?:simple|plain|minimal|small|basic|colourful|colorful|multi\s*colou?r(?:ed)?|in\s+colou?r|full\s+colou?r|colou?r)\b/g, ' ').replace(/\s+/g, ' ').trim();
  text = text.replace(/\b(?:pairs?\s+of|wooden|ceramic|metal|metallic|glass|leather|plastic|paper|stone|rubber|cotton|clay|porcelain|steel|iron|copper|brass)\b/g, ' ').replace(/\s+/g, ' ').trim();
  text = stripRequestWording(text);

  let colour: string | null = null;
  let colourName: string | null = null;
  const colourMatch = text.match(/^(red|blue|green|yellow|orange|purple|pink|black|white|navy|teal|gold|brown|gray|grey)\s+(.+)$/);
  if (colourMatch) {
    colourName = colourMatch[1];
    colour = COLOURS[colourName];
    text = colourMatch[2].replace(/^(?:a\s+|an\s+|the\s+)/, '');
  }
  const subject = canonicalSubject(text);
  if (!subject) return null;
  return { subject, colour, colourName, colourful, wooden };
}

const SUBJECT_ALIASES: Record<string, string> = {
  kitten: 'cat',
  kittens: 'cat',
  automobile: 'car',
  automobiles: 'car',
  ship: 'boat',
  ships: 'boat',
  sunrise: 'sunset',
  forest: 'tree',
  forests: 'tree',
};

const RELATION_WORDS = new Set([
  'with', 'wearing', 'holding', 'on', 'in', 'under', 'near', 'beside', 'behind',
  'above', 'over', 'by', 'around', 'against', 'inside', 'outside', 'beneath',
  'below', 'atop', 'next',
]);

function singularize(phrase: string): string {
  const parts = phrase.split(' ');
  const last = parts[parts.length - 1] ?? '';
  let stem = last;
  if (last.endsWith('ies') && last.length > 4) stem = `${last.slice(0, -3)}y`;
  else if (/(?:ses|xes|zes|ches|shes)$/.test(last)) stem = last.slice(0, -2);
  else if (last.endsWith('s') && !last.endsWith('ss') && last.length > 3) stem = last.slice(0, -1);
  parts[parts.length - 1] = stem;
  return parts.join(' ');
}

function canonicalSubject(phrase: string): string | null {
  if (SUBJECTS[phrase]) return SUBJECTS[phrase];
  if (SUBJECT_ALIASES[phrase]) return SUBJECT_ALIASES[phrase];
  const singular = singularize(phrase);
  if (singular === phrase) return null;
  return SUBJECTS[singular] ?? SUBJECT_ALIASES[singular] ?? null;
}

const SUBJECT_PHRASE_WORDS = Math.max(
  ...Object.keys(SUBJECTS).map((key) => key.split(' ').length),
  ...Object.keys(SUBJECT_ALIASES).map((key) => key.split(' ').length),
);

/**
 * When the image service is down, draw the main known subject in the prompt.
 * The earliest subject wins. A later subject after with, wearing, holding, on,
 * in, under, near, or a similar relation is ignored when an earlier subject exists.
 */
export function composeDescribedSubjectMention(prompt: string, style: DescribeStyle): DescribedMark | null {
  const direct = composeDescribedSubject(prompt, style);
  if (direct) return direct;
  const words = prompt.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
  let chosen: string | null = null;
  let afterRelation = false;
  for (let index = 0; index < words.length; index += 1) {
    if (RELATION_WORDS.has(words[index])) {
      afterRelation = true;
      continue;
    }
    let matched: string | null = null;
    let matchedLength = 0;
    const limit = Math.min(SUBJECT_PHRASE_WORDS, words.length - index);
    for (let length = limit; length >= 1; length -= 1) {
      const subject = canonicalSubject(words.slice(index, index + length).join(' '));
      if (!subject) continue;
      matched = subject;
      matchedLength = length;
      break;
    }
    if (!matched) continue;
    if (!chosen) chosen = matched;
    else if (afterRelation) {
      index += matchedLength - 1;
      continue;
    }
    index += matchedLength - 1;
  }
  return chosen ? composeDescribedSubject(chosen, style) : null;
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
    return p('M108 48 H214 V236 H404 V304 H348 V456 H300 V304 H168 V456 H108 Z');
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
    const paw = (x: number) => line
      ? `${strokePath(`M${x} 312 L${x + 12} 348 L${x + 2} 372 L${x + 8} 408`, 14)}${strokePath(`M${x - 12} 420 H${x + 18}`, 12)}`
      : `${p(`M${x - 12} 308 H${x + 12} L${x + 18} 346 L${x + 6} 370 L${x + 14} 404 H${x + 22} C${x + 22} 422 ${x + 8} 430 ${x - 4} 430 C${x - 18} 430 ${x - 24} 420 ${x - 16} 406 L${x - 8} 372 L${x - 18} 348 Z`)}`;
    const hind = (x: number) => line
      ? `${strokePath(`M${x} 322 L${x + 10} 354 L${x} 376 L${x + 6} 404`, 12)}${strokePath(`M${x - 10} 414 H${x + 14}`, 10)}`
      : `${p(`M${x - 10} 314 H${x + 10} L${x + 16} 350 L${x + 4} 372 L${x + 12} 398 H${x + 18} C${x + 18} 414 ${x + 6} 422 ${x - 4} 422 C${x - 16} 422 ${x - 20} 412 ${x - 14} 400 L${x - 6} 374 L${x - 16} 352 Z`)}`;
    return `${hind(168)}${hind(344)}${p('M176 196 L156 108 L214 156 C236 132 286 132 308 156 L366 108 L346 196 C392 220 392 292 348 322 C320 348 192 348 164 322 C128 292 132 220 176 196 Z')}${paw(198)}${paw(314)}${strokePath('M348 300 C410 292 430 240 404 206', 14)}${eye(214, 214, 8)}${eye(292, 214, 8)}${line ? '' : '<path d="M246 246 L256 258 L266 246 Z" fill="#ffffff"/>'}`;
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
    const window = line ? 'none' : '#ffffff';
    const wing = line ? 'none' : (ink === '#10243f' ? '#2f5278' : fill);
    const fuselage = 'M64 250 C64 214 108 196 168 200 H340 C404 200 448 222 468 252 C448 282 404 304 340 304 H168 C108 308 64 286 64 250 Z';
    if (line) {
      return [
        strokePath(`${fuselage}`, 16),
        strokePath('M108 204 L72 108 H118 L168 204 Z', 14),
        strokePath('M220 292 L156 392 H214 L292 300 Z', 14),
        strokePath('M214 214 L268 148 H312 L268 214', 12),
        '<circle cx="328" cy="236" r="8" fill="none" stroke="#111111" stroke-width="8"/>',
        '<circle cx="362" cy="236" r="8" fill="none" stroke="#111111" stroke-width="8"/>',
        '<circle cx="396" cy="236" r="8" fill="none" stroke="#111111" stroke-width="8"/>',
      ].join('');
    }
    return [
      `<path d="M214 214 L268 148 H312 L268 214 Z" fill="${wing}" stroke="${paint}" stroke-width="0" stroke-linejoin="round"/>`,
      p(fuselage),
      p('M108 204 L72 108 H118 L168 204 Z'),
      p('M132 206 L108 168 H148 L176 206 Z'),
      `<path d="M220 292 L156 392 H214 L292 300 Z" fill="${wing}" stroke="${paint}" stroke-width="0" stroke-linejoin="round"/>`,
      `<circle cx="328" cy="236" r="10" fill="${window}"/>`,
      `<circle cx="362" cy="236" r="10" fill="${window}"/>`,
      `<circle cx="396" cy="236" r="10" fill="${window}"/>`,
      line ? '' : `<path d="M430 228 C448 232 458 242 462 252 C450 248 438 244 424 242 Z" fill="${ink === '#10243f' ? '#d7e4f0' : '#ffffff'}"/>`,
    ].join('');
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
    const leg = (x: number) => line
      ? `${strokePath(`M${x} 262 L${x + 12} 300 L${x + 2} 322 L${x + 8} 348`, 14)}${strokePath(`M${x - 10} 356 H${x + 18}`, 12)}`
      : `${p(`M${x - 12} 252 H${x + 12} L${x + 18} 292 L${x + 6} 318 L${x + 14} 344 H${x + 22} C${x + 22} 360 ${x + 10} 368 ${x - 2} 368 C${x - 16} 368 ${x - 22} 358 ${x - 16} 346 L${x - 8} 322 L${x - 18} 294 Z`)}`;
    return [
      p('M56 238 C56 188 102 160 160 168 L220 180 L248 146 C270 124 312 132 322 162 L358 174 C378 180 380 200 362 206 L324 214 L312 238 C300 272 248 292 176 286 C108 280 64 262 56 238 Z'),
      `<path d="M250 146 C286 158 292 206 262 236 C214 206 214 132 250 146 Z" fill="${ear}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`,
      strokePath('M64 216 C26 198 20 150 54 130', 16),
      line ? '<circle cx="304" cy="158" r="6" fill="#111111"/>' : eye(304, 158, 7),
      `<ellipse cx="362" cy="186" rx="8" ry="6" fill="${muzzle}"/>`,
      leg(292),
      leg(228),
      leg(156),
      leg(92),
    ].join('');
  }
  if (subject === 'horse') {
    const mane = ink === '#10243f' ? '#2f5278' : ink === '#f4f7fb' ? '#c5d4e2' : ink;
    const far = ink === '#10243f' ? '#0b1c33' : ink === '#f4f7fb' ? '#e7eef5' : ink;
    const body = 'M86 200 C74 140 130 112 196 120 L270 132 C292 86 328 46 372 36 L378 16 L394 36 L412 14 L426 40 L450 48 C472 56 490 70 496 84 C500 96 490 104 474 104 C460 104 450 100 442 98 C430 102 420 102 414 98 C396 120 376 152 366 192 C356 234 346 276 330 292 C300 304 220 304 146 300 C98 294 72 256 86 200 Z';
    const lineBody = 'M86 200 C74 140 130 112 196 120 L270 132 C292 86 328 46 372 36 L378 16 L394 36 L412 14 L426 40 L450 48 C472 56 490 70 496 84 C498 96 486 110 466 112 C442 116 424 124 414 140 C398 164 378 184 366 204 C356 240 346 276 330 292 C300 304 220 304 146 300 C98 294 72 256 86 200 Z';
    const manePath = 'M374 48 C340 76 320 120 324 166 C326 178 334 182 340 172 C334 140 350 98 378 64 C384 54 382 48 374 48 Z';
    const tailFill = 'M86 186 C34 168 8 216 10 278 C12 328 32 362 58 374 C70 358 74 336 76 312 C82 338 90 360 104 370 C94 338 90 304 92 268 C94 226 96 196 86 186 Z';
    const face = [
      line ? '<circle cx="450" cy="74" r="6" fill="#111111"/>' : eye(450, 74, 8),
      line ? '' : `<ellipse cx="474" cy="92" rx="7" ry="4" fill="${ink === '#10243f' ? '#2f5278' : stroke === 'none' ? '#10243f' : stroke}"/>`,
    ];
    const hoof = (d: string) => strokePath(d, 12);
    if (line) {
      return [
        p(lineBody),
        strokePath('M358 58 C326 100 314 144 324 184', 10),
        strokePath('M100 206 C48 188 18 230 28 286 C36 332 58 358 86 348', 14),
        strokePath('M92 214 C58 230 46 276 58 322 C66 348 78 360 92 354', 10),
        strokePath('M358 248 C364 296 380 318 362 344 C348 372 352 414 350 436', 12),
        strokePath('M286 296 C292 324 306 340 290 360 C276 382 280 414 278 436', 12),
        strokePath('M206 296 C200 324 184 340 200 360 C214 382 210 414 212 436', 12),
        strokePath('M138 288 C132 318 116 336 132 356 C146 378 142 414 144 436', 12),
        `<path d="M336 434 C334 446 338 456 350 458 C362 456 368 446 364 434" fill="none" stroke="${paint}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`,
        `<path d="M264 434 C262 446 266 456 278 458 C290 456 296 446 292 434" fill="none" stroke="${paint}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`,
        `<path d="M198 434 C196 446 200 456 212 458 C224 456 230 446 226 434" fill="none" stroke="${paint}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`,
        `<path d="M130 434 C128 446 132 456 144 458 C156 456 162 446 158 434" fill="none" stroke="${paint}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`,
        ...face,
      ].join('');
    }
    const legStroke = ink === '#f4f7fb' ? 8 : sw;
    const leg = (d: string, colour = fill) => `<path d="${d}" fill="${colour}" stroke="${stroke}" stroke-width="${legStroke}" stroke-linejoin="round" stroke-linecap="round"/>`;
    return [
      leg('M246 230 H278 C280 286 282 314 288 330 C296 342 290 352 282 362 C278 392 280 414 282 428 L288 432 L290 446 L286 458 H244 L242 446 L254 432 C258 414 256 392 260 362 C252 352 248 342 252 330 C246 314 246 286 246 230 Z', far),
      leg('M88 234 H118 C118 286 116 314 112 330 C106 342 112 352 118 362 C122 392 120 414 118 428 L124 432 L126 446 L122 458 H86 L84 446 L96 432 C100 414 102 392 98 362 C92 352 88 342 92 330 C86 314 86 286 88 234 Z', far),
      leg('M316 226 H348 C350 286 352 314 358 330 C366 342 360 352 352 362 C348 392 350 414 352 428 L358 432 L362 450 L358 464 H314 L312 448 L324 432 C328 414 326 392 330 362 C322 352 318 342 322 330 C316 314 316 286 316 226 Z'),
      leg('M168 236 H200 C200 286 198 314 194 330 C188 342 194 352 200 362 C204 392 202 414 200 428 L206 432 L208 448 L204 460 H166 L164 446 L176 432 C180 414 182 392 178 362 C172 352 168 342 172 330 C166 314 168 286 168 236 Z'),
      p(body),
      `<path d="${manePath}" fill="${mane}" stroke="${stroke}" stroke-width="${ink === '#f4f7fb' ? 6 : 0}" stroke-linejoin="round"/>`,
      ink === '#f4f7fb'
        ? `<path d="${tailFill}" fill="${fill}" stroke="${stroke}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>`
        : p(tailFill),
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
    return [
      p('M214 168 H298 L286 392 H226 Z'),
      `<path d="M226 214 H286 V248 H226 Z" fill="${band}" stroke="${paint}" stroke-width="${line ? Math.max(sw - 4, 8) : 0}"/>`,
      `<path d="M222 292 H290 V326 H222 Z" fill="${band}" stroke="${paint}" stroke-width="${line ? Math.max(sw - 4, 8) : 0}"/>`,
      `<path d="M206 148 H306 V176 H206 Z" fill="${roof}" stroke="${roofStroke}" stroke-width="${line || pale ? sw : 0}" stroke-linejoin="round"/>`,
      `<path d="M222 108 H290 V148 H222 Z" fill="${lamp}" stroke="${paint}" stroke-width="${line ? sw : 6}" stroke-linejoin="round"/>`,
      `<path d="M214 108 L256 72 L298 108 Z" fill="${roof}" stroke="${roofStroke}" stroke-width="${line || pale ? sw : 0}" stroke-linejoin="round"/>`,
      `<circle cx="256" cy="64" r="8" fill="${paint}"/>`,
      `<path d="M196 392 H316 L340 430 H172 Z" fill="${rock}" stroke="${paint}" stroke-width="${line ? sw : 0}" stroke-linejoin="round"/>`,
    ].join('');
  }
  if (subject === 'duck') {
    const wing = line ? 'none' : '#2f5278';
    const beak = line ? paint : '#e0b15a';
    return [
      p('M78 236 C78 184 126 156 188 162 C236 166 274 186 286 214 L292 176 C300 132 332 112 360 132 C378 146 374 176 352 188 L318 200 C300 214 292 236 286 252 C270 286 220 304 164 300 C108 296 78 272 78 236 Z'),
      line
        ? strokePath('M86 220 C58 206 40 188 34 168', 12)
        : p('M86 222 C58 214 38 196 32 172 C56 186 76 206 94 226 Z'),
      `<path d="M350 146 L416 142 L420 160 L352 172 Z" fill="${line ? 'none' : beak}" stroke="${beak}" stroke-width="${line ? Math.max(sw, 10) : 4}" stroke-linejoin="round"/>`,
      `<path d="M132 220 C168 194 218 204 226 236 C194 254 144 248 132 220 Z" fill="${wing}" stroke="${paint}" stroke-width="${line ? sw : 0}" stroke-linejoin="round"/>`,
      line ? '<circle cx="330" cy="142" r="6" fill="#111111"/>' : eye(330, 142, 7),
      strokePath('M154 296 V326', 12),
      strokePath('M210 298 V326', 12),
      strokePath('M136 330 H172', 10),
      strokePath('M194 330 H230', 10),
    ].join('');
  }
  if (subject === 'apple') {
    const fruit = line ? 'none' : (ink === '#10243f' ? '#c62828' : fill);
    const fruitStroke = line || ink === '#f4f7fb' ? paint : (ink === '#10243f' ? '#8e1c1c' : stroke);
    const leaf = line ? 'none' : '#2e7d32';
    const stem = line ? paint : '#6d4c41';
    return [
      `<path d="M256 188 C236 156 196 148 164 176 C124 214 120 286 156 348 C184 396 228 420 256 420 C284 420 328 396 356 348 C392 286 388 214 348 176 C316 148 276 156 256 188 Z" fill="${fruit}" stroke="${fruitStroke}" stroke-width="${line || ink === '#f4f7fb' ? Math.max(sw, 10) : 0}" stroke-linejoin="round"/>`,
      `<path d="M256 188 C252 150 250 122 270 96" fill="none" stroke="${stem}" stroke-width="${Math.max(sw, 12)}" stroke-linecap="round"/>`,
      `<path d="M270 116 C306 94 350 112 334 144 C306 136 282 132 270 116 Z" fill="${leaf}" stroke="${line ? paint : '#1b5e20'}" stroke-width="${line ? Math.max(sw, 8) : 6}" stroke-linejoin="round"/>`,
    ].join('');
  }
  if (subject === 'house') {
    const glass = line ? 'none' : '#d7e4f0';
    const door = line ? 'none' : '#f4f7fb';
    return [
      p('M96 236 L256 92 L416 236 Z'),
      p('M128 236 H384 V408 H128 Z'),
      `<rect x="168" y="268" width="56" height="48" fill="${glass}" stroke="${paint}" stroke-width="${Math.max(sw, 8)}"/>`,
      `<rect x="288" y="268" width="56" height="48" fill="${glass}" stroke="${paint}" stroke-width="${Math.max(sw, 8)}"/>`,
      `<path d="M220 408 V312 H292 V408 Z" fill="${door}" stroke="${paint}" stroke-width="${Math.max(sw, 8)}" stroke-linejoin="round"/>`,
    ].join('');
  }
  if (subject === 'tree') {
    const canopy = line ? 'none' : (ink === '#10243f' ? '#2e7d32' : fill);
    const canopyStroke = line || ink === '#f4f7fb' ? paint : (ink === '#10243f' ? '#1b5e20' : stroke);
    const trunk = line ? 'none' : (ink === '#10243f' ? '#6d4c41' : fill);
    return [
      `<path d="M256 78 C206 78 168 112 162 154 C122 164 108 208 134 240 C118 274 150 312 196 312 H316 C362 312 394 274 378 240 C404 208 390 164 350 154 C344 112 306 78 256 78 Z" fill="${canopy}" stroke="${canopyStroke}" stroke-width="${line || ink === '#f4f7fb' ? Math.max(sw, 12) : 0}" stroke-linejoin="round"/>`,
      `<path d="M228 300 H284 V430 H228 Z" fill="${trunk}" stroke="${paint}" stroke-width="${line || ink === '#f4f7fb' ? Math.max(sw, 8) : 0}" stroke-linejoin="round"/>`,
    ].join('');
  }
  if (subject === 'flower') {
    const petal = line ? 'none' : (ink === '#10243f' ? '#d81b60' : fill);
    const petalStroke = line || ink === '#f4f7fb' ? paint : petal;
    const center = line ? 'none' : '#f9a825';
    const stem = line ? paint : '#2e7d32';
    const petals = [[256, 118], [318, 156], [294, 226], [218, 226], [194, 156]].map(([cx, cy]) =>
      `<circle cx="${cx}" cy="${cy}" r="42" fill="${petal}" stroke="${petalStroke}" stroke-width="${line || ink === '#f4f7fb' ? Math.max(sw, 8) : 0}"/>`,
    ).join('');
    return `${petals}<circle cx="256" cy="176" r="28" fill="${center}" stroke="${paint}" stroke-width="${line ? Math.max(sw, 8) : 0}"/>${strokePath('M256 204 V400', 14, stem)}${line ? strokePath('M256 300 C214 286 188 312 206 340', 12) : `<path d="M256 300 C214 286 188 312 206 340 C230 328 246 314 256 300 Z" fill="${stem}"/>`}`;
  }
  if (subject === 'book') {
    const page = line ? 'none' : '#f4f7fb';
    const pageStroke = paint;
    return [
      `<path d="M256 132 C196 108 132 116 84 148 V372 C132 340 196 332 256 356 Z" fill="${page}" stroke="${pageStroke}" stroke-width="${Math.max(sw, 10)}" stroke-linejoin="round"/>`,
      `<path d="M256 132 C316 108 380 116 428 148 V372 C380 340 316 332 256 356 Z" fill="${page}" stroke="${pageStroke}" stroke-width="${Math.max(sw, 10)}" stroke-linejoin="round"/>`,
      strokePath('M256 132 V356', 10),
      strokePath('M112 188 C156 172 200 172 232 188', 8),
      strokePath('M280 188 C312 172 356 172 400 188', 8),
    ].join('');
  }
  if (subject === 'balloon') {
    const skin = line ? 'none' : (ink === '#10243f' ? '#c62828' : fill);
    const skinStroke = line || ink === '#f4f7fb' ? paint : skin;
    return [
      `<path d="M256 78 C176 78 132 148 132 214 C132 286 186 340 256 356 C326 340 380 286 380 214 C380 148 336 78 256 78 Z" fill="${skin}" stroke="${skinStroke}" stroke-width="${line || ink === '#f4f7fb' ? Math.max(sw, 10) : 0}"/>`,
      p('M244 356 L256 378 L268 356 Z'),
      strokePath('M256 378 C248 404 268 424 252 448', 10),
    ].join('');
  }
  if (subject === 'cake') {
    const icing = line ? 'none' : (ink === '#10243f' ? '#2f5278' : fill);
    const flame = line ? paint : '#ef6c00';
    return [
      p('M96 268 H416 V400 H96 Z'),
      `<path d="M96 268 H416 V292 H96 Z" fill="${icing}" stroke="${paint}" stroke-width="${line ? Math.max(sw, 8) : 0}"/>`,
      p('M148 176 H364 V268 H148 Z'),
      `<path d="M246 176 V132 H266 V176 Z" fill="${line ? 'none' : '#f4f7fb'}" stroke="${paint}" stroke-width="${Math.max(sw, 8)}"/>`,
      `<path d="M256 132 C248 116 256 96 256 96 C256 96 264 116 256 132 Z" fill="${line ? 'none' : flame}" stroke="${flame}" stroke-width="${line ? Math.max(sw, 8) : 4}" stroke-linejoin="round"/>`,
    ].join('');
  }
  if (subject === 'guitar') {
    return [
      `<circle cx="256" cy="332" r="78" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`,
      `<circle cx="256" cy="236" r="52" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`,
      p('M236 78 H276 V112 H268 V196 H244 V112 H236 Z'),
      `<circle cx="256" cy="332" r="24" fill="${line ? 'none' : '#f4f7fb'}" stroke="${paint}" stroke-width="${Math.max(sw, 8)}"/>`,
      strokePath('M228 96 H284', 8),
    ].join('');
  }
  if (subject === 'phone') {
    const screen = line ? 'none' : '#d7e4f0';
    return [
      `<rect x="156" y="56" width="200" height="400" rx="28" fill="${fill}" stroke="${paint}" stroke-width="${Math.max(sw, 10)}"/>`,
      `<rect x="180" y="96" width="152" height="292" rx="8" fill="${screen}" stroke="${paint}" stroke-width="${line ? Math.max(sw - 4, 8) : 0}"/>`,
      `<circle cx="256" cy="416" r="12" fill="${line ? 'none' : '#f4f7fb'}" stroke="${paint}" stroke-width="${line ? Math.max(sw, 8) : 0}"/>`,
    ].join('');
  }
  if (subject === 'feather') {
    return [
      p('M292 56 C248 96 206 168 196 236 C186 300 198 352 228 384 L248 368 C268 392 304 360 328 312 C360 248 356 168 328 108 C316 82 304 64 292 56 Z'),
      strokePath('M248 120 L214 148', 8, line ? paint : '#f7f4ee'),
      strokePath('M236 168 L196 196', 8, line ? paint : '#f7f4ee'),
      strokePath('M228 220 L192 244', 8, line ? paint : '#f7f4ee'),
      strokePath('M268 108 L312 132', 8, line ? paint : '#f7f4ee'),
      strokePath('M276 156 L332 176', 8, line ? paint : '#f7f4ee'),
      strokePath('M278 208 L340 224', 8, line ? paint : '#f7f4ee'),
      strokePath('M292 64 C268 140 246 220 232 300 C224 344 214 384 204 420', 10, line ? paint : '#d7e4f0'),
      strokePath('M204 420 L188 456', 12),
    ].join('');
  }
  if (subject === 'mushroom') {
    const cap = line ? 'none' : (ink === '#10243f' ? '#c62828' : fill);
    const capStroke = line || ink === '#f4f7fb' ? paint : cap;
    const stem = line ? 'none' : '#f4f7fb';
    return [
      `<path d="M96 236 C96 140 168 84 256 84 C344 84 416 140 416 236 C360 220 152 220 96 236 Z" fill="${cap}" stroke="${capStroke}" stroke-width="${line || ink === '#f4f7fb' ? Math.max(sw, 10) : 0}" stroke-linejoin="round"/>`,
      line ? '' : '<circle cx="196" cy="156" r="16" fill="#f4f7fb"/><circle cx="268" cy="132" r="18" fill="#f4f7fb"/><circle cx="328" cy="164" r="14" fill="#f4f7fb"/>',
      `<path d="M196 228 H316 V360 C316 388 196 388 196 360 Z" fill="${stem}" stroke="${paint}" stroke-width="${Math.max(sw, 10)}" stroke-linejoin="round"/>`,
    ].join('');
  }
  if (subject === 'cactus') {
    const green = line ? 'none' : (ink === '#10243f' ? '#2e7d32' : fill);
    const greenStroke = line || ink === '#f4f7fb' ? paint : green;
    const pot = line ? 'none' : '#6d4c41';
    return [
      `<path d="M214 168 C214 112 298 112 298 168 V340 H214 Z" fill="${green}" stroke="${greenStroke}" stroke-width="${line || ink === '#f4f7fb' ? Math.max(sw, 10) : 0}" stroke-linejoin="round"/>`,
      `<path d="M214 220 H148 C120 220 120 276 148 276 H214 Z" fill="${green}" stroke="${greenStroke}" stroke-width="${line || ink === '#f4f7fb' ? Math.max(sw, 10) : 0}" stroke-linejoin="round"/>`,
      `<path d="M298 196 H364 C392 196 392 252 364 252 H298 Z" fill="${green}" stroke="${greenStroke}" stroke-width="${line || ink === '#f4f7fb' ? Math.max(sw, 10) : 0}" stroke-linejoin="round"/>`,
      `<path d="M188 340 H324 V388 H188 Z" fill="${pot}" stroke="${paint}" stroke-width="${line || ink === '#f4f7fb' ? Math.max(sw, 8) : 0}" stroke-linejoin="round"/>`,
    ].join('');
  }
  if (subject === 'snowflake') {
    const arms = [0, 60, 120, 180, 240, 300].map((deg) => {
      const a = (deg * Math.PI) / 180;
      const x = 256 + Math.cos(a) * 150;
      const y = 256 + Math.sin(a) * 150;
      const bx = 256 + Math.cos(a) * 96;
      const by = 256 + Math.sin(a) * 96;
      const left = a - 0.7;
      const right = a + 0.7;
      return [
        strokePath(`M256 256 L${x.toFixed(1)} ${y.toFixed(1)}`, 14),
        strokePath(`M${bx.toFixed(1)} ${by.toFixed(1)} L${(bx + Math.cos(left) * 36).toFixed(1)} ${(by + Math.sin(left) * 36).toFixed(1)}`, 10),
        strokePath(`M${bx.toFixed(1)} ${by.toFixed(1)} L${(bx + Math.cos(right) * 36).toFixed(1)} ${(by + Math.sin(right) * 36).toFixed(1)}`, 10),
      ].join('');
    }).join('');
    return arms;
  }
  if (subject === 'gift') {
    const ribbon = line ? paint : '#c62828';
    const lid = line ? 'none' : (ink === '#10243f' ? '#2f5278' : fill);
    return [
      p('M108 196 H404 V400 H108 Z'),
      `<path d="M92 156 H420 V208 H92 Z" fill="${lid}" stroke="${paint}" stroke-width="${line || ink === '#f4f7fb' ? Math.max(sw, 8) : 0}" stroke-linejoin="round"/>`,
      `<path d="M236 156 H276 V400 H236 Z" fill="${line ? 'none' : ribbon}" stroke="${ribbon}" stroke-width="${line ? Math.max(sw, 8) : 0}"/>`,
      `<path d="M256 156 C220 112 168 124 184 156 C200 176 236 168 256 156 Z" fill="${line ? 'none' : ribbon}" stroke="${ribbon}" stroke-width="${line ? Math.max(sw, 8) : 0}" stroke-linejoin="round"/>`,
      `<path d="M256 156 C292 112 344 124 328 156 C312 176 276 168 256 156 Z" fill="${line ? 'none' : ribbon}" stroke="${ribbon}" stroke-width="${line ? Math.max(sw, 8) : 0}" stroke-linejoin="round"/>`,
    ].join('');
  }
  if (subject === 'scissors') {
    return [
      `<circle cx="150" cy="156" r="54" fill="none" stroke="${paint}" stroke-width="${Math.max(sw, 18)}"/>`,
      `<circle cx="150" cy="356" r="54" fill="none" stroke="${paint}" stroke-width="${Math.max(sw, 18)}"/>`,
      p('M150 156 L214 176 L250 236 L430 118 L404 168 L262 252 L196 200 Z'),
      p('M150 356 L214 336 L250 276 L430 394 L404 344 L262 260 L196 312 Z'),
      `<circle cx="248" cy="256" r="16" fill="${line ? 'none' : '#f4f7fb'}" stroke="${paint}" stroke-width="${Math.max(sw, 8)}"/>`,
    ].join('');
  }
  if (subject === 'teapot') {
    return [
      p('M148 214 C148 156 364 156 364 214 V300 C364 372 148 372 148 300 Z'),
      p('M148 236 C78 220 62 292 118 318 L148 292 Z'),
      strokePath('M364 230 C438 230 438 330 364 330', 16),
      p('M196 168 H316 V196 H196 Z'),
      `<circle cx="256" cy="148" r="16" fill="${fill}" stroke="${paint}" stroke-width="${Math.max(sw, 8)}"/>`,
    ].join('');
  }
  if (subject === 'shoe') {
    const sole = line ? 'none' : (ink === '#10243f' ? '#2f5278' : fill);
    const opening = line ? 'none' : '#f4f7fb';
    const lace = line ? paint : '#f4f7fb';
    return [
      `<path d="M86 332 V236 C86 196 118 176 156 188 L176 132 C196 96 250 100 262 140 L274 196 C340 188 412 220 456 274 C478 300 470 332 436 332 Z" fill="${fill}" stroke="${paint}" stroke-width="${line || ink === '#f4f7fb' ? Math.max(sw, 10) : 0}" stroke-linejoin="round"/>`,
      `<path d="M168 140 C196 118 236 122 250 148 C230 176 186 174 168 140 Z" fill="${opening}" stroke="${paint}" stroke-width="${line ? Math.max(sw, 8) : 0}"/>`,
      `<path d="M70 328 H478 V358 C478 382 456 394 424 394 H98 C74 394 62 378 70 354 Z" fill="${sole}" stroke="${paint}" stroke-width="${line || ink === '#f4f7fb' ? Math.max(sw, 10) : 0}" stroke-linejoin="round"/>`,
      strokePath('M250 196 L318 214', 8, lace),
      strokePath('M246 222 L326 240', 8, lace),
      strokePath('M244 248 L332 266', 8, lace),
    ].join('');
  }
  if (subject === 'hat') {
    return [
      p('M168 236 C168 132 344 132 344 236 Z'),
      p('M78 236 H434 C434 276 78 276 78 236 Z'),
      `<path d="M168 214 H344 V236 H168 Z" fill="${line ? 'none' : (ink === '#10243f' ? '#2f5278' : fill)}" stroke="${paint}" stroke-width="${line ? Math.max(sw, 8) : 0}"/>`,
    ].join('');
  }
  if (subject === 'bell') {
    return [
      p('M256 78 C196 78 156 140 156 214 V292 H356 V214 C356 140 316 78 256 78 Z'),
      p('M132 292 H380 V328 H132 Z'),
      `<circle cx="256" cy="360" r="22" fill="${fill}" stroke="${paint}" stroke-width="${Math.max(sw, 8)}"/>`,
      strokePath('M256 78 V52', 12),
    ].join('');
  }
  if (subject === 'bottle') {
    return [
      p('M214 78 H298 V132 H214 Z'),
      p('M226 132 H286 V188 C340 214 356 268 356 330 C356 400 156 400 156 330 C156 268 172 214 226 188 Z'),
    ].join('');
  }
  if (subject === 'candle') {
    const flame = line ? paint : '#ef6c00';
    return [
      p('M196 188 H316 V400 H196 Z'),
      strokePath('M256 188 V156', 10),
      `<path d="M256 156 C236 132 244 96 256 78 C268 96 276 132 256 156 Z" fill="${line ? 'none' : flame}" stroke="${flame}" stroke-width="${line ? Math.max(sw, 8) : 4}" stroke-linejoin="round"/>`,
    ].join('');
  }
  if (subject === 'bag') {
    return [
      p('M108 196 H404 V400 H108 Z'),
      strokePath('M176 196 C176 112 336 112 336 196', 16),
    ].join('');
  }
  if (subject === 'glasses') {
    return [
      `<circle cx="168" cy="256" r="72" fill="none" stroke="${paint}" stroke-width="${Math.max(sw, 16)}"/>`,
      `<circle cx="344" cy="256" r="72" fill="none" stroke="${paint}" stroke-width="${Math.max(sw, 16)}"/>`,
      strokePath('M240 256 H272', 14),
      strokePath('M96 240 L64 214', 12),
      strokePath('M416 240 L448 214', 12),
    ].join('');
  }
  if (subject === 'watch') {
    return [
      `<rect x="214" y="56" width="84" height="92" rx="16" fill="${fill}" stroke="${paint}" stroke-width="${Math.max(sw, 8)}"/>`,
      `<rect x="214" y="364" width="84" height="92" rx="16" fill="${fill}" stroke="${paint}" stroke-width="${Math.max(sw, 8)}"/>`,
      `<circle cx="256" cy="256" r="108" fill="${line ? 'none' : '#f4f7fb'}" stroke="${paint}" stroke-width="${Math.max(sw, 14)}"/>`,
      strokePath('M256 256 V196', 12),
      strokePath('M256 256 H304', 12),
    ].join('');
  }
  if (subject === 'ring') {
    const stone = line ? 'none' : (ink === '#10243f' ? '#7eb6d9' : fill);
    return [
      `<circle cx="256" cy="292" r="108" fill="none" stroke="${paint}" stroke-width="${Math.max(sw, 22)}"/>`,
      `<path d="M256 92 L304 156 L256 196 L208 156 Z" fill="${stone}" stroke="${paint}" stroke-width="${Math.max(sw, 8)}" stroke-linejoin="round"/>`,
    ].join('');
  }
  if (subject === 'envelope') {
    return [
      p('M78 148 H434 V372 H78 Z'),
      strokePath('M78 148 L256 268 L434 148', 12, line ? paint : '#d7e4f0'),
    ].join('');
  }
  if (subject === 'hammer') {
    const clawWidth = line ? 18 : 28;
    return [
      p('M220 164 H400 V284 H220 Z'),
      p('M400 152 H444 V296 H400 Z'),
      p('M292 284 H340 V472 H292 Z'),
      strokePath('M214 176 C148 148 102 176 98 222', clawWidth),
      strokePath('M214 240 C142 248 100 282 108 326', clawWidth),
    ].join('');
  }
  if (subject === 'spoon') {
    return [
      `<ellipse cx="256" cy="156" rx="70" ry="88" fill="${fill}" stroke="${paint}" stroke-width="${Math.max(sw, 10)}"/>`,
      p('M232 236 H280 V430 H232 Z'),
    ].join('');
  }
  if (subject === 'fork') {
    return [
      p('M176 78 H206 V196 H176 Z'),
      p('M226 78 H256 V196 H226 Z'),
      p('M276 78 H306 V196 H276 Z'),
      p('M326 78 H356 V196 H326 Z'),
      p('M176 180 H356 V230 H286 V430 H226 V230 H176 Z'),
    ].join('');
  }
  if (subject === 'flag') {
    return [
      strokePath('M132 78 V430', 16),
      p('M148 92 H400 L352 176 L400 260 H148 Z'),
    ].join('');
  }
  if (subject === 'diamond') {
    return [
      p('M256 78 L400 196 L256 434 L112 196 Z'),
      strokePath('M112 196 H400', 10, line ? paint : '#d7e4f0'),
      strokePath('M176 196 L256 78 L336 196', 10, line ? paint : '#d7e4f0'),
    ].join('');
  }
  if (subject === 'trophy') {
    return [
      p('M156 92 H356 V196 C356 268 304 308 256 308 C208 308 156 268 156 196 Z'),
      strokePath('M156 128 C96 128 96 214 156 214', 14),
      strokePath('M356 128 C416 128 416 214 356 214', 14),
      p('M232 308 H280 V360 H232 Z'),
      p('M176 360 H336 V400 H176 Z'),
    ].join('');
  }
  if (subject === 'castle') {
    const stone = line ? 'none' : (ink === '#10243f' ? '#2f5278' : fill);
    return [
      p('M64 196 H92 V156 H120 V196 H148 V156 H176 V400 H64 Z'),
      p('M336 196 H364 V156 H392 V196 H420 V156 H448 V400 H336 Z'),
      `<path d="M176 248 H336 V400 H176 Z" fill="${stone}" stroke="${paint}" stroke-width="${line || ink === '#f4f7fb' ? Math.max(sw, 8) : 0}"/>`,
      p('M196 248 V196 H224 V156 H252 V196 H280 V156 H308 V248 Z'),
      `<path d="M214 400 V318 C214 286 298 286 298 318 V400 Z" fill="${line ? 'none' : '#f4f7fb'}" stroke="${paint}" stroke-width="${Math.max(sw, 8)}"/>`,
      `<rect x="96" y="248" width="28" height="36" fill="${line ? 'none' : '#f4f7fb'}" stroke="${paint}" stroke-width="${Math.max(sw, 6)}"/>`,
      `<rect x="388" y="248" width="28" height="36" fill="${line ? 'none' : '#f4f7fb'}" stroke="${paint}" stroke-width="${Math.max(sw, 6)}"/>`,
    ].join('');
  }
  if (subject === 'bridge') {
    return [
      p('M48 300 H464 V348 H48 Z'),
      strokePath('M78 300 C78 168 434 168 434 300', 16),
      strokePath('M148 300 V236', 12),
      strokePath('M256 300 V196', 12),
      strokePath('M364 300 V236', 12),
    ].join('');
  }
  if (subject === 'train') {
    return [
      p('M78 168 H300 V332 H78 Z'),
      p('M300 214 H434 V332 H300 Z'),
      `<rect x="108" y="196" width="64" height="52" fill="${line ? 'none' : '#d7e4f0'}" stroke="${paint}" stroke-width="${Math.max(sw, 8)}"/>`,
      `<rect x="196" y="196" width="64" height="52" fill="${line ? 'none' : '#d7e4f0'}" stroke="${paint}" stroke-width="${Math.max(sw, 8)}"/>`,
      `<circle cx="148" cy="360" r="32" fill="${line ? 'none' : '#f4f7fb'}" stroke="${paint}" stroke-width="${Math.max(sw, 12)}"/>`,
      `<circle cx="256" cy="360" r="32" fill="${line ? 'none' : '#f4f7fb'}" stroke="${paint}" stroke-width="${Math.max(sw, 12)}"/>`,
      `<circle cx="372" cy="360" r="32" fill="${line ? 'none' : '#f4f7fb'}" stroke="${paint}" stroke-width="${Math.max(sw, 12)}"/>`,
    ].join('');
  }
  if (subject === 'bus') {
    return [
      p('M64 156 H448 V332 H64 Z'),
      `<rect x="96" y="184" width="72" height="56" fill="${line ? 'none' : '#d7e4f0'}" stroke="${paint}" stroke-width="${Math.max(sw, 8)}"/>`,
      `<rect x="188" y="184" width="72" height="56" fill="${line ? 'none' : '#d7e4f0'}" stroke="${paint}" stroke-width="${Math.max(sw, 8)}"/>`,
      `<rect x="280" y="184" width="72" height="56" fill="${line ? 'none' : '#d7e4f0'}" stroke="${paint}" stroke-width="${Math.max(sw, 8)}"/>`,
      `<circle cx="156" cy="360" r="34" fill="${line ? 'none' : '#f4f7fb'}" stroke="${paint}" stroke-width="${Math.max(sw, 12)}"/>`,
      `<circle cx="356" cy="360" r="34" fill="${line ? 'none' : '#f4f7fb'}" stroke="${paint}" stroke-width="${Math.max(sw, 12)}"/>`,
    ].join('');
  }
  if (subject === 'truck') {
    return [
      p('M56 196 H268 V332 H56 Z'),
      p('M268 236 H360 L434 292 V332 H268 Z'),
      `<rect x="292" y="252" width="52" height="40" fill="${line ? 'none' : '#d7e4f0'}" stroke="${paint}" stroke-width="${Math.max(sw, 8)}"/>`,
      `<circle cx="140" cy="360" r="34" fill="${line ? 'none' : '#f4f7fb'}" stroke="${paint}" stroke-width="${Math.max(sw, 12)}"/>`,
      `<circle cx="360" cy="360" r="34" fill="${line ? 'none' : '#f4f7fb'}" stroke="${paint}" stroke-width="${Math.max(sw, 12)}"/>`,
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
