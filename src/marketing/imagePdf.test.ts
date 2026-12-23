import { describe, expect, it } from 'vitest';
import { currentImagePdfPage, IMAGE_PDF_PAGES } from './imagePdf';

describe('image to PDF pages', () => {
  it('gives each PDF page its own copy', () => {
    expect(IMAGE_PDF_PAGES.map((page) => page.path)).toEqual(['/image-to-pdf', '/jpg-to-pdf', '/png-to-pdf']);
    expect(new Set(IMAGE_PDF_PAGES.map((page) => page.title)).size).toBe(3);
    expect(currentImagePdfPage('/png-to-pdf/')?.heading).toBe('PNG to PDF converter.');
    for (const page of IMAGE_PDF_PAGES) {
      expect(page.description.length).toBeGreaterThan(80);
      expect(page.description.length).toBeLessThanOrEqual(160);
      expect(page.faqs.length).toBeGreaterThanOrEqual(3);
    }
  });
});
