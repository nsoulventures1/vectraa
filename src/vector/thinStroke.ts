import { deltaERgb, luminance, rgbToHsv, type Rgb } from './color';
import { extractComponents } from './primitives';

/**
 * Fold gradient steps of one hue into a single ink, and drop the pale halo
 * where an ink was mixed with the paper. A pale pixel is kept only when it
 * closes a gap in a thin stroke or is itself that stroke. It is never added
 * onto a thick ring, which is what made the ring grow into the wave.
 */
export function refineLogoLabels(labels: Int16Array, palette: Rgb[], background: Rgb, width: number, height: number, preserveDistinctFills = false): void {
  if (!palette.length) return;
  const counts = countLabels(labels, palette.length);
  const parent = palette.map((_, index) => index);

  for (let i = 0; i < palette.length; i += 1) {
    if (!counts[i] || isPaperBlend(palette[i], palette, background, i)) continue;
    for (let j = i + 1; j < palette.length; j += 1) {
      if (!counts[j] || isPaperBlend(palette[j], palette, background, j)) continue;
      if (!sameInkFamily(palette[i], palette[j])) continue;
      // Describe drawings are already flat fills. Neighbouring hill oranges are
      // separate layers, not JPEG steps of one ink.
      if (preserveDistinctFills && deltaERgb(palette[i], palette[j]) >= 10 && rgbToHsv(palette[i]).s >= 0.35 && rgbToHsv(palette[j]).s >= 0.35) continue;
      if (deltaERgb(palette[i], palette[j]) >= 28 && contactFraction(labels, width, height, counts[i] <= counts[j] ? i : j, counts[i] <= counts[j] ? j : i) < 0.14) continue;
      union(parent, counts, i, j);
    }
  }

  const canonical = palette.map((_, index) => {
    const root = find(parent, index);
    let best = root;
    for (let other = 0; other < palette.length; other += 1) {
      if (find(parent, other) === root && counts[other] > counts[best]) best = other;
    }
    return best;
  });

  const fringeHost = new Int16Array(palette.length).fill(-1);
  for (let index = 0; index < palette.length; index += 1) {
    if (!counts[index] || canonical[index] !== index) continue;
    const host = paperBlendHost(palette[index], palette, canonical, background, index);
    // A pale hill band is a real fill. Only a small halo should be folded away.
    if (host >= 0 && !(preserveDistinctFills && counts[index] > 400)) fringeHost[index] = host;
  }

  const keep = fringeKeepMask(labels, width, height, fringeHost, counts, palette, background);
  for (let index = 0; index < labels.length; index += 1) {
    const label = labels[index];
    if (label < 0) continue;
    const root = canonical[label];
    const host = fringeHost[root];
    if (host >= 0) labels[index] = keep[index] ? host : -1;
    else labels[index] = root;
  }
  majorityClean(labels, width, height);
}

function fringeKeepMask(
  labels: Int16Array,
  width: number,
  height: number,
  fringeHost: Int16Array,
  counts: Int32Array,
  palette: Rgb[],
  background: Rgb,
): Uint8Array {
  const keep = new Uint8Array(labels.length);
  for (let label = 0; label < fringeHost.length; label += 1) {
    const host = fringeHost[label];
    if (host < 0 || !counts[label]) continue;
    const mask = new Uint8Array(labels.length);
    for (let index = 0; index < labels.length; index += 1) if (labels[index] === label) mask[index] = 1;
    const { components } = extractComponents(mask, width, height);
    const thinBody = new Uint8Array(labels.length);
    for (const component of components) {
      const span = Math.max(component.maxX - component.minX + 1, component.maxY - component.minY + 1, 1);
      const thickness = component.area / span;
      if (thickness > 3.6 || span < 8) continue;
      let touchingHost = 0;
      for (const pixel of component.pixels) {
        const x = pixel % width;
        const y = Math.floor(pixel / width);
        if (touches(labels, width, height, x, y, host, 2)) touchingHost += 1;
      }
      // A halo wrapped around the ring touches the host almost everywhere.
      // A detached hairline does not, so the whole thin body is the stroke.
      if (touchingHost / component.area > 0.55) continue;
      // A pale closed wash around a stamp is lighting, not the detached hairline this keep is for.
      const wash = rgbToHsv(palette[label]);
      if (wash.s < 0.22 && luminance(palette[label]) > 150 && luminance(palette[label]) > luminance(background) - 80) continue;
      for (const pixel of component.pixels) thinBody[pixel] = 1;
    }
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const index = y * width + x;
        if (labels[index] !== label) continue;
        if (thinBody[index] || fringePlacement(labels, width, height, x, y, host) === 'keep') keep[index] = 1;
      }
    }
  }
  return keep;
}

