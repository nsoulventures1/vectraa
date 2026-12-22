import { describe, expect, it } from 'vitest';
import { composeDescribeFallback } from './fallbackMark';
import { DESCRIBE_MESSAGES } from './messages';

describe('describe fallback marks', () => {
  it('draws a known subject when its word appears anywhere in the prompt', () => {
    const mark = composeDescribeFallback('a lighthouse on a cliff', 'logo');
    expect(mark.label).toBe('lighthouse');
    expect(mark.svg).toContain('M214 168 H298 L286 392 H226 Z');
  });

  it('draws a letter mark from the first meaningful word when no subject matches', () => {
    const mark = composeDescribeFallback('a dragon breathing fire', 'logo');
    expect(mark.label).toBe('D');
    expect(mark.svg).toContain('<path');
    expect(mark.svg).not.toContain('<text');
  });

  it('keeps the fallback letter inside a stamp ring and outlined for line art', () => {
    expect(composeDescribeFallback('a dragon', 'stamp').svg).toContain('<circle');
    expect(composeDescribeFallback('a dragon', 'line-art').svg).toContain('#111111');
    expect(composeDescribeFallback('a dragon', 'icon').svg).toContain('#10243f');
  });

  it('keeps the per-visitor limit messages unchanged', () => {
    expect(DESCRIBE_MESSAGES.minute).toBe('Please wait a minute before drawing another image.');
    expect(DESCRIBE_MESSAGES.day).toContain('today’s free drawing limit');
    expect(DESCRIBE_MESSAGES.fallback).toBe('A simpler version was drawn on this device.');
  });
});
