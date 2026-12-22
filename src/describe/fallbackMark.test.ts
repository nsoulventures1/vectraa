import { describe, expect, it } from 'vitest';
import { composeDescribeFallback } from './fallbackMark';
import { DESCRIBE_MESSAGES } from './messages';

describe('describe fallback marks', () => {
  it('draws a known subject when its word appears anywhere in the prompt', () => {
    const mark = composeDescribeFallback('a lighthouse on a cliff', 'logo');
    expect(mark.label).toBe('lighthouse');
    expect(mark.svg).toContain('M214 168 H298 L286 392 H226 Z');
  });

  it('picks the earliest subject and ignores a later subject after with', () => {
    expect(composeDescribeFallback('a cute cat with a hat', 'icon').label).toBe('cat');
    expect(composeDescribeFallback('a dog wearing a hat', 'logo').label).toBe('dog');
    expect(composeDescribeFallback('a bird holding a flower', 'logo').label).toBe('bird');
    expect(composeDescribeFallback('a lighthouse on a cliff', 'logo').label).toBe('lighthouse');
  });

  it('maps near-synonyms and plurals onto an existing device subject', () => {
    expect(composeDescribeFallback('a sunrise', 'logo').label).toBe('sunset');
    expect(composeDescribeFallback('a kitten', 'logo').label).toBe('cat');
    expect(composeDescribeFallback('a puppy', 'logo').label).toBe('dog');
    expect(composeDescribeFallback('an automobile', 'logo').label).toBe('car');
    expect(composeDescribeFallback('a ship', 'logo').label).toBe('boat');
    expect(composeDescribeFallback('flowers', 'logo').label).toBe('flower');
    expect(composeDescribeFallback('trees', 'logo').label).toBe('tree');
    expect(composeDescribeFallback('a forest', 'logo').label).toBe('tree');
    expect(composeDescribeFallback('two cats', 'logo').label).toBe('cat');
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
