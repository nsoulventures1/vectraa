import { describe, expect, it } from 'vitest';
import { classifyImageSignals, recommendationConfidence, type ImageSignals } from './analyzeImage';

const base: ImageSignals = {
  width: 1000,
  height: 1000,
  hasAlpha: false,
  alphaCoverage: 0,
  edgeDensity: 0.12,
  colorComplexity: 0.2,
  lightBackground: 0.45,
  darkInk: 0.15,
  saturation: 0.2,
  midtoneCoverage: 0.03,
  paletteConcentration: 0.55,
};

describe('classifyImageSignals', () => {
  it('recognizes sparse dark ink on white as a signature', () => {
    expect(classifyImageSignals({ ...base, lightBackground: 0.86, darkInk: 0.08, edgeDensity: 0.08, colorComplexity: 0.08, saturation: 0.03 })).toBe('signature');
  });

  it('recognizes monochrome edge-heavy artwork as line art', () => {
    expect(classifyImageSignals({ ...base, lightBackground: 0.62, edgeDensity: 0.22, colorComplexity: 0.12, saturation: 0.04 })).toBe('line-art');
  });

  it('recognizes compact low-complexity colored artwork as a logo', () => {
    expect(classifyImageSignals({ ...base, edgeDensity: 0.1, colorComplexity: 0.25, saturation: 0.36 })).toBe('logo');
  });

  it('routes highly complex imagery to high detail', () => {
    expect(classifyImageSignals({ ...base, edgeDensity: 0.44, colorComplexity: 0.84, saturation: 0.5 })).toBe('high-detail');
  });

  it('recognizes a sparse brand mark on a noisy near-white generated canvas', () => {
    expect(classifyImageSignals({
      ...base,
      lightBackground: 0.78,
      darkInk: 0.09,
      edgeDensity: 0.18,
      colorComplexity: 0.86,
      saturation: 0.12,
      midtoneCoverage: 0.01,
    })).toBe('logo');
  });

  it('does not mistake a reflective product photograph on white for a logo', () => {
    expect(classifyImageSignals({ ...base, lightBackground: 0.58, darkInk: 0.12, edgeDensity: 0.19, colorComplexity: 0.78, saturation: 0.02, midtoneCoverage: 0.24, paletteConcentration: 0.28 })).toBe('high-detail');
  });

  it('keeps a smooth grey product on white out of the flat-logo route', () => {
    expect(classifyImageSignals({
      ...base,
      lightBackground: 0.71,
      darkInk: 0.12,
      edgeDensity: 0.02,
      colorComplexity: 0.25,
      saturation: 0.02,
      midtoneCoverage: 0.01,
      paletteConcentration: 0.98,
      significantColors: 3,
      majorColors: 1,
    })).toBe('high-detail');
  });

  it('keeps a two-ink mark on a noisy light canvas as a logo', () => {
    expect(classifyImageSignals({
      ...base,
      lightBackground: 0.91,
      darkInk: 0.08,
      edgeDensity: 0.049,
      colorComplexity: 0.52,
      saturation: 0.08,
      midtoneCoverage: 0.015,
      paletteConcentration: 0.64,
      significantColors: 5,
      majorColors: 2,
    })).toBe('logo');
  });

  it('recognizes a compressed flat-colour emblem on a dark canvas as a logo', () => {
    expect(classifyImageSignals({ ...base, lightBackground: 0.01, darkInk: 0.62, edgeDensity: 0.24, colorComplexity: 0.91, saturation: 0.72, midtoneCoverage: 0.01, paletteConcentration: 0.86 })).toBe('logo');
  });

  it('keeps a dark photographic scene out of the flat-emblem route', () => {
    expect(classifyImageSignals({ ...base, lightBackground: 0.02, darkInk: 0.55, edgeDensity: 0.29, colorComplexity: 0.92, saturation: 0.35, midtoneCoverage: 0.08, paletteConcentration: 0.31 })).toBe('high-detail');
  });

  it('uses illustration for the middle ground', () => {
    expect(classifyImageSignals({ ...base, edgeDensity: 0.31, colorComplexity: 0.55, saturation: 0.42 })).toBe('illustration');
  });

  it('treats one coloured ink on grey paper as a logo', () => {
    expect(classifyImageSignals({
      ...base,
      lightBackground: 0,
      darkInk: 0.33,
      edgeDensity: 0.05,
      colorComplexity: 0.67,
      saturation: 0.34,
      midtoneCoverage: 0.57,
      paletteConcentration: 0.89,
      significantColors: 7,
      majorColors: 3,
      dominantHueShare: 0.99,
    })).toBe('logo');
  });

  it('keeps a multi-hue illustration off the one-ink paper route', () => {
    expect(classifyImageSignals({
      ...base,
      lightBackground: 0.62,
      darkInk: 0.07,
      edgeDensity: 0.02,
      colorComplexity: 0.48,
      saturation: 0.38,
      midtoneCoverage: 0,
      paletteConcentration: 0.99,
      significantColors: 6,
      majorColors: 6,
      dominantHueShare: 0.35,
    })).toBe('illustration');
  });

  it('routes a scanned signature with soft JPEG ink to signature', () => {
    expect(classifyImageSignals({
      ...base,
      lightBackground: 0.93,
      darkInk: 0.0,
      edgeDensity: 0.057,
      colorComplexity: 0.46,
      saturation: 0,
      midtoneCoverage: 0.066,
      paletteConcentration: 0.92,
      significantColors: 5,
      majorColors: 5,
    })).toBe('signature');
  });

  it('routes antialiased line art with several grey bins to line art', () => {
    expect(classifyImageSignals({
      ...base,
      lightBackground: 0.90,
      darkInk: 0.029,
      edgeDensity: 0.078,
      colorComplexity: 0.33,
      saturation: 0,
      midtoneCoverage: 0.061,
      paletteConcentration: 1,
      significantColors: 7,
      majorColors: 5,
    })).toBe('line-art');
  });

  it('routes a full-bleed colour illustration away from the logo tracer', () => {
    expect(classifyImageSignals({
      ...base,
      lightBackground: 0,
      darkInk: 0.009,
      edgeDensity: 0.017,
      colorComplexity: 0.71,
      saturation: 0.99,
      midtoneCoverage: 0.002,
      paletteConcentration: 0.95,
      significantColors: 4,
      majorColors: 3,
      dominantHueShare: 0.35,
    })).toBe('illustration');
  });

  it('routes a photographic still life to high detail', () => {
    expect(classifyImageSignals({
      ...base,
      lightBackground: 0.005,
      darkInk: 0.61,
      edgeDensity: 0.012,
      colorComplexity: 0.67,
      saturation: 0.29,
      midtoneCoverage: 0,
      paletteConcentration: 0.88,
      significantColors: 8,
      majorColors: 5,
      dominantHueShare: 0.4,
    })).toBe('high-detail');
  });

  it('does not let a single hue override a dark photograph', () => {
    expect(classifyImageSignals({
      ...base,
      lightBackground: 0.02,
      darkInk: 0.55,
      edgeDensity: 0.29,
      colorComplexity: 0.92,
      saturation: 0.35,
      midtoneCoverage: 0.08,
      paletteConcentration: 0.31,
      majorColors: 3,
      dominantHueShare: 0.95,
    })).toBe('high-detail');
  });
});

describe('recommendationConfidence', () => {
  it('always returns a bounded user-facing confidence', () => {
    const confidence = recommendationConfidence(base, 'logo');
    expect(confidence).toBeGreaterThanOrEqual(55);
    expect(confidence).toBeLessThanOrEqual(96);
  });
});
