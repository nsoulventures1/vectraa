import { describe, expect, it } from 'vitest';
import { sanitizeGeneratedSvg } from '../vector/sanitizeSvg';
import { composeDescribedSubject } from './subjectMark';

describe('described simple subjects', () => {
  it('draws a plain cup, chair, and coloured heart without the image model', () => {
    const cup = composeDescribedSubject('a simple cup', 'icon')?.svg ?? '';
    expect(cup).toContain('<path');
    expect(cup).toContain('M332 214');
    expect(cup).toContain('M176 148');
    expect(composeDescribedSubject('a simple chair', 'icon')?.label).toBe('chair');
    expect(composeDescribedSubject('red heart', 'logo')?.svg).toContain('#c62828');
    expect(composeDescribedSubject('lightning bolt', 'logo')?.label).toBe('lightning');
    expect(composeDescribedSubject('minimal coffee cup logo', 'logo')?.label).toBe('cup');
    expect(composeDescribedSubject('compass', 'stamp')?.svg).toContain('<circle');
    expect(composeDescribedSubject('sun', 'line-art')?.svg).toContain('fill="none"');
  });

  it('draws animals, vehicles, scenes, and the named logo requests on the device', () => {
    expect(composeDescribedSubject('cat', 'icon')?.label).toBe('cat');
    expect(composeDescribedSubject('minimal owl logo', 'logo')?.svg).toContain('#e0b15a');
    expect(composeDescribedSubject('minimal owl logo', 'logo')?.svg).toContain('M284 112 L316 62 L336 118 Z');
    const owl = sanitizeGeneratedSvg(composeDescribedSubject('minimal owl logo', 'logo')?.svg ?? '');
    expect(owl).toContain('M176 118 L196 62 L228 112 Z');
    expect(owl).toContain('M284 112 L316 62 L336 118 Z');
    expect(composeDescribedSubject('bicycle', 'icon')?.svg).toContain('<circle');
    expect(composeDescribedSubject('valley', 'logo')?.svg).toContain('#7eb6d9');
    expect(composeDescribedSubject('sunset', 'logo')?.svg).toContain('#ef6c00');
    expect(composeDescribedSubject('beach', 'logo')?.svg).toContain('#f9a825');
    expect(composeDescribedSubject('coffee shop logo with a cup', 'logo')?.label).toBe('coffee-shop');
    expect(composeDescribedSubject('colourful geometric fox logo', 'logo')?.label).toBe('fox');
    expect(composeDescribedSubject('compass', 'logo')?.svg).toContain('#c62828');
    expect(composeDescribedSubject('pencil', 'logo')?.svg).toContain('#e0b15a');
  });

  it('leaves unmatched animals and letter marks for the image model or letter drawer', () => {
    expect(composeDescribedSubject('dog', 'icon')).toBeNull();
    expect(composeDescribedSubject('horse', 'icon')).toBeNull();
    expect(composeDescribedSubject('bird', 'icon')).toBeNull();
    expect(composeDescribedSubject('n inside a circle', 'logo')).toBeNull();
  });
});
