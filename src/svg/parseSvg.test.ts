import { describe, expect, it } from 'vitest';
import { downloadName, prepareSvgForRender, readSvgSize, setSvgPixelSize } from './parseSvg';

describe('SVG size parsing', () => {
  it('reads width, height and viewBox', () => {
    const size = readSvgSize('<svg width="640" height="240" viewBox="0 0 640 240"></svg>');
    expect(size).toMatchObject({ width: 640, height: 240 });
    expect(size.viewBox).toMatchObject({ width: 640, height: 240 });
  });

  it('falls back to viewBox when width is missing', () => {
    expect(readSvgSize('<svg viewBox="0 0 120 80"></svg>')).toMatchObject({ width: 120, height: 80 });
  });

  it('writes pixel size and a viewBox when needed', () => {
    const next = setSvgPixelSize('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"></svg>', 200, 100);
    expect(next).toContain('width="200"');
    expect(next).toContain('height="100"');
    expect(prepareSvgForRender('<svg viewBox="0 0 32 32"></svg>')).toContain('xmlns="http://www.w3.org/2000/svg"');
  });

  it('builds a safe download name', () => {
    expect(downloadName('My Logo.svg', 'png')).toBe('My-Logo.png');
  });
});
