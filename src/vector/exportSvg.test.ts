import { describe, expect, it } from 'vitest';
import { cleanSvgForExport, svgFilename } from './exportSvg';

describe('SVG export', () => {
  it('removes comments, metadata and data attributes', () => {
    const svg = '<svg data-test="x"><!-- hello --><metadata>private</metadata><path data-id="1" d="M0 0Z" /></svg>';
    const clean = cleanSvgForExport(svg);
    expect(clean).not.toContain('hello');
    expect(clean).not.toContain('metadata');
    expect(clean).not.toContain('data-test');
    expect(clean).toContain('<path');
  });

  it('shortens exported colours and numeric noise', () => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg"><path fill="rgb(255,255,255)" d="M0.12345 1.98765 L10 10 Z"/></svg>';
    const clean = cleanSvgForExport(svg);
    expect(clean).toContain('#fff');
    expect(clean).not.toContain('0.12345');
    expect(clean.length).toBeLessThan(svg.length);
  });

  it('creates safe predictable filenames', () => {
    expect(svgFilename('My Logo FINAL.jpg')).toBe('My-Logo-FINAL.svg');
    expect(svgFilename('brand.png', '-rescued')).toBe('brand-rescued.svg');
  });
});
