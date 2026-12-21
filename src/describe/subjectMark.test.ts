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
    expect(sanitizeGeneratedSvg(composeDescribedSubject('horse', 'logo')?.svg ?? '')).toContain('M374 48 C340 76 320 120 324 166');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('horse', 'logo')?.svg ?? '')).toContain('M316 226 H348 C350 286 352 314 358 330');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('horse', 'logo')?.svg ?? '')).toContain('M86 186 C34 168 8 216 10 278');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('horse', 'logo')?.svg ?? '')).toContain('C12 328 32 362 58 374');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('horse', 'line-art')?.svg ?? '')).toContain('M100 206 C48 188 18 230 28 286');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('horse', 'line-art')?.svg ?? '')).toContain('M286 296 C292 324 306 340 290 360 C276 382 280 414 278 436');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('white horse', 'logo')?.svg ?? '')).toContain('M316 226 H348 C350 286 352 314 358 330');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('horse', 'logo')?.svg ?? '')).toContain('C472 56 490 70 496 84');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('rabbit', 'line-art')?.svg ?? '')).toContain('M168 346 V372 H198');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('dog', 'logo')?.svg ?? '')).toContain('M280 252 H304');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('dog', 'line-art')?.svg ?? '')).toContain('fill="#111111"');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('dog', 'line-art')?.svg ?? '')).toContain('M292 262 L304 300 L294 322 L300 348');
    expect(composeDescribedSubject('white horse', 'logo')?.svg).toContain('#c5d4e2');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('bird', 'logo')?.svg ?? '')).toContain('M258 176 L338 168 L262 206 Z');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('duck', 'logo')?.svg ?? '')).toContain('M350 146 L416 142 L420 160 L352 172 Z');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('rabbit', 'line-art')?.svg ?? '')).toContain('fill="#111111"');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('dog', 'logo')?.svg ?? '')).toContain('C300 272 248 292 176 286');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('cat', 'logo')?.svg ?? '')).toContain('M186 308 H210 L216 346');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('duck', 'logo')?.svg ?? '')).toContain('M86 222 C58 214 38 196 32 172');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('rabbit', 'logo')?.svg ?? '')).toContain('M286 300 C330 292 348 328 318 352');
    expect(composeDescribedSubject('horse', 'logo')?.svg).toContain('#2f5278');
    expect(composeDescribedSubject('white horse', 'logo')?.svg).toContain('#10243f');
    expect(composeDescribedSubject('bird', 'logo')?.svg).toContain('#e0b15a');
    expect(composeDescribedSubject('rabbit', 'icon')?.label).toBe('rabbit');
    expect(composeDescribedSubject('duck', 'logo')?.label).toBe('duck');
  });

  it('draws a rocket, butterfly, and lighthouse on the device, and leaves letter marks alone', () => {
    expect(composeDescribedSubject('a rocket', 'logo')?.label).toBe('rocket');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('a rocket', 'logo')?.svg ?? '')).toContain('M256 48 C292 96 308 150 308 214');
    expect(composeDescribedSubject('butterfly', 'icon')?.label).toBe('butterfly');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('butterfly', 'logo')?.svg ?? '')).toContain('M248 168 C180 70 70 92 78 176');
    expect(composeDescribedSubject('a lighthouse', 'logo')?.label).toBe('lighthouse');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('a lighthouse', 'logo')?.svg ?? '')).toContain('M214 168 H298 L286 392 H226 Z');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('a lighthouse', 'logo')?.svg ?? '')).not.toContain('M150 430 H362');
    expect(composeDescribedSubject('a lighthouse on a cliff', 'logo')).toBeNull();
    expect(composeDescribedSubject('a green valley with a river', 'logo')).toBeNull();
    expect(composeDescribedSubject('n inside a circle', 'logo')).toBeNull();
  });

  it('draws natural phrasings on the device and makes a colourful butterfly multicolour', () => {
    expect(composeDescribedSubject('i want a logo of colourful minimal butterfly', 'logo')?.label).toBe('butterfly');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('i want a logo of colourful minimal butterfly', 'logo')?.svg ?? '')).toContain('#f08a24');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('i want a logo of colourful minimal butterfly', 'logo')?.svg ?? '')).toContain('#f2c14e');
    expect(composeDescribedSubject('logo of butterfly', 'logo')?.label).toBe('butterfly');
    expect(composeDescribedSubject('picture of a rocket', 'logo')?.label).toBe('rocket');
    expect(composeDescribedSubject('image of a lighthouse', 'icon')?.label).toBe('lighthouse');
    expect(composeDescribedSubject('drawing of a horse', 'logo')?.label).toBe('horse');
    expect(composeDescribedSubject('rocket design', 'logo')?.label).toBe('rocket');
    expect(composeDescribedSubject('a logo of a dog', 'logo')?.label).toBe('dog');
    expect(composeDescribedSubject('colorful logo of a rocket', 'logo')?.label).toBe('rocket');
    expect(composeDescribedSubject('colourful picture of a horse', 'logo')?.label).toBe('horse');
    expect(composeDescribedSubject('color butterfly', 'logo')?.label).toBe('butterfly');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('color butterfly', 'logo')?.svg ?? '')).toContain('#f08a24');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('butterfly', 'logo')?.svg ?? '')).toContain('#0f766e');
    expect(composeDescribedSubject('minimal coffee cup logo', 'logo')?.label).toBe('cup');
    expect(composeDescribedSubject('coffee shop logo with a cup', 'logo')?.label).toBe('coffee-shop');
  });

  it('draws common lone objects on the device, including natural phrasings', () => {
    expect(composeDescribedSubject('an apple', 'logo')?.label).toBe('apple');
    expect(composeDescribedSubject('a house', 'logo')?.label).toBe('house');
    expect(composeDescribedSubject('a tree', 'line-art')?.label).toBe('tree');
    expect(composeDescribedSubject('logo of a flower', 'logo')?.label).toBe('flower');
    expect(composeDescribedSubject('a plane', 'logo')?.label).toBe('plane');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('a plane', 'logo')?.svg ?? '')).toContain('M64 250 C64 214 108 196 168 200');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('a plane', 'icon')?.svg ?? '')).toContain('M108 204 L72 108 H118');
    expect(sanitizeGeneratedSvg(composeDescribedSubject('a plane', 'line-art')?.svg ?? '')).toContain('M220 292 L156 392 H214');
    for (const prompt of ['a book', 'a balloon', 'a cake', 'a guitar', 'a phone', 'a feather', 'a mushroom', 'a cactus', 'a snowflake', 'a gift']) {
      expect(composeDescribedSubject(prompt, 'logo')?.svg).toMatch(/<(?:path|rect|circle)\b/);
    }
    expect(composeDescribedSubject('picture of a house', 'logo')?.label).toBe('house');
    expect(composeDescribedSubject('drawing of an apple', 'icon')?.label).toBe('apple');
    expect(composeDescribedSubject('a ceramic teapot', 'logo')?.label).toBe('teapot');
    expect(composeDescribedSubject('a wooden chair', 'logo')?.label).toBe('wooden chair');
    expect(composeDescribedSubject('a wooden chair', 'logo')?.svg).toContain('#6d4c41');
    expect(composeDescribedSubject('a chair', 'logo')?.svg).toContain('#10243f');
    expect(composeDescribedSubject('a pair of scissors', 'icon')?.label).toBe('scissors');
    expect(composeDescribedSubject('logo of a red shoe', 'logo')?.label).toBe('red shoe');
    for (const prompt of ['a shoe', 'a hat', 'a bell', 'a bottle', 'a candle', 'a bag', 'glasses', 'a watch', 'a ring', 'an envelope', 'a hammer', 'a spoon', 'a fork', 'a mug', 'a flag', 'a diamond', 'a trophy', 'a castle', 'a bridge', 'a train', 'a bus', 'a truck']) {
      expect(composeDescribedSubject(prompt, 'logo')?.svg).toMatch(/<(?:path|rect|circle|polygon)\b/);
    }
    expect(composeDescribedSubject('a dragon', 'logo')).toBeNull();
    expect(composeDescribedSubject('umbrella', 'logo')?.label).toBe('umbrella');
    expect(composeDescribedSubject('leaf', 'logo')?.label).toBe('leaf');
    expect(composeDescribedSubject('camera', 'logo')?.label).toBe('camera');
    expect(composeDescribedSubject('clock', 'logo')?.label).toBe('clock');
    expect(composeDescribedSubject('crown', 'logo')?.label).toBe('crown');
    expect(composeDescribedSubject('anchor', 'logo')?.label).toBe('anchor');
  });
});
