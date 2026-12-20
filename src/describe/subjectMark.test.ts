import { describe, expect, it } from 'vitest';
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

  it('leaves composed logo requests and animals for the image model', () => {
    expect(composeDescribedSubject('coffee shop logo with a cup', 'logo')).toBeNull();
    expect(composeDescribedSubject('minimal owl logo', 'logo')).toBeNull();
    expect(composeDescribedSubject('colourful geometric fox logo', 'logo')).toBeNull();
    expect(composeDescribedSubject('valley', 'logo')).toBeNull();
    expect(composeDescribedSubject('n inside a circle', 'logo')).toBeNull();
  });
});
