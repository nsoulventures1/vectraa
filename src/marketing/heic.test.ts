import { describe, expect, it } from 'vitest';
import { currentHeicPage, HEIC_PAGES } from './heic';

describe('HEIC pages', () => {
  it('gives JPG and PNG pages their own copy', () => {
    expect(HEIC_PAGES.map((page) => page.path)).toEqual(['/heic-to-jpg', '/heic-to-png']);
    expect(new Set(HEIC_PAGES.map((page) => page.title)).size).toBe(2);
    expect(currentHeicPage('/heic-to-png/')?.format).toBe('image/png');
    for (const page of HEIC_PAGES) {
      expect(page.description.length).toBeGreaterThan(80);
      expect(page.description.length).toBeLessThanOrEqual(160);
      expect(page.faqs.length).toBeGreaterThanOrEqual(3);
    }
  });
});
