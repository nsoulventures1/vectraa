import { describe, expect, it } from 'vitest';
import { containsUnsafeSvg, sanitizeUserSvg } from './sanitizeUserSvg';

describe('user SVG sanitizer', () => {
  it('keeps text, paths and local fragment links', () => {
    const source = '<svg xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g"><stop offset="0" stop-color="#1f5536"/></linearGradient></defs><text x="4" y="20">Vectraa</text><use href="#mark"/><path fill="url(#g)" d="M0 0h10v10z"/></svg>';
    const clean = sanitizeUserSvg(source);
    expect(clean.svg).toContain('<text');
    expect(clean.svg).toContain('href="#mark"');
    expect(clean.svg).toContain('Vectraa');
    expect(containsUnsafeSvg(clean.svg)).toBe(false);
  });

  it('strips scripts, handlers and remote links', () => {
    const dirty = '<svg><script>alert(1)</script><a href="https://evil.test"><path onclick="bad()" d="M0 0"/></a><image href="https://evil.test/a.png"/></svg>';
    const clean = sanitizeUserSvg(dirty);
    expect(clean.svg).not.toContain('<script');
    expect(clean.svg).not.toContain('onclick');
    expect(clean.svg).not.toContain('https://evil.test');
    expect(containsUnsafeSvg(clean.svg)).toBe(false);
  });

  it('rejects markup that is not SVG', () => {
    expect(() => sanitizeUserSvg('<div>nope</div>')).toThrow(/SVG/);
  });
});