/** Gap or tip of a thin stroke, rather than a side halo on a thick shape. */
function fringePlacement(labels: Int16Array, width: number, height: number, x: number, y: number, host: number): 'keep' | 'drop' {
  const samples: Array<{ x: number; y: number }> = [];
  for (let dy = -4; dy <= 4; dy += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      if (dx * dx + dy * dy > 18) continue;
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
      if (labels[ny * width + nx] === host) samples.push({ x: nx + 0.5, y: ny + 0.5 });
    }
  }
  if (samples.length < 2) return 'drop';
  let sxx = 0;
  let syy = 0;
  let sxy = 0;
  let mx = 0;
  let my = 0;
  for (const sample of samples) {
    mx += sample.x;
    my += sample.y;
  }
  mx /= samples.length;
  my /= samples.length;
  for (const sample of samples) {
    const dx = sample.x - mx;
    const dy = sample.y - my;
    sxx += dx * dx;
    syy += dy * dy;
    sxy += dx * dy;
  }
  const angle = 0.5 * Math.atan2(2 * sxy, sxx - syy);
  const ax = Math.cos(angle);
  const ay = Math.sin(angle);
  const ox = x + 0.5 - mx;
  const oy = y + 0.5 - my;
  const perpendicular = Math.abs(ox * ay - oy * ax);
  let positive = 0;
  let negative = 0;
  for (const sample of samples) {
    const projection = (sample.x - (x + 0.5)) * ax + (sample.y - (y + 0.5)) * ay;
    if (projection > 0.9) positive += 1;
    else if (projection < -0.9) negative += 1;
  }
  if (positive > 0 && negative > 0 && perpendicular <= 1.15) return 'keep';
  return 'drop';
}

/**
 * Join a one-pixel break in a hairline. A gap between two thick strokes, such
 * as the paper channel in a double ring, is left open. Longer gaps in a
 * hairline are rebuilt as a ribbon.
 */
export function repairThinMask(mask: Uint8Array, width: number, height: number): void {
  for (let pass = 0; pass < 2; pass += 1) {
    const copy = mask.slice();
    for (let y = 1; y < height - 1; y += 1) {
      for (let x = 1; x < width - 1; x += 1) {
        const index = y * width + x;
        if (copy[index]) continue;
        const left = copy[index - 1];
        const right = copy[index + 1];
        const up = copy[index - width];
        const down = copy[index + width];
        if (left && right && hairlineAt(copy, width, height, x - 1, y, 0, 1) && hairlineAt(copy, width, height, x + 1, y, 0, 1)) mask[index] = 1;
        else if (up && down && hairlineAt(copy, width, height, x, y - 1, 1, 0) && hairlineAt(copy, width, height, x, y + 1, 1, 0)) mask[index] = 1;
        else if (copy[index - width - 1] && copy[index + width + 1] && !left && !right && !up && !down
          && hairlineAt(copy, width, height, x - 1, y - 1, 1, -1) && hairlineAt(copy, width, height, x + 1, y + 1, 1, -1)) mask[index + 1] = 1;
        else if (copy[index - width + 1] && copy[index + width - 1] && !left && !right && !up && !down
          && hairlineAt(copy, width, height, x + 1, y - 1, 1, 1) && hairlineAt(copy, width, height, x - 1, y + 1, 1, 1)) mask[index] = 1;
      }
    }
  }
}

