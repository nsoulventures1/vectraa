import { describe, expect, it } from 'vitest';
import { parseCssColor, rgbImageToPdf, rgbaToRgb } from './pdf';

describe('client PDF writer', () => {
  it('writes a one-page PDF around an RGB image', async () => {
    const rgb = new Uint8Array([31, 85, 54, 247, 248, 245, 31, 85, 54, 247, 248, 245]);
    const pdf = await rgbImageToPdf({ rgb, pixelWidth: 2, pixelHeight: 2, pageWidth: 200, pageHeight: 200 });
    const text = new TextDecoder().decode(pdf);
    expect(text.startsWith('%PDF-1.4')).toBe(true);
    expect([...pdf.slice(0, 15)]).toEqual([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a, 0x25, 0x80, 0x80, 0x80, 0x80, 0x0a]);
    expect(text).toContain('/Type /Page');
    expect(text).toContain('/Filter /FlateDecode');
    expect(text).toContain('%%EOF');
  });

  it('composites transparent pixels onto the chosen background', () => {
    const rgb = rgbaToRgb(new Uint8ClampedArray([0, 0, 0, 0, 255, 0, 0, 255]), { r: 255, g: 255, b: 255 });
    expect([...rgb]).toEqual([255, 255, 255, 255, 0, 0]);
    expect(parseCssColor('#1f5536')).toEqual({ r: 31, g: 85, b: 54 });
  });
});
