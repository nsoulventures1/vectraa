import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { HOME_FAQS } from '../marketing/faq';
import { INFO_PAGES } from '../marketing/info';
import { renderHomeBody } from '../marketing/staticDocument';
import { DESCRIBE_PRIVACY_NOTE, HOME_PRIVACY_LEAD, UPLOADED_IMAGES_STAY } from './copy';
import { DESCRIBE_LIMITS } from './messages';

describe('describe privacy copy', () => {
  it('says uploaded images stay on the device and a description is sent but not stored', () => {
    const privacy = INFO_PAGES.find((page) => page.path === '/privacy');
    const text = [privacy?.heading, privacy?.lead, ...(privacy?.sections.flatMap((section) => [section.heading, ...section.paragraphs]) ?? [])].join(' ').toLowerCase();
    expect(text).toContain('never leave the browser');
    expect(text).toContain('never sent');
    expect(text).toContain('not stored');
    expect(text).toContain('description');

    const home = renderHomeBody();
    expect(home).toContain(HOME_PRIVACY_LEAD);
    expect(home).toContain(UPLOADED_IMAGES_STAY);
    expect(home).toContain('Your image is never uploaded.');

    const imageFaq = HOME_FAQS.find((item) => item.question === 'Does my image leave my browser?');
    expect(imageFaq?.answer).toContain('never sent');
    expect(imageFaq?.answer.toLowerCase()).toContain('not stored');
    expect(HOME_FAQS.some((item) => item.question === 'What does Describe what you want send?')).toBe(true);
    expect(DESCRIBE_PRIVACY_NOTE).toContain('Tracing still happens on this device');
  });

  it('keeps the per-minute cap aligned with the Worker binding', () => {
    const config = readFileSync(new URL('../../wrangler.jsonc', import.meta.url), 'utf8');
    expect(config).toContain('"binding": "AI"');
    expect(config).toContain('"name": "DESCRIBE_MINUTE"');
    expect(config).toContain('"limit": 3');
    expect(config).toContain('"period": 60');
    expect(DESCRIBE_LIMITS.perMinute).toBe(3);
    expect(DESCRIBE_LIMITS.perDay).toBe(15);
    expect(config).toContain('MODAL_DESCRIBE_URL');
    expect(config).not.toContain('MODAL_DESCRIBE_TOKEN');
  });
});