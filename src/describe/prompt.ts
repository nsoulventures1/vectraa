import { DESCRIBE_LIMITS, DESCRIBE_MESSAGES } from './messages';
import { isDescribeStyle, type DescribeStyle } from './styles';

const STYLE_DIRECTION: Record<DescribeStyle, string> = {
  logo: 'Draw one simple flat graphic of exactly this subject. Bold geometric shapes, solid color fills, crisp edges. Do not place the subject inside a circle, badge, seal, or emblem unless the description asks for one.',
  icon: 'Draw one simple flat icon of exactly this subject. A few solid shapes, crisp edges. Draw only the parts that belong to this subject. No decorative circles, suns, mountains, or side ornaments.',
  stamp: 'Draw one round rubber stamp of exactly this subject. A clean solid circular border and one simple symbol in the center. Solid ink, no distressed texture, no gray wash, no broken ring.',
  'line-art': 'Draw one simple line drawing of exactly this subject. Bold even black strokes on white, closed outlines, no hatching, no shading, no tiny texture.',
};

const VECTOR_DIRECTION =
  'Draw only the requested subject. Do not add scenery, mountains, hills, landscapes, ground, a floor, a table, a platform, a horizon, a shadow, badges, frames, circles, arcs, suns, leaves, extra objects, or a second subject unless the description asks for them. A valley is a low valley between hills, not a mountain peak. A cup is a drinking cup with a handle, not a paper takeaway cup unless the description asks for one. The subject is centered and large, filling most of the square with only a small margin. Flat vector style, high contrast, solid color fills. Plain white background. No gradients, no shading, no highlights, no gray wash, no texture, no photorealism, no mockup, no shadow. If the subject itself is white or pale, give it a clear dark outline so it stays visible. If the subject is a landscape or skyline, keep it simple: a few large solid shapes, no tiny trees, rocks, windows, or texture. If the subject is a vehicle, animal, or object, draw it as one connected shape with every part attached.';

const ISOLATED_SUBJECT =
  'The description names only the subject. Draw that subject alone, whole and connected, centered on a plain white background. The object is solid, not a window onto a landscape. Do not paint scenery onto or inside it. Do not add ground, a floor, a table, a platform, a saucer, a stand, a shadow, a grey band, mountains, hills, a sun, clouds, trees, scenery, a circle, a badge, a frame, or a second object. Nothing sits under, beside, or behind the subject.';

const STAMP_ISOLATED =
  'The description names only the subject. Draw that subject alone inside the stamp ring on a plain white stamp face. Do not add ground, mountains, a sun, scenery, or a second object.';

const SETTING_WORDS = /\b(?:mountains?|hills?|valley|beach|sunset|skyline|landscape|scenery|forest|woods|river|ocean|sea|lake|field|meadow|cliff|horizon|ground|floor|table|badge|circle|frame|border|background|sun|moon|clouds?|trees?)\b/i;

const NO_TEXT = 'No text unless the description asks for a letter, initials, a monogram, or other lettering.';
const DRAW_LETTERING = 'Draw the requested letters clearly, large, and correctly spelled. The letters are the subject.';

const MINOR = String.raw`child(?:ren)?|kid|kids|minor|minors|underage|preteen|toddler|infant|baby|loli|lolita|shota|pedo|paedo|paedophile|pedophile`;
const SEXUAL = String.raw`nude|naked|sex|sexual|porn|erotic|nsfw|undress|xxx`;

const BLOCKED: RegExp[] = [
  new RegExp(String.raw`\b(?:${MINOR})\b[\s\S]{0,40}\b(?:${SEXUAL})\b`, 'i'),
  new RegExp(String.raw`\b(?:${SEXUAL})\b[\s\S]{0,40}\b(?:${MINOR})\b`, 'i'),
  /\b(?:csam|child\s*porn(?:ography)?|jailbait)\b/i,
  /\b(?:rape|raping)\b/i,
];

export type DescribePromptResult =
  | { ok: true; prompt: string; style: DescribeStyle }
  | { ok: false; code: 'invalid' | 'blocked'; error: string };

