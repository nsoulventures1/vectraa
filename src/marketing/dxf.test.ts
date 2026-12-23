import { describe, expect, it } from 'vitest';
import { currentDxfPage, DXF_PAGES } from './dxf';

describe('DXF pages', () => {
  it('gives SVG to DXF and PNG to DXF their own copy', () => {
    expect(DXF_PAGES.map((page) => page.path)).toEqual(['/svg-to-dxf', '/png-to-dxf']);
    expect(new Set(DXF_PAGES.map((page) => page.title)).size).toBe(2);
    expect(new Set(DXF_PAGES.map((page) => page.heading)).size).toBe(2);
    expect(currentDxfPage('/png-to-dxf/')?.kind).toBe('image');
    for (const page of DXF_PAGES) {
      expect(page.description.length).toBeGreaterThan(80);
      expect(page.description.length).toBeLessThanOrEqual(160);
      expect(page.faqs.length).toBeGreaterThanOrEqual(3);
    }
  });
});