/** True when the ink through this pixel is only a few pixels thick along (dx, dy). */
function hairlineAt(mask: Uint8Array, width: number, height: number, x: number, y: number, dx: number, dy: number): boolean {
  let count = 1;
  for (const sign of [-1, 1]) {
    for (let step = 1; step <= 6; step += 1) {
      const nx = x + dx * sign * step;
      const ny = y + dy * sign * step;
      if (nx < 0 || ny < 0 || nx >= width || ny >= height || !mask[ny * width + nx]) break;
      count += 1;
    }
  }
  return count <= 3;
}

export function removeSpecklesKeepingStrokes(mask: Uint8Array, width: number, height: number, minimum: number): void {
  const { components } = extractComponents(mask, width, height);
  for (const component of components) {
    const span = Math.max(component.maxX - component.minX + 1, component.maxY - component.minY + 1, 1);
    const thin = span >= 8 && component.area / span <= 4.2;
    if (component.area >= minimum || thin) continue;
    for (const pixel of component.pixels) mask[pixel] = 0;
  }
}

/**
 * Drop photo dust: a component that is tiny for this canvas and sits away from
 * the artwork. The star, a TM, and a notch touching a letter are close to a
 * larger mass, so they stay.
 */
export function removeDistantSpeckles(mask: Uint8Array, width: number, height: number): void {
  const { components } = extractComponents(mask, width, height);
  if (components.length < 2) return;
  const tiny = Math.max(18, Math.round(width * height * 0.00012));
  // A pixel or two of contact keeps a serif or a notch. A wider paper gap is dust.
  const far = 2;
  const seeds = components.filter((component) => !isTinySpeck(component, tiny));
  if (!seeds.length) return;
  const distance = new Int16Array(mask.length);
  distance.fill(-1);
  const queue = new Int32Array(mask.length);
  let head = 0;
  let tail = 0;
  for (const seed of seeds) {
    for (const pixel of seed.pixels) {
      if (distance[pixel] !== -1) continue;
      distance[pixel] = 0;
      queue[tail++] = pixel;
    }
  }
  while (head < tail) {
    const index = queue[head++];
    if (distance[index] >= far) continue;
    const x = index % width;
    const y = Math.floor(index / width);
    const neighbors = [index - 1, index + 1, index - width, index + width];
    const xs = [x - 1, x + 1, x, x];
    const ys = [y, y, y - 1, y + 1];
    for (let side = 0; side < 4; side += 1) {
      const nx = xs[side];
      const ny = ys[side];
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
      const next = neighbors[side];
      if (distance[next] !== -1) continue;
      distance[next] = distance[index] + 1;
      queue[tail++] = next;
    }
  }
  for (const component of components) {
    if (!isTinySpeck(component, tiny)) continue;
    let nearArtwork = false;
    for (const pixel of component.pixels) {
      if (distance[pixel] !== -1 && distance[pixel] <= far) {
        nearArtwork = true;
        break;
      }
    }
    if (nearArtwork) continue;
    for (const pixel of component.pixels) mask[pixel] = 0;
  }
}

function isTinySpeck(component: { pixels: number[]; minX: number; minY: number; maxX: number; maxY: number; area: number }, tiny: number): boolean {
  if (component.area > tiny) return false;
  const span = Math.max(component.maxX - component.minX + 1, component.maxY - component.minY + 1, 1);
  const thickness = component.area / span;
  // Hairline fragments are chained back into a stroke later. Dust is rounder.
  if (span >= 8 && thickness <= 4.2) return false;
  if (thickness <= 3.4 && component.area >= 2 && component.area <= 80) return false;
  return true;
}

