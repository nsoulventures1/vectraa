import { describe, expect, it } from 'vitest';
import { extractSvgColors, replaceSvgColor } from './colors';

describe('SVG colours', () => {
  it('collects fill and stroke colours', () => {
    const colors = extractSvgColors('<svg><rect fill="#1f5536"/><circle stroke="rgb(61,124,89)" fill="none"/></svg>');
    expect(colors).toContain('#1f5536');
    expect(colors).toContain('rgb(61,124,89)');
    expect(colors).not.toContain('none');
  });

  it('replaces a chosen colour', () => {
    expect(replaceSvgColor('<rect fill="#1f5536"/>', '#1f5536', '#b8934d')).toContain('fill="#b8934d"');
  });
});