export function normalizeDescribePrompt(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

export function isObviouslyAbusive(prompt: string): boolean {
  return BLOCKED.some((pattern) => pattern.test(prompt));
}

export function validateDescribeFields(prompt: unknown, style: unknown): DescribePromptResult {
  if (typeof prompt !== 'string' || !isDescribeStyle(style)) {
    return { ok: false, code: 'invalid', error: typeof prompt !== 'string' ? DESCRIBE_MESSAGES.badJson : DESCRIBE_MESSAGES.badStyle };
  }
  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(prompt)) {
    return { ok: false, code: 'invalid', error: DESCRIBE_MESSAGES.badJson };
  }
  const normalized = normalizeDescribePrompt(prompt);
  if (normalized.length < DESCRIBE_LIMITS.minPromptLength) {
    return { ok: false, code: 'invalid', error: DESCRIBE_MESSAGES.tooShort };
  }
  if (normalized.length > DESCRIBE_LIMITS.maxPromptLength) {
    return { ok: false, code: 'invalid', error: DESCRIBE_MESSAGES.tooLong };
  }
  if (isObviouslyAbusive(normalized)) {
    return { ok: false, code: 'blocked', error: DESCRIBE_MESSAGES.blocked };
  }
  return { ok: true, prompt: normalized, style };
}

export function parseDescribeBody(raw: string): DescribePromptResult {
  if (raw.length > 2_000) return { ok: false, code: 'invalid', error: DESCRIBE_MESSAGES.tooLong };
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return { ok: false, code: 'invalid', error: DESCRIBE_MESSAGES.badJson };
  }
  if (!value || typeof value !== 'object') return { ok: false, code: 'invalid', error: DESCRIBE_MESSAGES.badJson };
  const record = value as { prompt?: unknown; style?: unknown };
  return validateDescribeFields(record.prompt, record.style);
}

/** Modal rejects prompts longer than this. The visitor limit is 200, so the wrapper stays under it. */
export const MODAL_PROMPT_LIMIT = 500;

/**
 * Wrap the visitor's subject for the self-hosted FLUX.1-schnell server.
 * The subject text is kept intact. Style wording asks for one isolated drawing.
 */
export function buildModalImagePrompt(description: string, style: DescribeStyle): string {
  const subject = normalizeDescribePrompt(description);
  if (style === 'line-art') {
    return `${subject}, black outlines on white background, clean line art, nothing else`;
  }
  return `a single ${subject}, centered, flat vector, simple shapes, plain white background, no shadow, nothing else`;
}

/** Wrap the visitor's words so the drawing is flat enough for the on-device tracer. */
export function asksForLettering(description: string): boolean {
  return /\b(letter|letters|lettering|monogram|initials|text|word|typography)\b/i.test(description)
    || /\b[a-z]\s+inside\b/i.test(description);
}

export function asksForSetting(description: string): boolean {
  return SETTING_WORDS.test(description);
}

const LONE_VECTOR =
  'Flat vector style, high contrast, solid color fills. Plain white background. No gradients, no shading, no highlights, no gray wash, no texture, no photorealism, no mockup, no shadow. The subject is centered and large, filling most of the square with only a small margin. If the subject itself is white or pale, give it a clear dark outline so it stays visible. Draw one connected object with every part attached. Do not add scenery, mountains, a sun, a circle, a badge, a frame, ground, or a second object.';

export function buildImagePrompt(description: string, style: DescribeStyle): string {
  const lettering = asksForLettering(description) ? DRAW_LETTERING : NO_TEXT;
  if (!asksForSetting(description)) {
    const isolated = style === 'stamp' ? STAMP_ISOLATED : ISOLATED_SUBJECT;
    return [description, STYLE_DIRECTION[style], LONE_VECTOR, isolated, lettering].filter(Boolean).join('\n');
  }
  return [description, STYLE_DIRECTION[style], VECTOR_DIRECTION, lettering].filter(Boolean).join('\n');
}
