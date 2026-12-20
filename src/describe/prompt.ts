import { DESCRIBE_LIMITS, DESCRIBE_MESSAGES } from './messages';
import { isDescribeStyle, type DescribeStyle } from './styles';

const STYLE_DIRECTION: Record<DescribeStyle, string> = {
  logo: 'Draw one simple flat logo of this subject. Bold geometric shapes, solid color fills, crisp edges.',
  icon: 'Draw one simple flat icon of this subject. A few solid shapes, no tiny details, crisp edges.',
  stamp: 'Draw one round rubber stamp of this subject. A clean circular border and one simple symbol in the center. Solid ink, no distressed texture, no gray wash.',
  'line-art': 'Draw one simple line drawing of this subject. Bold even black strokes on white, no hatching, no shading, no tiny texture.',
};

const VECTOR_DIRECTION =
  'The subject is centered and large, filling most of the square with only a small margin. Flat vector style, high contrast, solid color fills. Plain white background. No gradients, no shading, no highlights, no gray wash, no texture, no photorealism, no mockup, no shadow. Do not use white, cream, or pale gray for the subject. If the subject is a landscape, skyline, or vehicle, keep it simple: a few large solid shapes, no tiny trees, rocks, windows, or texture.';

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

/** Wrap the visitor's words so the drawing is flat enough for the on-device tracer. */
export function asksForLettering(description: string): boolean {
  return /\b(letter|letters|lettering|monogram|initials|text|word|typography)\b/i.test(description)
    || /\b[a-z]\s+inside\b/i.test(description);
}

export function buildImagePrompt(description: string, style: DescribeStyle): string {
  const lettering = asksForLettering(description) ? DRAW_LETTERING : NO_TEXT;
  return [description, STYLE_DIRECTION[style], VECTOR_DIRECTION, lettering].join('\n');
}
