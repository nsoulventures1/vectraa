import { describe, expect, it } from 'vitest';
import { currentResizerPage, RESIZER_PAGES } from './resizer';

describe('resizer pages', () => {
  it('gives each KB page its own title, heading and canonical path', () => {
    expect(RESIZER_PAGES.map((page) => page.path)).toEqual([
      '/image-resizer-kb',
      '/resize-image-to-20kb',
      '/resize-image-to-50kb',
      '/resize-image-to-100kb',
      '/resize-signature-20kb',
    ]);
    expect(new Set(RESIZER_PAGES.map((page) => page.title)).size).toBe(RESIZER_PAGES.length);
    expect(new Set(RESIZER_PAGES.map((page) => page.heading)).size).toBe(RESIZER_PAGES.length);
    expect(new Set(RESIZER_PAGES.map((page) => page.description)).size).toBe(RESIZER_PAGES.length);
    expect(currentResizerPage('/resize-signature-20kb/')?.defaultMaxKb).toBe(20);
    expect(currentResizerPage('/resize-signature-20kb')?.defaultMinKb).toBe(10);
  });

  it('does not repeat the same lead on the variant pages', () => {
    const leads = RESIZER_PAGES.map((page) => page.lead);
    expect(new Set(leads).size).toBe(leads.length);
    for (const page of RESIZER_PAGES) {
      expect(page.faqs.length).toBeGreaterThanOrEqual(3);
      expect(page.sections.length).toBeGreaterThanOrEqual(1);
    }
  });
});
