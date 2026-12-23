type ClipTokenizerJson = {
  model: {
    vocab: Record<string, number>;
    merges: Array<[string, string] | string>;
  };
};

const START = 49406;
const END = 49407;
const MAX_TOKENS = 77;

/** CLIP byte-level BPE tokenizer for the on-device Describe model. */
export function encodeClipPrompt(prompt: string, tokenizer: ClipTokenizerJson): Int32Array {
  const vocab = tokenizer.model.vocab;
  const ranks = mergeRanks(tokenizer.model.merges);
  const bytes = byteEncoder();
  const ids = [START];
  const text = prompt.normalize('NFC').replace(/\s+/g, ' ').trim().toLowerCase();
  const pieces = text.match(/'s|'t|'re|'ve|'m|'ll|'d|[\p{L}]+|[\p{N}]|[^\s\p{L}\p{N}]+/gu) ?? [];
  for (const piece of pieces) {
    const encoded = [...new TextEncoder().encode(piece)].map((byte) => bytes[byte]).join('');
    for (const token of bpe(encoded, ranks)) {
      const id = vocab[token];
      if (id !== undefined) ids.push(id);
      if (ids.length >= MAX_TOKENS - 1) break;
    }
    if (ids.length >= MAX_TOKENS - 1) break;
  }
  ids.push(END);
  while (ids.length < MAX_TOKENS) ids.push(END);
  return Int32Array.from(ids);
}

function mergeRanks(merges: Array<[string, string] | string>): Map<string, number> {
  const ranks = new Map<string, number>();
  merges.forEach((merge, index) => {
    const pair = Array.isArray(merge) ? merge : merge.split(' ');
    ranks.set(`${pair[0]} ${pair[1]}`, index);
  });
  return ranks;
}

function bpe(token: string, ranks: Map<string, number>): string[] {
  let parts = [...token.slice(0, -1), `${token.slice(-1)}</w>`];
  while (parts.length > 1) {
    let best = Infinity;
    let bestIndex = -1;
    for (let index = 0; index < parts.length - 1; index += 1) {
      const rank = ranks.get(`${parts[index]} ${parts[index + 1]}`);
      if (rank !== undefined && rank < best) {
        best = rank;
        bestIndex = index;
      }
    }
    if (bestIndex < 0) break;
    parts = [...parts.slice(0, bestIndex), parts[bestIndex] + parts[bestIndex + 1], ...parts.slice(bestIndex + 2)];
  }
  return parts;
}

function byteEncoder(): string[] {
  const bytes = [...range(33, 126), ...range(161, 172), ...range(174, 255)];
  const chars = [...bytes];
  let extra = 0;
  for (let byte = 0; byte < 256; byte += 1) {
    if (bytes.includes(byte)) continue;
    bytes.push(byte);
    chars.push(256 + extra);
    extra += 1;
  }
  const table = new Array<string>(256);
  bytes.forEach((byte, index) => {
    table[byte] = String.fromCodePoint(chars[index]);
  });
  return table;
}

function range(start: number, end: number): number[] {
  const values: number[] = [];
  for (let value = start; value <= end; value += 1) values.push(value);
  return values;
}
