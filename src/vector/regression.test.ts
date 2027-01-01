import { describe, expect, it } from 'vitest';
import { classifyImageSignals, measureSignals, recommendationConfidence } from './analyzeImage';
import { deltaERgb, type Rgb } from './color';
import { JsVectorEngine } from './JsVectorEngine';
import { blank, fillRect, flatLogoFixture, illustrationFixture, lineArtFixture, signatureFixture } from './fixtures';
import { rasterizeSvg } from './svgRaster';
import { DEFAULT_OPTIONS } from './presets';
import type { VectorizeOptions } from './types';

/**
 * Counts measured on these same fixtures with the previous engine
 * (logo pipeline that merged ΔE 29.8 inks, and ImageTracer for the rest).
 */
const BEFORE = {
  logo: { nodes: 704, colours: 1 },
  signature: { nodes: 766 },
  lineArt: { nodes: 424 },
  illustration: { nodes: 7720, paths: 385 },
};

const engine = new JsVectorEngine();

function signalsOf(image: ImageData) {
  return measureSignals(image.data, image.width, image.height, image.width, image.height);
}

function parseColours(svg: string): Rgb[] {
  const found = new Map<string, Rgb>();
  for (const match of svg.matchAll(/(?:fill|stroke)="rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)"/g)) {
    const color = { r: Number(match[1]), g: Number(match[2]), b: Number(match[3]) };
    if (color.r > 245 && color.g > 245 && color.b > 245) continue;
    found.set(`${color.r},${color.g},${color.b}`, color);
  }
  return [...found.values()];
}

async function trace(image: ImageData, options: VectorizeOptions) {
  return engine.vectorizeImageData(image, options);
}

