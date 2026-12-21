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
    expect(composeDescribedSubject('dog', 'icon')?.label).toBe('dog');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('dog', 'logo')?.svg ?? '')).toContain('M250 146 C286 158 292 206 262 236 C214 206 214 132 250 146 Z');
    expect(composeDescribedSubject('a horse', 'logo')?.label).toBe('horse');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('horse', 'logo')?.svg ?? '')).toContain('M314 92 C272 108 256 162 280 216');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('horse', 'logo')?.svg ?? '')).toContain('H294 V376 H272');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('horse', 'line-art')?.svg ?? '')).toContain('M108 186 C58 188 36 228 48 274');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('dog', 'line-art')?.svg ?? '')).toContain('fill="#111111"');
    expect(composeDescribedSubject('white horse', 'logo')?.svg).toContain('#c5d4e2');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('bird', 'logo')?.svg ?? '')).toContain('M258 176 L338 168 L262 206 Z');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('duck', 'logo')?.svg ?? '')).toContain('M350 146 L416 142 L420 160 L352 172 Z');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('rabbit', 'line-art')?.svg ?? '')).toContain('fill="#111111"');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('dog', 'logo')?.svg ?? '')).toContain('H238 V336 H212');
    expect(composeDescribedSubject('horse', 'logo')?.svg).toContain('#2f5278');
    expect(composeDescribedSubject('white horse', 'logo')?.svg).toContain('fill="#10243f"/>');
    expect(composeDescribedSubject('bird', 'logo')?.svg).toContain('#e0b15a');
    expect(composeDescribedSubject('rabbit', 'icon')?.label).toBe('rabbit');
    expect(composeDescribedSubject('duck', 'logo')?.label).toBe('duck');
  });

  it('leaves unmatched animals and letter marks for the image model or letter drawer', () => {
    expect(composeDescribedSubject('butterfly', 'icon')).toBeNull();
    expect(composeDescribedSubject('a rocket', 'logo')).toBeNull();
    expect(composeDescribedSubject('n inside a circle', 'logo')).toBeNull();
  });
});