interface ChainPoint {
  x: number;
  y: number;
}

export interface ThinChain {
  points: ChainPoint[];
  widths: number[];
}

/**
 * Rebuild a hairline that thresholding left as a chain of dots. The ribbon is
 * drawn from the dot centres, so it never absorbs a neighbouring thick ring.
 */
export function liftThinChains(mask: Uint8Array, width: number, height: number): ThinChain[] {
  const { components } = extractComponents(mask, width, height);
  const thick = new Uint8Array(mask.length);
  for (const component of components) {
    const span = Math.max(component.maxX - component.minX + 1, component.maxY - component.minY + 1, 1);
    if (component.area / span <= 5.5) continue;
    for (const pixel of component.pixels) thick[pixel] = 1;
  }

  const pieces = components.flatMap((component) => {
    const span = Math.max(component.maxX - component.minX + 1, component.maxY - component.minY + 1, 1);
    const thickness = component.area / span;
    if (thickness > 3.4 || component.area < 2 || component.area > 80) return [];
    let sx = 0;
    let sy = 0;
    let nearThick = false;
    for (const pixel of component.pixels) {
      sx += pixel % width;
      sy += Math.floor(pixel / width);
      if (!nearThick && near(thick, width, height, pixel % width, Math.floor(pixel / width), 4)) nearThick = true;
    }
    if (nearThick) return [];
    return [{ x: sx / component.area, y: sy / component.area, area: component.area, pixels: component.pixels }];
  });
  if (pieces.length < 5) return [];

  const unused = new Set(pieces);
  const chains: typeof pieces[] = [];
  while (unused.size) {
    let start = unused.values().next().value;
    if (!start) break;
    for (const piece of unused) {
      if (neighbourCount(pieces, piece) < neighbourCount(pieces, start)) start = piece;
    }
    unused.delete(start);
    const chain = [start];
    while (unused.size) {
      const tail = chain[chain.length - 1];
      let best: (typeof pieces)[number] | null = null;
      let bestDistance = 16;
      for (const piece of unused) {
        const distance = Math.hypot(piece.x - tail.x, piece.y - tail.y);
        if (distance >= bestDistance) continue;
        if (chain.length >= 2) {
          const prev = chain[chain.length - 2];
          const forward = (tail.x - prev.x) * (piece.x - tail.x) + (tail.y - prev.y) * (piece.y - tail.y);
          if (forward <= 0) continue;
        }
        best = piece;
        bestDistance = distance;
      }
      if (!best) break;
      chain.push(best);
      unused.delete(best);
    }
    const span = Math.hypot(chain[0].x - chain[chain.length - 1].x, chain[0].y - chain[chain.length - 1].y);
    if (chain.length >= 6 && span >= 48) chains.push(chain);
  }

  const lifted: ThinChain[] = [];
  for (const chain of chains) {
    for (const piece of chain) for (const pixel of piece.pixels) mask[pixel] = 0;
    const headArea = average(chain.slice(0, Math.max(1, Math.ceil(chain.length * 0.18))).map((piece) => piece.area));
    const tailArea = average(chain.slice(-Math.max(1, Math.ceil(chain.length * 0.18))).map((piece) => piece.area));
    const ordered = headArea < tailArea ? chain.slice().reverse() : chain;
    const smoothed = resample(smooth(ordered.map((piece) => ({ x: piece.x, y: piece.y }))));
    if (smoothed.length >= 2) {
      const last = smoothed[smoothed.length - 1];
      const prev = smoothed[smoothed.length - 2];
      const dx = last.x - prev.x;
      const dy = last.y - prev.y;
      const length = Math.hypot(dx, dy) || 1;
      smoothed.push({ x: last.x + (dx / length) * 18, y: last.y + (dy / length) * 18 });
    }
    const base = Math.max(1.6, median(ordered.map((piece) => Math.sqrt(piece.area))) * 1.15);
    lifted.push({
      points: smoothed,
      widths: smoothed.map((_, index) => {
        const t = index / Math.max(1, smoothed.length - 1);
        return t < 0.8 ? base : Math.max(0, base * (1 - (t - 0.8) / 0.2));
      }),
    });
  }
  return lifted;
}

