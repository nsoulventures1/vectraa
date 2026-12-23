import { describe, expect, it } from 'vitest';
import { optimizeSvg } from './optimizeSvg';

describe('SVG optimizer', () => {
  it('shrinks comments, metadata, editor data and long colours', () => {
    const source = `<?xml version="1.0"?>
<!-- exported -->
<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" width="100" height="100">
  <metadata>secret</metadata>
  <rect inkscape:label="box" fill="#ffffff" width="100.0000" height="50.2500"/>
</svg>`;
    const result = optimizeSvg(source);
    expect(result.svg).not.toContain('exported');
    expect(result.svg).not.toContain('metadata');
    expect(result.svg).not.toContain('inkscape');
    expect(result.svg).toContain('fill="#fff"');
    expect(result.afterBytes).toBeLessThan(result.beforeBytes);
    expect(result.svg).toContain('<rect');
  });

  it('never returns a larger file than the source', () => {
    const source = '<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0h1v1z"/></svg>';
    const result = optimizeSvg(source);
    expect(result.afterBytes).toBeLessThanOrEqual(result.beforeBytes);
  });
});
