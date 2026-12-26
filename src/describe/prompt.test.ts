import { describe, expect, it } from 'vitest';
import { DESCRIBE_MESSAGES } from './messages';
import { asksForSetting, buildImagePrompt, buildModalImagePrompt, isObviouslyAbusive, MODAL_PROMPT_LIMIT, parseDescribeBody, validateDescribeFields } from './prompt';

describe('describe prompt validation', () => {
  it('accepts a short description and a known style', () => {
    const result = validateDescribeFields('  minimal   coffee cup logo  ', 'logo');
    expect(result).toEqual({ ok: true, prompt: 'minimal coffee cup logo', style: 'logo' });
  });

  it('accepts each style chip', () => {
    for (const style of ['logo', 'icon', 'stamp', 'line-art'] as const) {
      expect(validateDescribeFields('round star mark', style).ok).toBe(true);
    }
  });

  it('rejects empty, short, long, and unknown styles', () => {
    expect(validateDescribeFields('ok', 'logo')).toMatchObject({ ok: false, error: DESCRIBE_MESSAGES.tooShort });
    expect(validateDescribeFields('', 'logo')).toMatchObject({ ok: false, error: DESCRIBE_MESSAGES.tooShort });
    expect(validateDescribeFields('a'.repeat(201), 'logo')).toMatchObject({ ok: false, error: DESCRIBE_MESSAGES.tooLong });
    expect(validateDescribeFields('minimal coffee cup logo', 'photo')).toMatchObject({ ok: false, error: DESCRIBE_MESSAGES.badStyle });
    expect(validateDescribeFields(12, 'logo')).toMatchObject({ ok: false, error: DESCRIBE_MESSAGES.badJson });
  });

  it('rejects control characters and broken JSON', () => {
    expect(validateDescribeFields('logo\u0000mark', 'logo')).toMatchObject({ ok: false, code: 'invalid' });
    expect(parseDescribeBody('not json')).toMatchObject({ ok: false, error: DESCRIBE_MESSAGES.badJson });
    expect(parseDescribeBody('{"prompt":"cup","style":"logo"}')).toMatchObject({ ok: true, prompt: 'cup', style: 'logo' });
  });

  it('blocks sexual content involving minors and leaves ordinary logos alone', () => {
    expect(isObviouslyAbusive('kids bookstore logo')).toBe(false);
    expect(isObviouslyAbusive('minimal coffee cup logo')).toBe(false);
    expect(isObviouslyAbusive('grape leaf mark')).toBe(false);
    expect(validateDescribeFields('nude child', 'logo')).toMatchObject({ ok: false, code: 'blocked', error: DESCRIBE_MESSAGES.blocked });
    expect(validateDescribeFields('child porn logo', 'icon')).toMatchObject({ ok: false, code: 'blocked' });
    expect(validateDescribeFields('a rape scene stamp', 'stamp')).toMatchObject({ ok: false, code: 'blocked' });
  });

  it('wraps the description so the drawing is flat and high contrast', () => {
    const prompt = buildImagePrompt('minimal coffee cup logo', 'logo');
    expect(prompt).toContain('minimal coffee cup logo');
    expect(prompt.toLowerCase()).toContain('plain white background');
    expect(prompt.toLowerCase()).toContain('no text unless the description asks for a letter');
    expect(buildImagePrompt('n inside a circle', 'logo').toLowerCase()).toContain('draw the requested letters clearly');
    expect(prompt.toLowerCase()).toContain('filling most of the square');
    expect(prompt.toLowerCase()).toContain('one connected object');
    expect(buildImagePrompt('a green valley with a river', 'logo').toLowerCase()).toContain('landscape or skyline');
    expect(prompt.toLowerCase()).toContain('draw one connected object');
    expect(buildImagePrompt('a green valley with a river', 'logo').toLowerCase()).toContain('not a mountain peak');
    expect(prompt.toLowerCase()).toContain('do not place the subject inside a circle');
    expect(buildImagePrompt('a simple cup', 'icon').toLowerCase()).toContain('draw only the parts that belong to this subject');
    expect(buildImagePrompt('a hat', 'icon').toLowerCase()).not.toContain('bicycle');
    expect(buildImagePrompt('a hat', 'icon').toLowerCase()).not.toContain('cup');
    expect(prompt.length).toBeLessThan(2048);

    const stamp = buildImagePrompt('round company stamp with a star', 'stamp');
    expect(stamp.toLowerCase()).toContain('round');
    expect(stamp.toLowerCase()).toContain('circular border');
    expect(stamp.toLowerCase()).toContain('draw that subject alone inside the stamp ring');
  });

  it('keeps a lone subject isolated and still allows scenery the description asks for', () => {
    const dog = buildImagePrompt('dog', 'logo').toLowerCase();
    expect(dog).toContain('draw that subject alone');
    expect(dog).toContain('do not add ground');
    expect(dog).toContain('nothing sits under, beside, or behind the subject');
    expect(buildImagePrompt('a ceramic teapot', 'logo').toLowerCase()).toContain('draw that subject alone');
    expect(buildImagePrompt('a ceramic teapot', 'logo').toLowerCase()).toContain('plain white background');
    expect(buildImagePrompt('a ceramic teapot', 'logo').toLowerCase()).toContain('do not paint scenery onto or inside it');
    expect(buildImagePrompt('a ceramic teapot', 'logo').toLowerCase()).toContain('saucer');
    expect(buildImagePrompt('a ceramic teapot', 'logo').length).toBeLessThan(2048);
    expect(asksForSetting('dog')).toBe(false);
    expect(asksForSetting('a rocket')).toBe(false);
    expect(asksForSetting('butterfly')).toBe(false);
    expect(asksForSetting('a lighthouse')).toBe(false);
    expect(buildImagePrompt('a rocket', 'logo').toLowerCase()).toContain('draw that subject alone');
    expect(buildImagePrompt('butterfly', 'logo').toLowerCase()).toContain('mountains');
    expect(buildImagePrompt('a lighthouse', 'icon').toLowerCase()).toContain('whole and connected');
    expect(buildImagePrompt('a rocket', 'icon').toLowerCase()).toContain('no decorative circles');
    expect(buildImagePrompt('a pair of scissors', 'icon').toLowerCase()).toContain('draw that subject alone');
    expect(buildImagePrompt('a pair of scissors', 'icon').toLowerCase()).toContain('no decorative circles');
    expect(buildImagePrompt('a ceramic teapot', 'stamp').toLowerCase()).toContain('draw that subject alone inside the stamp ring');
    expect(buildImagePrompt('a ceramic teapot', 'line-art').toLowerCase()).toContain('draw that subject alone');
    expect(buildImagePrompt('a rocket', 'logo').indexOf('a rocket')).toBeLessThan(buildImagePrompt('a rocket', 'logo').toLowerCase().indexOf('draw that subject alone'));

    const valley = buildImagePrompt('a green valley with a river', 'logo').toLowerCase();
    expect(asksForSetting('a green valley with a river')).toBe(true);
    expect(valley).not.toContain('draw that subject alone');
    expect(valley).toContain('a green valley with a river');
    expect(buildImagePrompt('a lighthouse on a cliff', 'icon').toLowerCase()).not.toContain('draw that subject alone');
    expect(buildImagePrompt('bird', 'stamp').toLowerCase()).toContain('circular border');
    expect(buildImagePrompt('bird', 'stamp').toLowerCase()).toContain('draw that subject alone inside the stamp ring');
    expect(buildImagePrompt('bird', 'stamp').length).toBeLessThan(2048);
    expect(buildImagePrompt('a pair of scissors', 'icon').length).toBeLessThan(2048);
    expect(dog.length).toBeLessThan(2048);
  });

  it('wraps a Modal prompt by style and keeps the subject intact', () => {
    const logo = buildModalImagePrompt('one red car, side view', 'logo');
    expect(logo).toContain('one red car, side view');
    expect(logo).toBe('a single one red car, side view, centered, flat vector, simple shapes, plain white background, no shadow, nothing else');
    expect(buildModalImagePrompt('round star mark', 'icon')).toContain('round star mark');
    expect(buildModalImagePrompt('round star mark', 'icon')).toContain('flat vector');
    expect(buildModalImagePrompt('company mark', 'stamp')).toContain('company mark');
    expect(buildModalImagePrompt('company mark', 'stamp')).toContain('nothing else');

    const line = buildModalImagePrompt('a ceramic teapot', 'line-art');
    expect(line).toContain('a ceramic teapot');
    expect(line).toBe('a ceramic teapot, black outlines on white background, clean line art, nothing else');

    const letter = buildModalImagePrompt('a single bold lowercase letter "n" centered inside a thin circle outline', 'logo');
    expect(letter).toContain('a single bold lowercase letter "n" centered inside a thin circle outline');
    expect(letter.length).toBeLessThanOrEqual(MODAL_PROMPT_LIMIT);
    expect(buildModalImagePrompt('a'.repeat(200), 'logo').length).toBeLessThanOrEqual(MODAL_PROMPT_LIMIT);
  });
});
