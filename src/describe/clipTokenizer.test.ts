import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { encodeClipPrompt } from './clipTokenizer';

const tokenizerPath = existsSync('/tmp/sdxs/tokenizer.json')
  ? '/tmp/sdxs/tokenizer.json'
  : null;
const tokenizer = tokenizerPath
  ? JSON.parse(readFileSync(tokenizerPath, 'utf8')) as {
    model: { vocab: Record<string, number>; merges: Array<[string, string]> };
  }
  : null;

describe('CLIP tokenizer', () => {
  it('wraps a short prompt in start and end tokens and pads to 77', () => {
    if (!tokenizer) return;
    const ids = encodeClipPrompt('a red coffee cup', tokenizer);
    expect(ids).toHaveLength(77);
    expect(ids[0]).toBe(49406);
    expect(ids[ids.length - 1]).toBe(49407);
    expect([...ids].filter((id) => id !== 49407).length).toBeGreaterThan(3);
  });

  it('gives the same ids for the same prompt', () => {
    if (!tokenizer) return;
    expect([...encodeClipPrompt('violin', tokenizer)]).toEqual([...encodeClipPrompt('violin', tokenizer)]);
  });
});