export function renderTaperedRibbon(points: ChainPoint[], widths: number[], color: string): string {
  if (points.length < 2) return '';
  const left: ChainPoint[] = [];
  const right: ChainPoint[] = [];
  for (let index = 0; index < points.length; index += 1) {
    const prev = points[Math.max(0, index - 1)];
    const next = points[Math.min(points.length - 1, index + 1)];
    let dx = next.x - prev.x;
    let dy = next.y - prev.y;
    const length = Math.hypot(dx, dy) || 1;
    dx /= length;
    dy /= length;
    const half = widths[index] / 2;
    left.push({ x: points[index].x - dy * half, y: points[index].y + dx * half });
    right.push({ x: points[index].x + dy * half, y: points[index].y - dx * half });
  }
  const outline = [...left, ...right.reverse()];
  const command = outline.map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(2)} ${point.y.toFixed(2)}`).join(' ');
  return `<path fill="${color}" d="${command} Z"/>`;
}

function neighbourCount(pieces: Array<{ x: number; y: number }>, piece: { x: number; y: number }): number {
  let count = 0;
  for (const other of pieces) if (other !== piece && Math.hypot(other.x - piece.x, other.y - piece.y) < 16) count += 1;
  return count;
}

function average(values: number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / Math.max(1, values.length);
}

function median(values: number[]): number {
  const sorted = values.slice().sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? 2;
}

function smooth(points: ChainPoint[]): ChainPoint[] {
  let current = points.map((point) => ({ ...point }));
  for (let pass = 0; pass < 3; pass += 1) {
    if (current.length < 3) break;
    const next = [current[0]];
    for (let index = 1; index < current.length - 1; index += 1) {
      next.push({
        x: current[index - 1].x * 0.2 + current[index].x * 0.6 + current[index + 1].x * 0.2,
        y: current[index - 1].y * 0.2 + current[index].y * 0.6 + current[index + 1].y * 0.2,
      });
    }
    next.push(current[current.length - 1]);
    current = next;
  }
  return current;
}

function resample(points: ChainPoint[]): ChainPoint[] {
  if (points.length < 2) return points;
  const out = [points[0]];
  let carried = 0;
  const spacing = 16;
  for (let index = 1; index < points.length; index += 1) {
    const from = points[index - 1];
    const to = points[index];
    const segment = Math.hypot(to.x - from.x, to.y - from.y);
    if (segment < 1e-6) continue;
    let walked = 0;
    while (carried + (segment - walked) >= spacing) {
      const need = spacing - carried;
      walked += need;
      const t = walked / segment;
      out.push({ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t });
      carried = 0;
    }
    carried += segment - walked;
  }
  const last = points[points.length - 1];
  if (Math.hypot(last.x - out[out.length - 1].x, last.y - out[out.length - 1].y) > 2) out.push(last);
  return out;
}

function near(mask: Uint8Array, width: number, height: number, x: number, y: number, radius: number): boolean {
  for (let dy = -radius; dy <= radius; dy += 1) {
    for (let dx = -radius; dx <= radius; dx += 1) {
      if (dx * dx + dy * dy > radius * radius) continue;
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
      if (mask[ny * width + nx]) return true;
    }
  }
  return false;
}

function majorityClean(labels: Int16Array, width: number, height: number): void {
  for (let pass = 0; pass < 2; pass += 1) {
    const copy = Int16Array.from(labels);
    for (let y = 1; y < height - 1; y += 1) {
      for (let x = 1; x < width - 1; x += 1) {
        const index = y * width + x;
        if (copy[index] < 0) continue;
        const votes = new Map<number, number>();
        for (let dy = -1; dy <= 1; dy += 1) {
          for (let dx = -1; dx <= 1; dx += 1) {
            if (!dx && !dy) continue;
            const label = copy[(y + dy) * width + x + dx];
            if (label < 0) continue;
            votes.set(label, (votes.get(label) ?? 0) + 1);
          }
        }
        let winner = copy[index];
        let best = 0;
        for (const [label, count] of votes) if (count > best) {
          best = count;
          winner = label;
        }
        if (best >= 5) labels[index] = winner;
      }
    }
  }
}

function isPaperBlend(color: Rgb, palette: Rgb[], background: Rgb, selfIndex: number): boolean {
  return paperBlendHost(color, palette, palette.map((_, index) => index), background, selfIndex) >= 0;
}

function paperBlendHost(color: Rgb, palette: Rgb[], canonical: number[], background: Rgb, selfIndex: number): number {
  let host = -1;
  let hostDistance = Infinity;
  for (let index = 0; index < palette.length; index += 1) {
    if (index === selfIndex || canonical[index] !== index) continue;
    if (!liesBetween(color, palette[index], background, 18)) continue;
    if (luminance(color) <= luminance(palette[index]) + 6) continue;
    const distance = deltaERgb(color, palette[index]);
    if (distance < hostDistance) {
      hostDistance = distance;
      host = index;
    }
  }
  return host;
}

function sameInkFamily(a: Rgb, b: Rgb): boolean {
  const left = rgbToHsv(a);
  const right = rgbToHsv(b);
  if (left.s < 0.22 || right.s < 0.22) return deltaERgb(a, b) < 9;
  const hue = Math.min(Math.abs(left.h - right.h), 360 - Math.abs(left.h - right.h));
  return hue < 20 && deltaERgb(a, b) < 42;
}

function liesBetween(color: Rgb, a: Rgb, b: Rgb, maxDistance: number): boolean {
  const ab = { r: b.r - a.r, g: b.g - a.g, b: b.b - a.b };
  const length = ab.r * ab.r + ab.g * ab.g + ab.b * ab.b;
  if (length < 1) return false;
  const t = ((color.r - a.r) * ab.r + (color.g - a.g) * ab.g + (color.b - a.b) * ab.b) / length;
  if (t <= 0.12 || t >= 0.9) return false;
  return Math.hypot(color.r - (a.r + ab.r * t), color.g - (a.g + ab.g * t), color.b - (a.b + ab.b * t)) <= maxDistance;
}

function contactFraction(labels: Int16Array, width: number, height: number, smaller: number, other: number): number {
  let touch = 0;
  let total = 0;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (labels[y * width + x] !== smaller) continue;
      total += 1;
      if (touches(labels, width, height, x, y, other, 1)) touch += 1;
    }
  }
  return total ? touch / total : 0;
}

function touches(labels: Int16Array, width: number, height: number, x: number, y: number, label: number, radius: number): boolean {
  for (let dy = -radius; dy <= radius; dy += 1) {
    for (let dx = -radius; dx <= radius; dx += 1) {
      if (!dx && !dy) continue;
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
      if (labels[ny * width + nx] === label) return true;
    }
  }
  return false;
}

function countLabels(labels: Int16Array, size: number): Int32Array {
  const counts = new Int32Array(size);
  for (const label of labels) if (label >= 0 && label < size) counts[label] += 1;
  return counts;
}

function union(parent: number[], counts: Int32Array, a: number, b: number): void {
  const ra = find(parent, a);
  const rb = find(parent, b);
  if (ra === rb) return;
  if (counts[ra] >= counts[rb]) parent[rb] = ra;
  else parent[ra] = rb;
}

function find(parent: number[], index: number): number {
  let cursor = index;
  while (parent[cursor] !== cursor) cursor = parent[cursor];
  return cursor;
}
