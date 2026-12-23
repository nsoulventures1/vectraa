import { describe, expect, it } from 'vitest';
import { currentPassportPage, PASSPORT_PAGES } from './passport';

describe('passport pages', () => {
  it('gives each passport page its own copy and default size', () => {
    expect(PASSPORT_PAGES.map((page) => page.path)).toEqual(['/passport-photo-maker', '/india-passport-photo', '/us-passport-photo']);
    expect(new Set(PASSPORT_PAGES.map((page) => page.title)).size).toBe(3);
    expect(currentPassportPage('/us-passport-photo/')?.defaultSpec).toBe('us');
    for (const page of PASSPORT_PAGES) {
      expect(page.description.length).toBeGreaterThan(80);
      expect(page.description.length).toBeLessThanOrEqual(160);
      expect(page.faqs.length).toBeGreaterThanOrEqual(3);
    }
  });
});
