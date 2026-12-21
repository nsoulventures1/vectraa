import { describe, expect, it } from 'vitest';
import { composeDescribedMark } from './letterMark';

describe('described letter and shape marks', () => {
  it('draws a letter inside a circle instead of sending that prompt to the image model', () => {
    const mark = composeDescribedMark('n inside a circle', 'logo');
    expect(mark?.svg).toContain('<path');
    expect(mark?.svg).toContain('<circle');
    expect(mark?.svg).not.toContain('<text');
    expect(mark?.svg).not.toContain('mountain');
  });

  it('draws nearby letter, monogram, initials, and shape-in-shape wording', () => {
    expect(composeDescribedMark('letter A', 'logo')?.svg).toContain('<path');
    expect(composeDescribedMark('letter A', 'logo')?.svg).not.toContain('<text');
    expect(composeDescribedMark('K monogram', 'icon')?.svg).toContain('<path');
    expect(composeDescribedMark('initials NK', 'logo')?.svg.match(/<path/g)?.length).toBe(2);
    expect(composeDescribedMark('n in a circle', 'logo')?.svg).toContain('<circle');
    expect(composeDescribedMark('letter n inside a circle logo', 'logo')?.svg).toContain('<circle');
    expect(composeDescribedMark('star in a square', 'logo')?.svg).toContain('<rect');
    expect(composeDescribedMark('circle with n inside', 'logo')?.svg).toContain('<circle');
    expect(composeDescribedMark('letter A in a square', 'logo')?.svg).toContain('<rect');
    expect(composeDescribedMark('logo of n inside a circle', 'logo')?.svg).toContain('<circle');
    expect(composeDescribedMark('picture of letter N', 'logo')?.label).toBe('N');
    expect(composeDescribedMark('minimal logo of n inside a circle', 'logo')?.svg).toContain('<circle');
    expect(composeDescribedMark('NK monogram', 'logo')?.svg.match(/<path/g)?.length).toBe(2);
    expect(composeDescribedMark('the letter R', 'logo')?.svg).toContain('<path');
    expect(composeDescribedMark('initials AB inside a ring', 'logo')?.svg).toContain('<circle');
    expect(composeDescribedMark('initials AB inside a ring', 'logo')?.svg.match(/<path/g)?.length).toBe(2);
    const nested = composeDescribedMark('star inside a square', 'logo');
    expect(nested?.svg).toContain('<rect');
    expect(nested?.svg).toContain('<polygon');
  });

  it('leaves ordinary subjects for the image model', () => {
    expect(composeDescribedMark('i want a logo of colourful minimal butterfly', 'logo')).toBeNull();
    expect(composeDescribedMark('minimal coffee cup logo', 'logo')).toBeNull();
    expect(composeDescribedMark('navy circle logo', 'logo')).toBeNull();
    expect(composeDescribedMark('star', 'stamp')).toBeNull();
    expect(composeDescribedMark('cat inside a circle', 'logo')).toBeNull();
    expect(composeDescribedMark('coffee shop logo with a cup', 'logo')).toBeNull();
  });
});
