export type SizeSearchResult = {
  quality: number;
  scale: number;
  bytes: number;
};

const MIN_QUALITY = 0.12;
const MAX_QUALITY = 0.92;

/**
 * Land at or just under maxBytes. Scale is searched first so the photo keeps
 * pixels, then JPEG quality is raised until the next step would cross the limit.
 */
export async function searchQualityAndScale(
  encode: (quality: number, scale: number) => Promise<number>,
  maxBytes: number,
  minBytes = 0,
): Promise<SizeSearchResult> {
  if (maxBytes <= 0) throw new Error('Set a target size greater than zero.');

  const bestQuality = async (scale: number): Promise<SizeSearchResult | null> => {
    const floor = await encode(MIN_QUALITY, scale);
    if (floor > maxBytes) return null;
    let low = MIN_QUALITY;
    let high = MAX_QUALITY;
    let best: SizeSearchResult = { quality: MIN_QUALITY, scale, bytes: floor };
    const ceiling = await encode(MAX_QUALITY, scale);
    if (ceiling <= maxBytes) return { quality: MAX_QUALITY, scale, bytes: ceiling };
    for (let step = 0; step < 10; step += 1) {
      const quality = (low + high) / 2;
      const bytes = await encode(quality, scale);
      if (bytes <= maxBytes) {
        best = { quality, scale, bytes };
        low = quality;
      } else {
        high = quality;
      }
    }
    return best;
  };

  const full = await bestQuality(1);
  if (full && full.bytes >= minBytes) return full;

  if (full && minBytes > 0 && full.bytes < minBytes) {
    let scale = 1;
    let grown = full;
    for (let step = 0; step < 8; step += 1) {
      scale = Math.min(2.4, scale * 1.12);
      const bytes = await encode(MAX_QUALITY, scale);
      if (bytes <= maxBytes) grown = { quality: MAX_QUALITY, scale, bytes };
      if (bytes >= minBytes && bytes <= maxBytes) return { quality: MAX_QUALITY, scale, bytes };
      if (bytes > maxBytes) break;
    }
    return grown;
  }

  let low = 0.15;
  let high = 1;
  let best: SizeSearchResult | null = null;
  for (let step = 0; step < 10; step += 1) {
    const scale = (low + high) / 2;
    const candidate = await bestQuality(scale);
    if (candidate) {
      best = candidate;
      low = scale;
    } else {
      high = scale;
    }
  }

  if (best && best.bytes <= maxBytes) return best;
  throw new Error('This image could not be brought under the target size. Try a smaller pixel size.');
}
