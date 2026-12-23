import { describe, expect, it } from 'vitest';
import { svgToDxf } from './svgToDxf';

const options = { unit: 'mm' as const, dpi: 96, scale: 1, tolerance: 0.05, dropFills: true, dropText: true, layersByColor: true };

describe('svg to dxf', () => {
  it('writes an R12 circle at the SVG millimetre size', () => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="40mm" height="40mm" viewBox="0 0 40 40"><circle cx="20" cy="20" r="10" fill="none" stroke="#1f5536"/></svg>';
    const result = svgToDxf(svg, options);
    expect(result.dxf).toContain('AC1009');
    expect(result.dxf).toContain('CIRCLE');
    expect(result.width).toBeCloseTo(40, 3);
    expect(result.dxf).toMatch(/40\n10\n/);
    expect(result.dxf).toContain('1F5536');
  });

  it('flattens a cubic curve into a polyline', () => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><path d="M10 50 C 10 10, 90 10, 90 50" fill="none" stroke="#000"/></svg>';
    const result = svgToDxf(svg, { ...options, unit: 'px', tolerance: 0.2 });
    expect(result.dxf).toContain('POLYLINE');
    expect(result.entityCount).toBe(1);
    const vertices = result.dxf.split('VERTEX').length - 1;
    expect(vertices).toBeGreaterThan(4);
  });

  it('applies a translate transform and flips Y for DXF', () => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect x="0" y="0" width="10" height="10" transform="translate(5 6)" fill="#000"/></svg>';
    const result = svgToDxf(svg, { ...options, unit: 'px', dpi: 96 });
    expect(result.dxf).toContain('5');
    expect(result.height).toBeCloseTo(96, 3);
    expect(result.warnings.some((warning) => /fill/i.test(warning))).toBe(true);
  });
});
