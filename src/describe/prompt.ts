import { DESCRIBE_LIMITS, DESCRIBE_MESSAGES } from './messages';
import { isDescribeStyle, type DescribeStyle } from './styles';

const STYLE_DIRECTION: Record<DescribeStyle, string> = {
  logo: 'Style: a single flat logo mark. Simple geometric shapes, solid fills, centered on the canvas.',
  icon: 'Style: a single flat icon. Very simple shapes, solid fills, centered, no fine detail.',
  stamp: 'Style: a round rubber-stamp seal. Circular border, flat ink, centered, a simple symbol inside the circle.',
  'line-art': 'Style: clean black line art on white. Uniform strokes, no fill shading, no colour.',
};

const VECTOR_DIRECTION =
  'Flat vector artwork, high contrast, few solid colours, plain white background, no gradients, no photorealism, no texture, no mockup, no shadow, no text unless the description explicitly asks for lettering. One centered subject with a generous white margin.';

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
export function buildImagePrompt(description: string, style: DescribeStyle): string {
  return [description, STYLE_DIRECTION[style], VECTOR_DIRECTION].join('\n');
}
