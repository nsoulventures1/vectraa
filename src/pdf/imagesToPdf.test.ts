import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { imagesToPdf, jpegSize } from './imagesToPdf';

describe('images to PDF', () => {
  it('writes a two-page PDF with A4 pages and embedded JPEGs', () => {
    const jpeg = new Uint8Array(readFileSync('public/examples/jpg-logo.jpg'));
    const size = jpegSize(jpeg);
    expect(size.width).toBeGreaterThan(10);
    const pdf = imagesToPdf(
      [
        { jpeg, pixelWidth: size.width, pixelHeight: size.height },
        { jpeg, pixelWidth: size.width, pixelHeight: size.height },
      ],
      { pageSize: 'a4', orientation: 'portrait', marginMm: 10 },
    );
    const text = new TextDecoder().decode(pdf);
    expect(text.startsWith('%PDF-1.4')).toBe(true);
    expect(text).toContain('/Count 2');
    expect(text).toContain('/Filter /DCTDecode');
    expect(text).toContain('/MediaBox [0 0 595.28 841.89]');
    expect(text).toContain('%%EOF');
  });

  it('uses a landscape Letter page and a fit page sized to the image', () => {
    const jpeg = new Uint8Array(readFileSync('public/examples/jpg-logo.jpg'));
    const size = jpegSize(jpeg);
    const letter = new TextDecoder().decode(imagesToPdf([{ jpeg, pixelWidth: size.width, pixelHeight: size.height }], { pageSize: 'letter', orientation: 'landscape', marginMm: 0 }));
    expect(letter).toContain('/MediaBox [0 0 792 612]');
    const fit = new TextDecoder().decode(imagesToPdf([{ jpeg, pixelWidth: 100, pixelHeight: 40 }], { pageSize: 'fit', orientation: 'auto', marginMm: 0 }));
    expect(fit).toContain('/MediaBox [0 0 100 40]');
  });
});