describe('conversion regression', () => {
  it('classifies a flat logo, a signature, line art and an illustration', () => {
    const logo = signalsOf(flatLogoFixture().image);
    const signature = signalsOf(signatureFixture().image);
    const lineArt = signalsOf(lineArtFixture().image);
    const illustration = signalsOf(illustrationFixture().image);
    expect(classifyImageSignals(logo)).toBe('logo');
    expect(classifyImageSignals(signature)).toBe('signature');
    expect(classifyImageSignals(lineArt)).toBe('line-art');
    expect(classifyImageSignals(illustration)).toBe('illustration');
    expect(recommendationConfidence(logo, 'logo')).toBeGreaterThanOrEqual(75);
    expect(recommendationConfidence(signature, 'signature')).toBeGreaterThanOrEqual(75);
    expect(recommendationConfidence(lineArt, 'line-art')).toBeGreaterThanOrEqual(70);
  });

  it('keeps a thin tagline stem, a middle dot, and a period', async () => {
    const ink = { r: 12, g: 42, b: 92 };
    const image = blank(220, 80);
    fillRect(image, 16, 18, 36, 28, ink);
    // A thin stem, a middle dot, and a period sit beside the mark. Contour
    // fitting fails on marks this small, and the tracer used to drop them.
    fillRect(image, 58, 22, 2, 16, ink);
    fillRect(image, 66, 28, 2, 2, ink);
    fillRect(image, 74, 36, 3, 3, ink);
    const result = await trace(image, DEFAULT_OPTIONS.logo);
    const rendered = rasterizeSvg(result.svg, image.width, image.height, { r: 255, g: 255, b: 255 });
    const dark = (x: number, y: number) => rendered[(y * image.width + x) * 4] < 80;
    expect(dark(58, 28) || dark(59, 28), 'thin stem').toBe(true);
    expect(dark(66, 28) || dark(67, 29), 'middle dot').toBe(true);
    expect(dark(75, 37), 'period').toBe(true);
  });

  it('keeps the wordmark colour and replaces the ring with a circle', async () => {
    const fixture = flatLogoFixture();
    const result = await trace(fixture.image, DEFAULT_OPTIONS.logo);
    const colours = parseColours(result.svg);
    expect(result.svg).toContain('<circle');
    expect(colours.length).toBeGreaterThan(BEFORE.logo.colours);
    for (const ink of fixture.inks) {
      const nearest = Math.min(...colours.map((color) => deltaERgb(color, ink)));
      expect(nearest, `missing ink ${ink.r},${ink.g},${ink.b} in ${JSON.stringify(colours)}`).toBeLessThan(8);
    }
    expect(result.quality.nodesApprox).toBeLessThan(BEFORE.logo.nodes);
  });

  it('traces a signature with far fewer nodes than ImageTracer', async () => {
    const result = await trace(signatureFixture().image, DEFAULT_OPTIONS.signature);
    expect(result.quality.nodesApprox).toBeLessThan(BEFORE.signature.nodes * 0.4);
    expect(result.quality.validSvg).toBe(true);
    expect(result.svg).not.toContain('<image');
  });

  it('fits line art to circles and lines instead of dense outlines', async () => {
    const result = await trace(lineArtFixture().image, DEFAULT_OPTIONS['line-art']);
    expect(result.svg).toContain('<circle');
    expect(result.svg).toMatch(/<line\b|<rect\b/);
    expect(result.quality.nodesApprox).toBeLessThan(BEFORE.lineArt.nodes * 0.5);
  });

  it('keeps an illustration’s separate colours and cuts the path count', async () => {
    const fixture = illustrationFixture();
    const result = await trace(fixture.image, DEFAULT_OPTIONS.illustration);
    const colours = parseColours(result.svg);
    for (const ink of fixture.inks) {
      const nearest = Math.min(...colours.map((color) => deltaERgb(color, ink)));
      expect(nearest, `missing ${JSON.stringify(ink)} in ${JSON.stringify(colours)}`).toBeLessThan(12);
    }
    expect(result.quality.paths).toBeLessThan(BEFORE.illustration.paths / 2);
    expect(result.quality.nodesApprox).toBeLessThan(BEFORE.illustration.nodes / 2);
  });

  it('keeps a full-bleed illustration canvas instead of knocking it out', async () => {
    const image = new ImageData(160, 120);
    for (let i = 0; i < image.data.length; i += 4) {
      image.data[i] = 168; image.data[i + 1] = 214; image.data[i + 2] = 230; image.data[i + 3] = 255;
    }
    for (let y = 70; y < 120; y += 1) for (let x = 0; x < 160; x += 1) {
      const i = (y * 160 + x) * 4;
      image.data[i] = 52; image.data[i + 1] = 112; image.data[i + 2] = 70;
    }
    for (let y = 28; y < 78; y += 1) for (let x = 48; x < 112; x += 1) {
      const i = (y * 160 + x) * 4;
      image.data[i] = 214; image.data[i + 1] = 92; image.data[i + 2] = 48;
    }
    const result = await trace(image, DEFAULT_OPTIONS.illustration);
    expect(result.svg).toMatch(/fill="rgb\(16[0-9],2[0-9]{2},2[0-9]{2}\)"/);
    const colours = parseColours(result.svg);
    expect(colours.some((color) => color.b > color.r + 20 && color.g > 180)).toBe(true);
  });

  it('keeps a noisy photograph compact instead of tracing every JPEG speck', async () => {
    const image = new ImageData(180, 120);
    let seed = 11;
    for (let y = 0; y < 120; y += 1) for (let x = 0; x < 180; x += 1) {
      seed = (seed * 48271) % 2147483647;
      const noise = (seed % 17) - 8;
      const i = (y * 180 + x) * 4;
      const wall = y < 78;
      image.data[i] = Math.max(0, Math.min(255, (wall ? 92 : 78) + noise));
      image.data[i + 1] = Math.max(0, Math.min(255, (wall ? 74 : 48) + noise));
      image.data[i + 2] = Math.max(0, Math.min(255, (wall ? 62 : 32) + noise));
      image.data[i + 3] = 255;
    }
    for (let y = 38; y < 92; y += 1) for (let x = 58; x < 122; x += 1) {
      const i = (y * 180 + x) * 4;
      image.data[i] = 206; image.data[i + 1] = 70; image.data[i + 2] = 54;
    }
    const result = await trace(image, DEFAULT_OPTIONS['high-detail']);
    expect(result.quality.validSvg).toBe(true);
    expect(result.quality.bytes).toBeLessThan(180_000);
    expect(result.quality.paths).toBeLessThan(80);
    expect(result.svg).toMatch(/<rect width="180" height="120" fill="rgb\(\d+,\d+,\d+\)"\/>/);
    const rendered = rasterizeSvg(result.svg, image.width, image.height, { r: 255, g: 255, b: 255 });
    let transparent = 0;
    for (let i = 3; i < rendered.length; i += 4) if (rendered[i] < 250) transparent += 1;
    expect(transparent).toBe(0);
  });
});
