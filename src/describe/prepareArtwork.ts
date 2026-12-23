import { asksForSetting } from './prompt';
import type { DescribeStyle } from './styles';

export type Raster = {
  data: Uint8ClampedArray;
  width: number;
  height: number;
};

const BLANK_FRACTION = 0.004;

/** True when the drawing is essentially an empty white canvas. */
export function isBlankArtwork(raster: Raster): boolean {
  let ink = 0;
  const pixels = raster.width * raster.height;
  for (let i = 0; i < raster.data.length; i += 4) {
    if (!isNearWhite(raster.data[i], raster.data[i + 1], raster.data[i + 2])) ink += 1;
  }
  return pixels === 0 || ink / pixels < BLANK_FRACTION;
}

/**
 * Flatten a generated drawing so the tracer sees solid ink on white.
 * Line art becomes pure black and white. Other styles snap to a small palette.
 */
export function flattenDescribedRaster(raster: Raster, style: DescribeStyle): Raster {
  const source = new Uint8ClampedArray(raster.data);
  const data = new Uint8ClampedArray(raster.data);
  if (style === 'line-art') {
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 16) continue;
      const dark = luminance(data[i], data[i + 1], data[i + 2]) < 168;
      const value = dark ? 16 : 255;
      data[i] = value;
      data[i + 1] = value;
      data[i + 2] = value;
      data[i + 3] = 255;
    }
    return { data, width: raster.width, height: raster.height };
  }

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 16) continue;
    if (isNearWhite(data[i], data[i + 1], data[i + 2])) {
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
    }
    data[i + 3] = 255;
  }
  const steam = style !== 'stamp' ? keepPaleSubjectFills(data, raster.width, raster.height) : null;
  const palette = foldInkBlends(buildPalette(data, style === 'stamp' ? 6 : style === 'logo' ? 10 : 6, style === 'logo' ? 18 : style === 'stamp' ? 22 : 28));
  if (palette.length === 0) return { data, width: raster.width, height: raster.height };
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 16) continue;
    if (data[i] === 255 && data[i + 1] === 255 && data[i + 2] === 255) continue;
    const snapped = nearest(palette, data[i], data[i + 1], data[i + 2]);
    data[i] = snapped[0];
    data[i + 1] = snapped[1];
    data[i + 2] = snapped[2];
    if (snapped[0] === 255 && snapped[1] === 255 && snapped[2] === 255) data[i + 3] = 255;
  }
  // A cream rim is close to the darkened steam colour, so the snap can paint the
  // rim blue. Paper-pale pixels that were not steam stay white.
  if (steam) {
    for (let pixel = 0; pixel < steam.length; pixel += 1) {
      if (steam[pixel]) continue;
      const i = pixel * 4;
      const max = Math.max(source[i], source[i + 1], source[i + 2]);
      const min = Math.min(source[i], source[i + 1], source[i + 2]);
      if (luminance(source[i], source[i + 1], source[i + 2]) < 228 || max - min >= 28) continue;
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
    }
  }
  foldDarkFringe(data);
  foldOutlineFringe(data, raster.width, raster.height);
  if (style === 'stamp') {
    solidifyStampInk(data);
  } else {
    restoreThinDarkStrokes(data, source, raster.width, raster.height);
    if (style === 'icon' && mostlyGrayIcon(data)) {
      darkenIconHairlines(data, raster.width, raster.height);
      thickenThinDarkStrokes(data, raster.width, raster.height);
      closeIconStrokeGaps(data, raster.width, raster.height);
      joinIconStrokeEnds(data, raster.width, raster.height);
    } else if (style === 'icon') {
      thickenThinDarkStrokes(data, raster.width, raster.height);
    }
  }
  return { data, width: raster.width, height: raster.height };
}

/**
 * Pale steam and other light subject fills sit close to the paper, so the
 * tracer drops them. Darken only those tinted fills. White rims stay white.
 */
function keepPaleSubjectFills(data: Uint8ClampedArray, width: number, height: number): Uint8Array {
  const source = new Uint8ClampedArray(data);
  const steam = new Uint8Array(width * height);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const i = (y * width + x) * 4;
      if (source[i + 3] < 16) continue;
      const max = Math.max(source[i], source[i + 1], source[i + 2]);
      const min = Math.min(source[i], source[i + 1], source[i + 2]);
      const lum = luminance(source[i], source[i + 1], source[i + 2]);
      if (lum <= 214 || lum >= 252 || max - min < 8) continue;
      // Steam is a cool pale wisp. A cream cup rim is warm and should stay pale.
      if (source[i + 2] < source[i] || source[i + 1] < source[i]) continue;
      // A pale fringe on a dark edge is not steam. Darkening it snaps the fringe
      // to a nearby brand colour, and a white cup rim turns blue.
      let touchesInk = false;
      for (let dy = -3; dy <= 3 && !touchesInk; dy += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const xx = x + dx;
          const yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= width || yy >= height) continue;
          const j = (yy * width + xx) * 4;
          if (luminance(source[j], source[j + 1], source[j + 2]) < 90) touchesInk = true;
        }
      }
      if (touchesInk) continue;
      data[i] = Math.round(source[i] * 0.70);
      data[i + 1] = Math.round(source[i + 1] * 0.76);
      data[i + 2] = Math.round(source[i + 2] * 0.78);
      steam[y * width + x] = 1;
    }
  }
  return steam;
}

/**
 * Palette snapping drops the gray rim of a thin stroke, so antennae and wing
 * veins come out thinner than the drawing. Put back a white pixel that still
 * belongs to that stroke.
 */
function restoreThinDarkStrokes(data: Uint8ClampedArray, source: Uint8ClampedArray, width: number, height: number): void {
  const host = dominantDarkInk(data);
  if (!host) return;
  const dark = new Uint8Array(width * height);
  for (let pixel = 0; pixel < dark.length; pixel += 1) {
    const i = pixel * 4;
    if (data[i + 3] >= 16 && luminance(data[i], data[i + 1], data[i + 2]) < 55) dark[pixel] = 1;
  }
  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const pixel = y * width + x;
      const i = pixel * 4;
      // Only pale pixels. A colour fill can be dark in luminance and must stay.
      if (Math.min(data[i], data[i + 1], data[i + 2]) < 200) continue;
      if (luminance(source[i], source[i + 1], source[i + 2]) >= 150) continue;
      let touches = false;
      let sourceDark = 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] as const) {
        const neighbor = (y + dy) * width + (x + dx);
        if (dark[neighbor]) touches = true;
        const j = neighbor * 4;
        if (luminance(source[j], source[j + 1], source[j + 2]) < 150) sourceDark += 1;
      }
      // A lone dark speck is noise. A stroke pixel has dark neighbours in the drawing.
      if (!touches && sourceDark < 2) continue;
      data[i] = host[0];
      data[i + 1] = host[1];
      data[i + 2] = host[2];
    }
  }
}

/** A bicycle is almost all gray ink. A coloured icon should keep its own shades. */
function mostlyGrayIcon(data: Uint8ClampedArray): boolean {
  let ink = 0;
  let gray = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 16) continue;
    if (data[i] > 245 && data[i + 1] > 245 && data[i + 2] > 245) continue;
    ink += 1;
    const max = Math.max(data[i], data[i + 1], data[i + 2]);
    const min = Math.min(data[i], data[i + 1], data[i + 2]);
    const sat = max === 0 ? 0 : (max - min) / max;
    if (sat < 0.22) gray += 1;
  }
  return ink > 0 && gray / ink >= 0.9;
}

/**
 * Bicycle spokes and other hairlines are often a mid gray. The illustration
 * tracer drops those thin pale strokes, so the gaps between spokes break up.
 * Darken only the hairline, and leave broad gray fills alone.
 */
function darkenIconHairlines(data: Uint8ClampedArray, width: number, height: number): void {
  const host = iconInkHost(data);
  if (!host) return;
  const stroke = new Uint8Array(width * height);
  for (let pixel = 0; pixel < stroke.length; pixel += 1) {
    const i = pixel * 4;
    if (data[i + 3] < 16) continue;
    const max = Math.max(data[i], data[i + 1], data[i + 2]);
    const min = Math.min(data[i], data[i + 1], data[i + 2]);
    const sat = max === 0 ? 0 : (max - min) / max;
    const lum = luminance(data[i], data[i + 1], data[i + 2]);
    if (sat < 0.2 && lum >= 70 && lum <= 200) stroke[pixel] = 1;
  }
  for (let y = 2; y < height - 2; y += 1) {
    for (let x = 2; x < width - 2; x += 1) {
      const pixel = y * width + x;
      if (!stroke[pixel]) continue;
      let neighbors = 0;
      for (let dy = -2; dy <= 2; dy += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (stroke[pixel + dy * width + dx]) neighbors += 1;
        }
      }
      // A spoke is a thin run. A gray panel fills most of the neighbourhood.
      if (neighbors > 14) continue;
      const i = pixel * 4;
      data[i] = host[0];
      data[i + 1] = host[1];
      data[i + 2] = host[2];
    }
  }
}

/**
 * A spoke can reach the rim in the drawing and still leave a one-pixel break
 * after tracing. Close a short gap only when ink continues on both sides, so
 * the white openings between spokes stay open.
 */
function closeIconStrokeGaps(data: Uint8ClampedArray, width: number, height: number): void {
  const host = iconInkHost(data);
  if (!host) return;
  const dark = new Uint8Array(width * height);
  for (let pixel = 0; pixel < dark.length; pixel += 1) {
    const i = pixel * 4;
    if (data[i + 3] >= 16 && luminance(data[i], data[i + 1], data[i + 2]) < 80) dark[pixel] = 1;
  }
  const fill: number[] = [];
  for (let y = 2; y < height - 2; y += 1) {
    for (let x = 2; x < width - 2; x += 1) {
      const pixel = y * width + x;
      if (dark[pixel]) continue;
      const i = pixel * 4;
      if (luminance(data[i], data[i + 1], data[i + 2]) < 180) continue;
      const horizontal = (dark[pixel - 1] || dark[pixel - 2]) && (dark[pixel + 1] || dark[pixel + 2]);
      const vertical = (dark[pixel - width] || dark[pixel - width * 2]) && (dark[pixel + width] || dark[pixel + width * 2]);
      // Spokes meet the rim on a diagonal, so a horizontal check misses that gap.
      const diag = (dark[pixel - width - 1] || dark[pixel - width * 2 - 2]) && (dark[pixel + width + 1] || dark[pixel + width * 2 + 2]);
      const other = (dark[pixel - width + 1] || dark[pixel - width * 2 + 2]) && (dark[pixel + width - 1] || dark[pixel + width * 2 - 2]);
      if (!horizontal && !vertical && !diag && !other) continue;
      fill.push(pixel);
    }
  }
  for (const pixel of fill) {
    const i = pixel * 4;
    data[i] = host[0];
    data[i + 1] = host[1];
    data[i + 2] = host[2];
  }
}

/**
 * A spoke can stop a few pixels short of the rim. Walk out from the spoke end
 * and fill the gap only when a thicker stroke is waiting on the same line.
 */
function joinIconStrokeEnds(data: Uint8ClampedArray, width: number, height: number): void {
  const host = iconInkHost(data);
  if (!host) return;
  const dark = new Uint8Array(width * height);
  for (let pixel = 0; pixel < dark.length; pixel += 1) {
    const i = pixel * 4;
    if (data[i + 3] >= 16 && luminance(data[i], data[i + 1], data[i + 2]) < 80) dark[pixel] = 1;
  }
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] as const;
  const fills: number[] = [];
  for (let y = 3; y < height - 3; y += 1) {
    for (let x = 3; x < width - 3; x += 1) {
      const pixel = y * width + x;
      if (!dark[pixel]) continue;
      let neighbors = 0;
      for (const [dx, dy] of dirs) {
        if (dark[(y + dy) * width + (x + dx)]) neighbors += 1;
      }
      if (neighbors === 0 || neighbors > 3) continue;
      for (const [dx, dy] of dirs) {
        if (dark[(y + dy) * width + (x + dx)]) continue;
        if (dark[(y - dy) * width + (x - dx)] === 0) continue;
        const gap: number[] = [];
        let hit = false;
        for (let step = 1; step <= 5; step += 1) {
          const xx = x + dx * step;
          const yy = y + dy * step;
          if (xx < 1 || yy < 1 || xx >= width - 1 || yy >= height - 1) break;
          const next = yy * width + xx;
          if (!dark[next]) {
            gap.push(next);
            continue;
          }
          let mass = 0;
          for (let oy = -1; oy <= 1; oy += 1) {
            for (let ox = -1; ox <= 1; ox += 1) {
              if (dark[(yy + oy) * width + (xx + ox)]) mass += 1;
            }
          }
          hit = mass >= 5;
          break;
        }
        if (hit && gap.length > 0 && gap.length <= 4) fills.push(...gap);
      }
    }
  }
  for (const pixel of fills) {
    const i = pixel * 4;
    data[i] = host[0];
    data[i + 1] = host[1];
    data[i + 2] = host[2];
  }
}

/**
 * Icon spokes and other hairline strokes survive preparation, then the tracer
 * breaks them. One extra pixel of the same ink keeps the stroke continuous.
 */
function thickenThinDarkStrokes(data: Uint8ClampedArray, width: number, height: number): void {
  const host = mostlyGrayIcon(data) ? iconInkHost(data) : dominantDarkInk(data);
  if (!host) return;
  const dark = new Uint8Array(width * height);
  for (let pixel = 0; pixel < dark.length; pixel += 1) {
    const i = pixel * 4;
    if (data[i + 3] >= 16 && luminance(data[i], data[i + 1], data[i + 2]) < 70) dark[pixel] = 1;
  }
  const grow: number[] = [];
  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const pixel = y * width + x;
      if (dark[pixel]) continue;
      const i = pixel * 4;
      if (data[i + 3] < 16) continue;
      if (luminance(data[i], data[i + 1], data[i + 2]) < 180) continue;
      let neighbors = 0;
      if (dark[pixel - 1]) neighbors += 1;
      if (dark[pixel + 1]) neighbors += 1;
      if (dark[pixel - width]) neighbors += 1;
      if (dark[pixel + width]) neighbors += 1;
      if (neighbors === 0) continue;
      // Only grow a thin stroke. A solid fill already has dark pixels on every side.
      const thin = (dark[pixel - 1] && !dark[pixel + 1]) || (dark[pixel + 1] && !dark[pixel - 1])
        || (dark[pixel - width] && !dark[pixel + width]) || (dark[pixel + width] && !dark[pixel - width]);
      if (!thin && neighbors < 2) continue;
      grow.push(pixel);
    }
  }
  for (const pixel of grow) {
    const i = pixel * 4;
    data[i] = host[0];
    data[i + 1] = host[1];
    data[i + 2] = host[2];
  }
}

/**
 * Antialiased edges of one dark outline land as several near-black shades.
 * Tracing each shade separately breaks small dots and pulls the outline into spikes.
 */
function foldDarkFringe(data: Uint8ClampedArray): void {
  const counts = new Map<string, { rgb: [number, number, number]; n: number }>();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 16) continue;
    if (luminance(data[i], data[i + 1], data[i + 2]) >= 55) continue;
    const key = `${data[i]},${data[i + 1]},${data[i + 2]}`;
    const entry = counts.get(key) ?? { rgb: [data[i], data[i + 1], data[i + 2]], n: 0 };
    entry.n += 1;
    counts.set(key, entry);
  }
  const host = [...counts.values()].sort((a, b) => b.n - a.n)[0]?.rgb;
  if (!host) return;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 16) continue;
    if (luminance(data[i], data[i + 1], data[i + 2]) >= 55) continue;
    if (distance([data[i], data[i + 1], data[i + 2]], host) >= 64) continue;
    data[i] = host[0];
    data[i + 1] = host[1];
    data[i + 2] = host[2];
  }
}

/**
 * A one- or two-pixel rim of a fill colour often sits on the dark outline.
 * Tracing that rim draws spikes and broken dots. A real colour patch stays
 * several pixels thick as it leaves the outline, so only the thin rim is folded
 * back into the ink. White dots stay white.
 */
function foldOutlineFringe(data: Uint8ClampedArray, width: number, height: number): void {
  const host = dominantDarkInk(data);
  if (!host) return;
  const source = new Uint8ClampedArray(data);
  const darkAt = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return false;
    const i = (y * width + x) * 4;
    return source[i + 3] >= 16 && luminance(source[i], source[i + 1], source[i + 2]) < 55;
  };
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const i = (y * width + x) * 4;
      if (source[i + 3] < 16) continue;
      if (luminance(source[i], source[i + 1], source[i + 2]) < 55) continue;
      if (source[i] > 250 && source[i + 1] > 250 && source[i + 2] > 250) continue;
      let darkDx = 0;
      let darkDy = 0;
      let touchesDark = false;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] as const) {
        if (!darkAt(x + dx, y + dy)) continue;
        darkDx = dx;
        darkDy = dy;
        touchesDark = true;
        break;
      }
      if (!touchesDark) continue;
      let run = 1;
      for (let step = 1; step <= 4; step += 1) {
        const xx = x - darkDx * step;
        const yy = y - darkDy * step;
        if (xx < 0 || yy < 0 || xx >= width || yy >= height) break;
        const j = (yy * width + xx) * 4;
        if (source[j + 3] < 16) break;
        if (source[j] !== source[i] || source[j + 1] !== source[i + 1] || source[j + 2] !== source[i + 2]) break;
        run += 1;
      }
      if (run > 2) continue;
      data[i] = host[0];
      data[i + 1] = host[1];
      data[i + 2] = host[2];
    }
  }
}

/** Icon frames can sit just above the dark-ink cutoff, so spokes never find a host. */
function iconInkHost(data: Uint8ClampedArray): [number, number, number] | null {
  const dark = dominantDarkInk(data);
  if (dark) return dark;
  const counts = new Map<string, { rgb: [number, number, number]; n: number }>();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 16) continue;
    const max = Math.max(data[i], data[i + 1], data[i + 2]);
    const min = Math.min(data[i], data[i + 1], data[i + 2]);
    const sat = max === 0 ? 0 : (max - min) / max;
    if (sat >= 0.28 || luminance(data[i], data[i + 1], data[i + 2]) >= 96) continue;
    const key = `${data[i]},${data[i + 1]},${data[i + 2]}`;
    const entry = counts.get(key) ?? { rgb: [data[i], data[i + 1], data[i + 2]], n: 0 };
    entry.n += 1;
    counts.set(key, entry);
  }
  return [...counts.values()].sort((a, b) => b.n - a.n)[0]?.rgb ?? null;
}

function dominantDarkInk(data: Uint8ClampedArray): [number, number, number] | null {
  const counts = new Map<string, { rgb: [number, number, number]; n: number }>();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 16) continue;
    if (luminance(data[i], data[i + 1], data[i + 2]) >= 55) continue;
    const key = `${data[i]},${data[i + 1]},${data[i + 2]}`;
    const entry = counts.get(key) ?? { rgb: [data[i], data[i + 1], data[i + 2]], n: 0 };
    entry.n += 1;
    counts.set(key, entry);
  }
  return [...counts.values()].sort((a, b) => b.n - a.n)[0]?.rgb ?? null;
}

/** Stamp drawings often come back with a gray distressed ring. Solid ink traces cleanly. */
function solidifyStampInk(data: Uint8ClampedArray): void {
  const host = dominantDarkInk(data);
  const ink: [number, number, number] = host && luminance(host[0], host[1], host[2]) < 32 ? host : [18, 20, 24];
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 16) continue;
    const max = Math.max(data[i], data[i + 1], data[i + 2]);
    const min = Math.min(data[i], data[i + 1], data[i + 2]);
    const sat = max === 0 ? 0 : (max - min) / max;
    if (sat >= 0.22 || luminance(data[i], data[i + 1], data[i + 2]) >= 120) continue;
    data[i] = ink[0];
    data[i + 1] = ink[1];
    data[i + 2] = ink[2];
  }
}

/**
 * Remove only the white background that touches the image border.
 * White trapped inside the drawing stays opaque so the tracer can fill it.
 * A white body whose outline never closed is restored when it sits between
 * several separate parts of the same object.
 */
export function isolateDescribedBackground(raster: Raster): Raster {
  const { width, height } = raster;
  const data = new Uint8ClampedArray(raster.data);
  const background = borderBackground(data, width, height);
  const paper = new Uint8Array(width * height);
  const ink = new Uint8Array(width * height);
  for (let pixel = 0; pixel < paper.length; pixel += 1) {
    const i = pixel * 4;
    if (data[i + 3] < 16 || isFloodPaper(data[i], data[i + 1], data[i + 2], background)) paper[pixel] = 1;
    else ink[pixel] = 1;
  }

  const exterior = floodFromBorder(ink, width, height);
  const recovered = recoverOpenWhiteBodies(ink, paper, exterior, width, height);

  for (let pixel = 0; pixel < exterior.length; pixel += 1) {
    const i = pixel * 4;
    const keep = !exterior[pixel] || recovered[pixel] === 1;
    if (!keep) {
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
      data[i + 3] = 0;
      continue;
    }
    if (paper[pixel] || (data[i] === 255 && data[i + 1] === 255 && data[i + 2] === 255)) {
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
    }
    data[i + 3] = 255;
  }
  peelBackgroundFringe(data, width, height);
  return { data, width, height };
}

/** Crop away the empty frame so the subject fills the traced image. */
export function cropDescribedRaster(raster: Raster): Raster {
  let minX = raster.width;
  let minY = raster.height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < raster.height; y += 1) {
    for (let x = 0; x < raster.width; x += 1) {
      const i = (y * raster.width + x) * 4;
      if (raster.data[i + 3] < 16) continue;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
  if (maxX < minX || maxY < minY) return raster;
  const pad = Math.max(16, Math.round(Math.max(maxX - minX + 1, maxY - minY + 1) * 0.08));
  const left = Math.max(0, minX - pad);
  const top = Math.max(0, minY - pad);
  const right = Math.min(raster.width - 1, maxX + pad);
  const bottom = Math.min(raster.height - 1, maxY + pad);
  const width = right - left + 1;
  const height = bottom - top + 1;
  if (width === raster.width && height === raster.height) return raster;
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    const source = ((top + y) * raster.width + left) * 4;
    data.set(raster.data.subarray(source, source + width * 4), y * width * 4);
  }
  return { data, width, height };
}

export async function prepareDescribedFile(file: File, style: DescribeStyle, prompt = ''): Promise<{ file: File; blank: boolean; scenery: boolean }> {
  const raster = await decodeRaster(file);
  if (isBlankArtwork(raster)) return { file, blank: true, scenery: false };
  // Stamp rings are closed before the background flood. A dashed ring otherwise
  // leaks, and the white stamp face is cleared with the paper.
  const flattened = style === 'stamp'
    ? flattenDescribedRaster(raster, style)
    : flattenDescribedRaster(isolateDescribedBackground(raster), style);
  const ringed = style === 'stamp' ? closeCenterStampRing(closeStampRings(flattened)) : flattened;
  const isolated = style === 'stamp'
    ? isolateDescribedBackground(ringed)
    : style === 'line-art'
      ? keepLineArtPaper(ringed)
      : ringed;
  const cleaned = prompt ? dropUnrequestedScenery(isolated, style, prompt) : { raster: isolated, scenery: false };
  const cropped = cropDescribedRaster(cleaned.raster);
  const opened = clearDescribedOpenings(cropped);
  const prepared = style === 'stamp' ? closeCenterStampRing(closeStampRings(opened)) : opened;
  const blob = await encodePng(prepared);
  const name = file.name.replace(/\.[^.]+$/, '') + '.png';
  return { file: new File([blob], name, { type: 'image/png' }), blank: false, scenery: cleaned.scenery };
}

type SceneryComponent = {
  pixels: number[];
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  sumX: number;
  sumY: number;
  sat: number;
};

/**
 * When the visitor named only an object, drop detached shapes that read as
 * scenery, a ground band, or a sun. Parts that sit on the object stay.
 * Requested scenery is left alone.
 */
export function dropUnrequestedScenery(raster: Raster, style: DescribeStyle, prompt: string): { raster: Raster; scenery: boolean } {
  if (!prompt || asksForSetting(prompt)) return { raster, scenery: false };
  const { width, height } = raster;
  const components = labelInkComponents(raster);
  if (components.length === 0) return { raster, scenery: false };
  if (components.length === 1) {
    const gap = Math.max(4, Math.round(Math.min(width, height) * 0.012));
    const cleaned = dropDetachedFromSubject(raster, style, gap);
    return { raster: dropSpecksAboveSubject(clearPaleDetachedScenery(cleaned, gap), gap), scenery: false };
  }

  const rings = new Set<number>();
  if (style === 'stamp') {
    components.forEach((component, index) => {
      if (isStampRing(component, width, height)) rings.add(index);
    });
  }

  let seed = -1;
  let seedArea = 0;
  components.forEach((component, index) => {
    if (rings.has(index)) return;
    if (component.pixels.length > seedArea) {
      seed = index;
      seedArea = component.pixels.length;
    }
  });
  if (seed < 0) return { raster, scenery: false };

  const gap = Math.max(4, Math.round(Math.min(width, height) * 0.012));
  const subject = new Set<number>([seed]);
  const scenery = new Set<number>();
  const seedBox = components[seed];
  let subjectMask = maskComponents(components, subject, width, height);

  components.forEach((component, index) => {
    if (index === seed || rings.has(index)) return;
    if (looksLikeDetachedScenery(component, seedBox, width, height, gap, subjectMask)) scenery.add(index);
  });

  let grew = true;
  while (grew) {
    grew = false;
    components.forEach((component, index) => {
      if (subject.has(index) || rings.has(index) || scenery.has(index)) return;
      if (nearSubject(component, subjectMask, width, height, gap)) {
        subject.add(index);
        grew = true;
      }
    });
    if (grew) subjectMask = maskComponents(components, subject, width, height);
  }

  // A short leftover bar or speck beside a lone object is not part of the drawing.
  // Pixel distance matters here: a wide body can stretch the subject box around a
  // leftover that sits beside a narrow neck, even though the leftover never touches.
  components.forEach((component, index) => {
    if (subject.has(index) || rings.has(index) || scenery.has(index)) return;
    if (separatedFromMask(component, subjectMask, width, height, gap) && component.pixels.length < seedArea * 0.12) scenery.add(index);
  });

  if (scenery.size === 0) {
    const detached = dropDetachedFromSubject(raster, style, gap);
    return { raster: dropSpecksAboveSubject(clearPaleDetachedScenery(detached, gap), gap), scenery: false };
  }

  const data = new Uint8ClampedArray(raster.data);
  const clear = (pixel: number) => {
    const i = pixel * 4;
    const transparent = data[i + 3] < 16 || nearbyTransparent(data, width, height, pixel);
    data[i] = 255;
    data[i + 1] = 255;
    data[i + 2] = 255;
    data[i + 3] = transparent ? 0 : 255;
  };
  for (const index of scenery) {
    for (const pixel of components[index].pixels) clear(pixel);
  }

  let cleaned: Raster = { data, width, height };
  cleaned = dropDetachedFromSubject(cleaned, style, gap);
  const keptComponents = labelInkComponents(cleaned);
  const keptSeed = keptComponents.reduce((best, component, index) => (
    component.pixels.length > (keptComponents[best]?.pixels.length ?? 0) ? index : best
  ), 0);
  const kept = keptComponents[keptSeed] ?? boundsOfSubject(subject, components);
  const keptMask = maskComponents(keptComponents, new Set(keptComponents.map((_, index) => index).filter((index) => index === keptSeed)), width, height);
  const remaining = keptComponents.some((component, index) => {
    if (index === keptSeed) return false;
    if (style === 'stamp' && isStampRing(component, width, height)) return false;
    return looksLikeDetachedScenery(component, kept, width, height, gap, keptMask)
      || sitsApartFromSubject(component, kept, gap);
  });
  return { raster: dropSpecksAboveSubject(clearPaleDetachedScenery(cleaned, gap), gap), scenery: remaining };
}

/** Flatten can turn a mountain badge nearly white, so the ink pass no longer sees it. */
function clearPaleDetachedScenery(raster: Raster, gap: number): Raster {
  raster = clearDetachedPaper(raster, gap);
  const components = labelPaleComponents(raster);
  if (components.length < 2) return raster;
  let seed = 0;
  components.forEach((component, index) => {
    if (component.pixels.length > components[seed].pixels.length) seed = index;
  });
  const subject = components[seed];
  const mask = maskComponents(components, new Set([seed]), raster.width, raster.height);
  const data = new Uint8ClampedArray(raster.data);
  let changed = false;
  components.forEach((component, index) => {
    if (index === seed) return;
    if (!separatedFromMask(component, mask, raster.width, raster.height, gap)) return;
    if (!sitsApartFromSubject(component, subject, gap) && !looksLikeDetachedScenery(component, subject, raster.width, raster.height, gap, mask)) return;
    changed = true;
    for (const pixel of component.pixels) {
      const i = pixel * 4;
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
      data[i + 3] = raster.data[i + 3] < 16 || nearbyTransparent(raster.data, raster.width, raster.height, pixel) ? 0 : 255;
    }
  });
  return changed ? { data, width: raster.width, height: raster.height } : raster;
}

function clearDetachedPaper(raster: Raster, gap: number): Raster {
  const { width, height, data } = raster;
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let pixel = 0; pixel < width * height; pixel += 1) {
    const i = pixel * 4;
    if (data[i + 3] < 16 || isNearWhite(data[i], data[i + 1], data[i + 2])) continue;
    const x = pixel % width;
    const y = (pixel / width) | 0;
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }
  if (maxX < 0) return raster;

  const seen = new Uint8Array(width * height);
  const stack: number[] = [];
  const pushPaper = (pixel: number) => {
    if (seen[pixel]) return;
    const i = pixel * 4;
    if (data[i + 3] >= 16) return;
    seen[pixel] = 1;
    stack.push(pixel);
  };
  for (let x = 0; x < width; x += 1) {
    pushPaper(x);
    pushPaper((height - 1) * width + x);
  }
  for (let y = 0; y < height; y += 1) {
    pushPaper(y * width);
    pushPaper(y * width + width - 1);
  }
  while (stack.length) {
    const pixel = stack.pop()!;
    const x = pixel % width;
    const y = (pixel / width) | 0;
    if (x > 0) pushPaper(pixel - 1);
    if (x + 1 < width) pushPaper(pixel + 1);
    if (y > 0) pushPaper(pixel - width);
    if (y + 1 < height) pushPaper(pixel + width);
  }

  const next = new Uint8ClampedArray(data);
  let changed = false;
  for (let start = 0; start < seen.length; start += 1) {
    if (seen[start]) continue;
    const i = start * 4;
    if (data[i + 3] < 16 || !isNearWhite(data[i], data[i + 1], data[i + 2])) {
      seen[start] = 1;
      continue;
    }
    const region: number[] = [];
    const walk = [start];
    seen[start] = 1;
    let outside = 0;
    while (walk.length) {
      const pixel = walk.pop()!;
      region.push(pixel);
      const x = pixel % width;
      const y = (pixel / width) | 0;
      if (x < minX - gap || x > maxX + gap || y < minY - gap || y > maxY + gap) outside += 1;
      for (const neighbor of [pixel - 1, pixel + 1, pixel - width, pixel + width]) {
        if (neighbor < 0 || neighbor >= seen.length || seen[neighbor]) continue;
        const nx = neighbor % width;
        if (Math.abs(nx - x) + Math.abs(((neighbor / width) | 0) - y) !== 1) continue;
        const ni = neighbor * 4;
        if (data[ni + 3] < 16 || !isNearWhite(data[ni], data[ni + 1], data[ni + 2])) continue;
        seen[neighbor] = 1;
        walk.push(neighbor);
      }
    }
    if (region.length < 4 || outside < region.length * 0.6) continue;
    changed = true;
    for (const pixel of region) {
      const pi = pixel * 4;
      next[pi] = 255;
      next[pi + 1] = 255;
      next[pi + 2] = 255;
      next[pi + 3] = 0;
    }
  }
  return changed ? { data: next, width, height } : raster;
}

function labelPaleComponents(raster: Raster): SceneryComponent[] {
  const { width, height, data } = raster;
  const seen = new Uint8Array(width * height);
  const components: SceneryComponent[] = [];
  const marked = (pixel: number) => {
    const i = pixel * 4;
    if (data[i + 3] < 16) return false;
    return !(data[i] >= 252 && data[i + 1] >= 252 && data[i + 2] >= 252);
  };
  for (let start = 0; start < seen.length; start += 1) {
    if (seen[start] || !marked(start)) continue;
    const pixels: number[] = [];
    const stack = [start];
    seen[start] = 1;
    let minX = width;
    let minY = height;
    let maxX = -1;
    let maxY = -1;
    let sumX = 0;
    let sumY = 0;
    let satSum = 0;
    while (stack.length) {
      const pixel = stack.pop()!;
      pixels.push(pixel);
      const x = pixel % width;
      const y = (pixel / width) | 0;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
      sumX += x;
      sumY += y;
      const i = pixel * 4;
      const max = Math.max(data[i], data[i + 1], data[i + 2]);
      const min = Math.min(data[i], data[i + 1], data[i + 2]);
      satSum += max === 0 ? 0 : (max - min) / max;
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (dx === 0 && dy === 0) continue;
          const xx = x + dx;
          const yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= width || yy >= height) continue;
          const next = yy * width + xx;
          if (seen[next] || !marked(next)) continue;
          seen[next] = 1;
          stack.push(next);
        }
      }
    }
    if (pixels.length < 8) continue;
    components.push({ pixels, minX, minY, maxX, maxY, sumX, sumY, sat: satSum / pixels.length });
  }
  return components;
}

function dropDetachedFromSubject(raster: Raster, style: DescribeStyle, gap: number): Raster {
  const components = labelInkComponents(raster);
  if (components.length < 2) return raster;
  let seed = 0;
  components.forEach((component, index) => {
    if (component.pixels.length > components[seed].pixels.length) seed = index;
  });
  const subject = components[seed];
  const mask = maskComponents(components, new Set([seed]), raster.width, raster.height);
  const data = new Uint8ClampedArray(raster.data);
  let changed = false;
  components.forEach((component, index) => {
    if (index === seed) return;
    if (style === 'stamp' && isStampRing(component, raster.width, raster.height)) return;
    if (!separatedFromMask(component, mask, raster.width, raster.height, gap)) return;
    if (!looksLikeDetachedScenery(component, subject, raster.width, raster.height, gap, mask) && !sitsApartFromSubject(component, subject, gap)) return;
    changed = true;
    for (const pixel of component.pixels) {
      const i = pixel * 4;
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
      data[i + 3] = 255;
    }
  });
  return changed ? { data, width: raster.width, height: raster.height } : raster;
}

function dropSpecksAboveSubject(raster: Raster, gap: number): Raster {
  const components = labelInkComponents(raster);
  if (components.length === 0) return raster;
  let seed = 0;
  components.forEach((component, index) => {
    if (component.pixels.length > components[seed].pixels.length) seed = index;
  });
  const cutoff = components[seed].minY - gap;
  const keep = new Uint8Array(raster.width * raster.height);
  for (const component of components) {
    if (component.pixels.length >= 80 || component.maxY >= cutoff) {
      for (const pixel of component.pixels) keep[pixel] = 1;
    }
  }
  const data = new Uint8ClampedArray(raster.data);
  let changed = false;
  for (let pixel = 0; pixel < raster.width * raster.height; pixel += 1) {
    const y = (pixel / raster.width) | 0;
    if (y >= cutoff || keep[pixel]) continue;
    const i = pixel * 4;
    if (data[i + 3] < 16) continue;
    changed = true;
    data[i] = 255;
    data[i + 1] = 255;
    data[i + 2] = 255;
    data[i + 3] = 0;
  }
  return changed ? { data, width: raster.width, height: raster.height } : raster;
}

function sitsApartFromSubject(component: SceneryComponent, subject: SceneryComponent, gap: number): boolean {
  const clearAbove = component.maxY < subject.minY - gap * 2;
  const clearBelow = component.minY > subject.maxY + gap * 2;
  const wide = component.maxX - component.minX + 1 >= Math.max(18, (subject.maxX - subject.minX + 1) * 0.35);
  return wide && (clearAbove || clearBelow);
}

function labelInkComponents(raster: Raster): SceneryComponent[] {
  const { width, height, data } = raster;
  const seen = new Uint8Array(width * height);
  const components: SceneryComponent[] = [];
  const ink = (pixel: number) => {
    const i = pixel * 4;
    if (data[i + 3] < 16) return false;
    return !isNearWhite(data[i], data[i + 1], data[i + 2]);
  };
  for (let start = 0; start < seen.length; start += 1) {
    if (seen[start] || !ink(start)) continue;
    const pixels: number[] = [];
    const stack = [start];
    seen[start] = 1;
    let minX = width;
    let minY = height;
    let maxX = -1;
    let maxY = -1;
    let sumX = 0;
    let sumY = 0;
    let satSum = 0;
    while (stack.length) {
      const pixel = stack.pop()!;
      pixels.push(pixel);
      const x = pixel % width;
      const y = (pixel / width) | 0;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
      sumX += x;
      sumY += y;
      const i = pixel * 4;
      const max = Math.max(data[i], data[i + 1], data[i + 2]);
      const min = Math.min(data[i], data[i + 1], data[i + 2]);
      satSum += max === 0 ? 0 : (max - min) / max;
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (dx === 0 && dy === 0) continue;
          const xx = x + dx;
          const yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= width || yy >= height) continue;
          const next = yy * width + xx;
          if (seen[next] || !ink(next)) continue;
          seen[next] = 1;
          stack.push(next);
        }
      }
    }
    if (pixels.length < 8) continue;
    components.push({ pixels, minX, minY, maxX, maxY, sumX, sumY, sat: satSum / pixels.length });
  }
  return components;
}

function isStampRing(component: SceneryComponent, width: number, height: number): boolean {
  const boxW = component.maxX - component.minX + 1;
  const boxH = component.maxY - component.minY + 1;
  if (boxW < width * 0.45 || boxH < height * 0.45) return false;
  const aspect = boxW / boxH;
  if (aspect < 0.75 || aspect > 1.35) return false;
  const fill = component.pixels.length / (boxW * boxH);
  return fill < 0.45;
}

function looksLikeDetachedScenery(component: SceneryComponent, subject: SceneryComponent, width: number, height: number, gap: number, subjectMask: Uint8Array): boolean {
  const boxW = component.maxX - component.minX + 1;
  const boxH = component.maxY - component.minY + 1;
  const subjectW = subject.maxX - subject.minX + 1;
  const subjectH = subject.maxY - subject.minY + 1;
  const cx = component.sumX / component.pixels.length;
  // A bounding box treats empty space beside a narrow neck as part of the subject
  // whenever a wider body shares that x range. Separation is the gap to real ink.
  if (!separatedFromMask(component, subjectMask, width, height, gap)) return false;

  const aspect = boxW / Math.max(1, boxH);
  const fill = component.pixels.length / Math.max(1, boxW * boxH);
  const round = aspect >= 0.72 && aspect <= 1.38 && fill >= 0.55;
  const above = component.maxY < subject.minY - gap;
  const besideInk = besideLocalInk(component, subjectMask, width, height, gap);
  if (round && (above || cx < subject.minX || cx > subject.maxX || besideInk) && boxW >= Math.max(10, width * 0.03)) return true;

  const wideBand = boxW >= Math.max(subjectW * 0.45, width * 0.28) && boxH <= Math.max(10, subjectH * 0.18);
  const below = component.minY > subject.maxY;
  if (wideBand && below) return true;

  const beside = component.maxX < subject.minX || component.minX > subject.maxX || besideInk;
  const peaked = boxH >= boxW * 0.35;
  const sitsLow = component.maxY >= subject.minY + subjectH * 0.45;
  if (beside && peaked && sitsLow) return true;

  if (component.sat < 0.22 && wideBand && component.minY > height * 0.62) return true;
  return false;
}

/** True when the component sits beside the ink in its own rows, not merely inside the subject box. */
function besideLocalInk(component: SceneryComponent, subjectMask: Uint8Array, width: number, height: number, gap: number): boolean {
  let localMinX = width;
  let localMaxX = -1;
  const top = Math.max(0, component.minY - gap);
  const bottom = Math.min(height - 1, component.maxY + gap);
  for (let y = top; y <= bottom; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (!subjectMask[y * width + x]) continue;
      if (x < localMinX) localMinX = x;
      if (x > localMaxX) localMaxX = x;
    }
  }
  if (localMaxX < 0) return false;
  return component.maxX < localMinX - gap || component.minX > localMaxX + gap;
}

function nearSubject(component: SceneryComponent, subjectMask: Uint8Array, width: number, height: number, gap: number): boolean {
  return !separatedFromMask(component, subjectMask, width, height, gap);
}

function maskComponents(components: SceneryComponent[], indexes: Set<number>, width: number, height: number): Uint8Array {
  const mask = new Uint8Array(width * height);
  for (const index of indexes) {
    for (const pixel of components[index].pixels) mask[pixel] = 1;
  }
  return mask;
}

function separatedFromMask(component: SceneryComponent, mask: Uint8Array, width: number, height: number, gap: number): boolean {
  for (const pixel of component.pixels) {
    const x = pixel % width;
    const y = (pixel / width) | 0;
    const top = Math.max(0, y - gap);
    const bottom = Math.min(height - 1, y + gap);
    const left = Math.max(0, x - gap);
    const right = Math.min(width - 1, x + gap);
    for (let yy = top; yy <= bottom; yy += 1) {
      for (let xx = left; xx <= right; xx += 1) {
        if (mask[yy * width + xx]) return false;
      }
    }
  }
  return true;
}

function nearbyTransparent(data: Uint8ClampedArray, width: number, height: number, pixel: number): boolean {
  const x = pixel % width;
  const y = (pixel / width) | 0;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
    const xx = x + dx;
    const yy = y + dy;
    if (xx < 0 || yy < 0 || xx >= width || yy >= height) return true;
    if (data[(yy * width + xx) * 4 + 3] < 16) return true;
  }
  return false;
}

function boundsOfSubject(subject: Set<number>, components: SceneryComponent[]): SceneryComponent {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -1;
  let maxY = -1;
  let sumX = 0;
  let sumY = 0;
  for (const index of subject) {
    const component = components[index];
    minX = Math.min(minX, component.minX);
    minY = Math.min(minY, component.minY);
    maxX = Math.max(maxX, component.maxX);
    maxY = Math.max(maxY, component.maxY);
    sumX += component.sumX;
    sumY += component.sumY;
  }
  // Bounds come from each component box. Copying every pixel with a spread
  // overflows the call stack once a drawn subject passes about 100,000 pixels.
  return { pixels: [], minX, minY, maxX, maxY, sumX, sumY, sat: 0 };
}

/**
 * Stamp drawings often come back with a dashed or distressed ring. Close short
 * gaps on a ring that is already mostly drawn, so the trace keeps a continuous
 * border. A ring that is only a short arc is left alone.
 */
export function closeStampRings(raster: Raster): Raster {
  const { width, height } = raster;
  const data = new Uint8ClampedArray(raster.data);
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  const paleAt = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return true;
    const i = (y * width + x) * 4;
    if (data[i + 3] < 16) return true;
    const max = Math.max(data[i], data[i + 1], data[i + 2]);
    const min = Math.min(data[i], data[i + 1], data[i + 2]);
    const sat = max === 0 ? 0 : (max - min) / max;
    return luminance(data[i], data[i + 1], data[i + 2]) > 208 && sat < 0.28;
  };
  const inkAt = (x: number, y: number) => !paleAt(x, y);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (!inkAt(x, y)) continue;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
  if (maxX < minX) return raster;
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const outer = Math.max(maxX - minX, maxY - minY) / 2;
  const sample = (radius: number, step: number, steps: number) => {
    const angle = (step / steps) * Math.PI * 2;
    const x = Math.round(cx + Math.cos(angle) * radius);
    const y = Math.round(cy + Math.sin(angle) * radius);
    return inkAt(x, y);
  };
  const coverage = (radius: number) => {
    let ink = 0;
    for (let step = 0; step < 360; step += 1) {
      let hit = false;
      for (let delta = -2; delta <= 2; delta += 1) {
        if (!sample(radius + delta, step, 360)) continue;
        hit = true;
        break;
      }
      if (hit) ink += 1;
    }
    return ink / 360;
  };
  const whiteShare = (radius: number) => {
    if (radius < 2) return 0;
    let white = 0;
    for (let step = 0; step < 180; step += 1) {
      if (!sample(radius, step, 180)) white += 1;
    }
    return white / 180;
  };

  const bands: Array<{ inner: number; outer: number; cover: number }> = [];
  let bandStart = -1;
  let bandCover = 0;
  const flush = (end: number) => {
    if (bandStart < 0) return;
    const inner = bandStart;
    const outerEdge = end;
    bandStart = -1;
    if (outerEdge - inner > Math.max(48, Math.round(outer * 0.16))) return;
    // A ring is a thin band with paper just inside and just outside. The subject
    // itself can cover a circle, but it is not white on both sides.
    if (whiteShare(inner - 8) < 0.62 || whiteShare(outerEdge + 8) < 0.62) return;
    if (bandCover < 0.42) return;
    bands.push({ inner, outer: outerEdge, cover: bandCover });
  };
  for (let radius = Math.round(outer * 0.55); radius <= Math.round(outer * 0.995); radius += 1) {
    const cover = coverage(radius);
    if (cover >= 0.42) {
      if (bandStart < 0) {
        bandStart = radius;
        bandCover = cover;
      } else if (cover > bandCover) bandCover = cover;
    } else flush(radius - 1);
  }
  flush(Math.round(outer * 0.995));

  for (const band of bands) {
    const present = new Uint8Array(360);
    const colours: Array<[number, number, number]> = [];
    for (let step = 0; step < 360; step += 1) {
      for (let radius = band.inner - 1; radius <= band.outer + 1; radius += 1) {
        if (!sample(radius, step, 360)) continue;
        present[step] = 1;
        const angle = (step / 360) * Math.PI * 2;
        const x = Math.round(cx + Math.cos(angle) * radius);
        const y = Math.round(cy + Math.sin(angle) * radius);
        const i = (y * width + x) * 4;
        colours.push([data[i], data[i + 1], data[i + 2]]);
        break;
      }
    }
    // Pale fringe pixels sit on the ring and would otherwise make the gap fill
    // nearly white, so the closed ring still looks broken.
    const inkColours = colours.filter((colour) => luminance(colour[0], colour[1], colour[2]) < 200);
    const chosen = inkColours.length >= 20 ? inkColours : colours;
    if (chosen.length < 40) continue;
    const channel = (index: 0 | 1 | 2) => chosen.map((colour) => colour[index]).sort((a, b) => a - b)[Math.floor(chosen.length / 2)];
    const colour: [number, number, number] = [channel(0), channel(1), channel(2)];
    const paint = (step: number, steps: number) => {
      const angle = (step / steps) * Math.PI * 2;
      for (let radius = band.inner; radius <= band.outer; radius += 1) {
        const x = Math.round(cx + Math.cos(angle) * radius);
        const y = Math.round(cy + Math.sin(angle) * radius);
        if (x < 0 || y < 0 || x >= width || y >= height) continue;
        const i = (y * width + x) * 4;
        if (!paleAt(x, y)) continue;
        data[i] = colour[0];
        data[i + 1] = colour[1];
        data[i + 2] = colour[2];
        data[i + 3] = 255;
      }
    };
    // One degree is several pixels apart on a large stamp, so the ring is
    // painted densely enough that neighbouring pixels touch.
    const dense = Math.max(360, Math.ceil(Math.PI * 2 * band.outer));
    let longest = 0;
    let run = 0;
    for (let step = 0; step < 720; step += 1) {
      if (present[step % 360]) {
        if (run > longest) longest = run;
        run = 0;
      } else run += 1;
    }
    if (run > longest) longest = run;
    // A stamp border that is already drawn most of the way around is closed.
    // A short arc has one long missing span and stays open.
    const redraw = longest <= 28;
    for (let step = 0; step < dense; step += 1) {
      const degree = Math.floor((step / dense) * 360) % 360;
      if (redraw || present[degree]) {
        paint(step, dense);
        continue;
      }
      let gap = 1;
      for (let offset = 1; offset < 36 && !present[(degree + offset) % 360]; offset += 1) gap += 1;
      for (let offset = 1; offset < 36 && !present[(degree - offset + 360) % 360]; offset += 1) gap += 1;
      if (gap > 28) continue;
      paint(step, dense);
    }
    // Polar sampling leaves single-pixel pinholes. Close those on the ring only.
    const pinholes: number[] = [];
    for (let y = 1; y < height - 1; y += 1) {
      for (let x = 1; x < width - 1; x += 1) {
        const radius = Math.hypot(x - cx, y - cy);
        if (radius < band.inner - 1 || radius > band.outer + 1) continue;
        if (inkAt(x, y)) continue;
        let neighbors = 0;
        if (inkAt(x + 1, y)) neighbors += 1;
        if (inkAt(x - 1, y)) neighbors += 1;
        if (inkAt(x, y + 1)) neighbors += 1;
        if (inkAt(x, y - 1)) neighbors += 1;
        if (neighbors >= 3) pinholes.push(y * width + x);
      }
    }
    for (const pixel of pinholes) {
      const i = pixel * 4;
      data[i] = colour[0];
      data[i + 1] = colour[1];
      data[i + 2] = colour[2];
      data[i + 3] = 255;
    }
    // Distress holes sit inside the ring, with ink toward both the inner and
    // outer edge. The white gap between two rings is outside the band.
    for (let y = 1; y < height - 1; y += 1) {
      for (let x = 1; x < width - 1; x += 1) {
        const radius = Math.hypot(x - cx, y - cy);
        if (radius < band.inner || radius > band.outer) continue;
        if (!paleAt(x, y)) continue;
        const i = (y * width + x) * 4;
        data[i] = colour[0];
        data[i + 1] = colour[1];
        data[i + 2] = colour[2];
        data[i + 3] = 255;
      }
    }
    // Distress is often a lighter shade of the ring, not a pale hole. Unify the
    // band, and drop a foreign speck that does not continue into the drawing.
    const distance = (i: number) => {
      const dr = data[i] - colour[0];
      const dg = data[i + 1] - colour[1];
      const db = data[i + 2] - colour[2];
      return dr * dr + dg * dg + db * db;
    };
    const foreign: number[] = [];
    for (let y = 1; y < height - 1; y += 1) {
      for (let x = 1; x < width - 1; x += 1) {
        const radius = Math.hypot(x - cx, y - cy);
        if (radius < band.inner - 2 || radius > band.outer + 3) continue;
        const i = (y * width + x) * 4;
        const outsideBand = radius < band.inner || radius > band.outer;
        // The white face and the gap between two rings sit just outside the band.
        if (outsideBand && data[i + 3] >= 16) continue;
        if (data[i + 3] < 16 || paleAt(x, y) || distance(i) <= 56 * 56) {
          data[i] = colour[0];
          data[i + 1] = colour[1];
          data[i + 2] = colour[2];
          data[i + 3] = 255;
          continue;
        }
        if (!outsideBand) foreign.push(y * width + x);
      }
    }
    const seen = new Uint8Array(width * height);
    for (const start of foreign) {
      if (seen[start]) continue;
      const stack = [start];
      const component: number[] = [];
      seen[start] = 1;
      let touchesDrawing = false;
      while (stack.length > 0) {
        const pixel = stack.pop()!;
        component.push(pixel);
        const x = pixel % width;
        const y = (pixel / width) | 0;
        const radius = Math.hypot(x - cx, y - cy);
        if (radius < band.inner - 1) touchesDrawing = true;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
          const xx = x + dx;
          const yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= width || yy >= height) continue;
          const next = yy * width + xx;
          if (seen[next]) continue;
          const ni = next * 4;
          if (data[ni + 3] < 16 || paleAt(xx, yy) || distance(ni) <= 56 * 56) continue;
          const nextRadius = Math.hypot(xx - cx, yy - cy);
          if (nextRadius < band.inner - 6 || nextRadius > band.outer + 2) continue;
          seen[next] = 1;
          stack.push(next);
        }
      }
      if (touchesDrawing || component.length > 90) continue;
      for (const pixel of component) {
        const i = pixel * 4;
        data[i] = colour[0];
        data[i + 1] = colour[1];
        data[i + 2] = colour[2];
        data[i + 3] = 255;
      }
    }
  }
  return { data, width, height };
}

/**
 * A star stamp can keep a broken gray ring in the centre. The outer-ring closer
 * starts too far out to see it, and the gray wash traces as a ragged halo.
 */
export function closeCenterStampRing(raster: Raster): Raster {
  const { width, height } = raster;
  const data = new Uint8ClampedArray(raster.data);
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  const grayAt = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return false;
    const i = (y * width + x) * 4;
    if (data[i + 3] < 16) return false;
    const max = Math.max(data[i], data[i + 1], data[i + 2]);
    const min = Math.min(data[i], data[i + 1], data[i + 2]);
    const sat = max === 0 ? 0 : (max - min) / max;
    const lum = luminance(data[i], data[i + 1], data[i + 2]);
    return sat < 0.16 && lum >= 110 && lum <= 210;
  };
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const i = (y * width + x) * 4;
      if (data[i + 3] < 16 || (data[i] > 250 && data[i + 1] > 250 && data[i + 2] > 250)) continue;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
  if (maxX < minX) return raster;
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const outer = Math.max(maxX - minX, maxY - minY) / 2;
  let bestRadius = -1;
  let bestCover = 0;
  const colours: Array<[number, number, number]> = [];
  for (let radius = 8; radius <= Math.round(outer * 0.28); radius += 1) {
    let hits = 0;
    for (let step = 0; step < 72; step += 1) {
      const angle = (step / 72) * Math.PI * 2;
      const x = Math.round(cx + Math.cos(angle) * radius);
      const y = Math.round(cy + Math.sin(angle) * radius);
      if (!grayAt(x, y)) continue;
      hits += 1;
    }
    const cover = hits / 72;
    if (cover > bestCover) {
      bestCover = cover;
      bestRadius = radius;
    }
  }
  if (bestRadius < 0 || bestCover < 0.38) return raster;
  for (let step = 0; step < 72; step += 1) {
    const angle = (step / 72) * Math.PI * 2;
    const x = Math.round(cx + Math.cos(angle) * bestRadius);
    const y = Math.round(cy + Math.sin(angle) * bestRadius);
    if (!grayAt(x, y)) continue;
    const i = (y * width + x) * 4;
    colours.push([data[i], data[i + 1], data[i + 2]]);
  }
  if (colours.length < 12) return raster;
  const channel = (index: 0 | 1 | 2) => colours.map((colour) => colour[index]).sort((a, b) => a - b)[Math.floor(colours.length / 2)];
  const colour: [number, number, number] = [channel(0), channel(1), channel(2)];
  const grayCover = (radius: number) => {
    let hits = 0;
    for (let step = 0; step < 72; step += 1) {
      const angle = (step / 72) * Math.PI * 2;
      const x = Math.round(cx + Math.cos(angle) * radius);
      const y = Math.round(cy + Math.sin(angle) * radius);
      if (grayAt(x, y)) hits += 1;
    }
    return hits / 72;
  };
  // The gray ring is thicker than a fixed redraw. Follow the radii that are
  // still mostly gray, then paint that whole band.
  let inner = bestRadius;
  let outerEdge = bestRadius;
  while (inner > 4 && grayCover(inner - 1) >= 0.28) inner -= 1;
  while (outerEdge < Math.round(outer * 0.32) && grayCover(outerEdge + 1) >= 0.28) outerEdge += 1;
  inner = Math.max(2, inner - 2);
  outerEdge += 2;
  for (let y = Math.floor(cy - outerEdge - 1); y <= Math.ceil(cy + outerEdge + 1); y += 1) {
    for (let x = Math.floor(cx - outerEdge - 1); x <= Math.ceil(cx + outerEdge + 1); x += 1) {
      if (x < 0 || y < 0 || x >= width || y >= height) continue;
      const radius = Math.hypot(x - cx, y - cy);
      if (radius < inner || radius > outerEdge) continue;
      const i = (y * width + x) * 4;
      data[i] = colour[0];
      data[i + 1] = colour[1];
      data[i + 2] = colour[2];
      data[i + 3] = 255;
    }
  }
  // Leftover gray speckles sit in the white centre, on the star, or just outside the ring.
  const speckLimit = outerEdge + 12;
  const blackAt = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return false;
    const i = (y * width + x) * 4;
    return data[i + 3] >= 16 && luminance(data[i], data[i + 1], data[i + 2]) < 48;
  };
  for (let y = Math.floor(cy - speckLimit - 1); y <= Math.ceil(cy + speckLimit + 1); y += 1) {
    for (let x = Math.floor(cx - speckLimit - 1); x <= Math.ceil(cx + speckLimit + 1); x += 1) {
      if (x < 0 || y < 0 || x >= width || y >= height) continue;
      const radius = Math.hypot(x - cx, y - cy);
      if (radius >= inner && radius <= outerEdge) continue;
      if (radius > speckLimit) continue;
      if (!grayAt(x, y)) continue;
      let black = 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]] as const) {
        if (blackAt(x + dx, y + dy)) black += 1;
      }
      const i = (y * width + x) * 4;
      if (black >= 3) {
        data[i] = 18;
        data[i + 1] = 20;
        data[i + 2] = 24;
      } else {
        data[i] = 255;
        data[i + 1] = 255;
        data[i + 2] = 255;
      }
      data[i + 3] = 255;
    }
  }
  // White bites remain where the original ring was broken. Close a bite that
  // is already surrounded by the redrawn gray ring.
  const bites: number[] = [];
  for (let y = Math.floor(cy - outerEdge - 3); y <= Math.ceil(cy + outerEdge + 3); y += 1) {
    for (let x = Math.floor(cx - outerEdge - 3); x <= Math.ceil(cx + outerEdge + 3); x += 1) {
      if (x < 1 || y < 1 || x >= width - 1 || y >= height - 1) continue;
      const radius = Math.hypot(x - cx, y - cy);
      if (radius < inner - 3 || radius > outerEdge + 3) continue;
      const i = (y * width + x) * 4;
      if (luminance(data[i], data[i + 1], data[i + 2]) < 220) continue;
      let gray = 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] as const) {
        const j = ((y + dy) * width + (x + dx)) * 4;
        if (Math.abs(data[j] - colour[0]) < 18 && Math.abs(data[j + 1] - colour[1]) < 18 && Math.abs(data[j + 2] - colour[2]) < 18) gray += 1;
      }
      if (gray >= 3) bites.push(y * width + x);
    }
  }
  for (const pixel of bites) {
    const i = pixel * 4;
    data[i] = colour[0];
    data[i + 1] = colour[1];
    data[i + 2] = colour[2];
    data[i + 3] = 255;
  }
  // Speckles sit on the outer lip of the ring, just past the redrawn band.
  const lip: number[] = [];
  for (let y = Math.floor(cy - outerEdge - 4); y <= Math.ceil(cy + outerEdge + 4); y += 1) {
    for (let x = Math.floor(cx - outerEdge - 4); x <= Math.ceil(cx + outerEdge + 4); x += 1) {
      if (x < 1 || y < 1 || x >= width - 1 || y >= height - 1) continue;
      const radius = Math.hypot(x - cx, y - cy);
      if (radius < outerEdge || radius > outerEdge + 3) continue;
      const i = (y * width + x) * 4;
      if (luminance(data[i], data[i + 1], data[i + 2]) < 220) continue;
      let gray = 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] as const) {
        const j = ((y + dy) * width + (x + dx)) * 4;
        if (Math.abs(data[j] - colour[0]) < 22 && Math.abs(data[j + 1] - colour[1]) < 22 && Math.abs(data[j + 2] - colour[2]) < 22) gray += 1;
      }
      if (gray >= 2) lip.push(y * width + x);
    }
  }
  for (const pixel of lip) {
    const i = pixel * 4;
    data[i] = colour[0];
    data[i + 1] = colour[1];
    data[i + 2] = colour[2];
    data[i + 3] = 255;
  }
  // White distress on the black star can open into the stamp face, so a flood
  // from the blot escapes. A blot pixel still hits the star on most rays.
  fillStarRingDistress(data, width, height, cx, cy, outerEdge);
  return { data, width, height };
}

/**
 * Paint white distress that sits in the black star beside the centre ring.
 * The open stamp face is left alone: most rays from a face pixel stay in white.
 */
function fillStarRingDistress(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  cx: number,
  cy: number,
  outerEdge: number,
): void {
  const limit = outerEdge + Math.max(28, Math.round(outerEdge * 0.5));
  const innerBand = Math.max(0, outerEdge - 4);
  const painted = new Uint8Array(width * height);
  const hitsStar = (x: number, y: number) => {
    let hits = 0;
    for (let dir = 0; dir < 16; dir += 1) {
      const angle = (dir * Math.PI) / 8;
      const stepX = Math.cos(angle);
      const stepY = Math.sin(angle);
      for (let step = 1; step <= 20; step += 1) {
        const xx = Math.round(x + stepX * step);
        const yy = Math.round(y + stepY * step);
        if (xx < 0 || yy < 0 || xx >= width || yy >= height) break;
        const i = (yy * width + xx) * 4;
        if (data[i + 3] >= 16 && luminance(data[i], data[i + 1], data[i + 2]) < 60) {
          hits += 1;
          break;
        }
      }
    }
    return hits;
  };
  const paint = (x: number, y: number) => {
    const i = (y * width + x) * 4;
    data[i] = 18;
    data[i + 1] = 20;
    data[i + 2] = 24;
    data[i + 3] = 255;
    painted[y * width + x] = 1;
  };
  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const i = (y * width + x) * 4;
      if (data[i + 3] < 16 || luminance(data[i], data[i + 1], data[i + 2]) < 220) continue;
      const radius = Math.hypot(x - cx, y - cy);
      if (radius < innerBand || radius > limit) continue;
      if (hitsStar(x, y) >= 11) paint(x, y);
    }
  }
  // A few rim pixels of the blot sit where the star opens toward the face.
  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const pixel = y * width + x;
      const i = pixel * 4;
      if (painted[pixel] || data[i + 3] < 16 || luminance(data[i], data[i + 1], data[i + 2]) < 220) continue;
      const radius = Math.hypot(x - cx, y - cy);
      if (radius < innerBand || radius > limit) continue;
      let beside = false;
      let black = 0;
      for (let dy = -2; dy <= 2; dy += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          const xx = x + dx;
          const yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= width || yy >= height) continue;
          if (painted[yy * width + xx]) beside = true;
          const j = (yy * width + xx) * 4;
          if (luminance(data[j], data[j + 1], data[j + 2]) < 50) black += 1;
        }
      }
      if (beside && black >= 10) paint(x, y);
    }
  }
}

/**
 * Line-art outlines often have small gaps, and a mountain or riverbank can be
 * open at the bottom. The white paper inside those shapes then floods away, and
 * the blue preview shows through. A person expects that paper to stay white.
 */
export function keepLineArtPaper(raster: Raster): Raster {
  const { width, height } = raster;
  const data = new Uint8ClampedArray(raster.data);
  const ink = new Uint8Array(width * height);
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let pixel = 0; pixel < ink.length; pixel += 1) {
    const i = pixel * 4;
    if (data[i + 3] < 16 || luminance(data[i], data[i + 1], data[i + 2]) >= 168) continue;
    ink[pixel] = 1;
    const x = pixel % width;
    const y = (pixel / width) | 0;
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }
  if (maxX < minX) return raster;
  const radius = Math.max(3, Math.round(Math.min(width, height) * 0.006));
  const closed = new Uint8Array(ink);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (!ink[y * width + x]) continue;
      for (let dy = -radius; dy <= radius; dy += 1) {
        for (let dx = -radius; dx <= radius; dx += 1) {
          const xx = x + dx;
          const yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= width || yy >= height) continue;
          closed[yy * width + xx] = 1;
        }
      }
    }
  }
  const exterior = floodFromBorder(closed, width, height);
  // An open mountain or river is not trapped by the outline, but its paper
  // cannot be reached from the top or sides once the open bottom is sealed.
  // A bay that opens outward can still be reached, so a tree or bank does not
  // keep a white halo outside the ink.
  const sealLeft = minX;
  const sealRight = maxX;
  const blocked = new Uint8Array(closed);
  if (sealRight >= sealLeft) {
    for (let x = sealLeft; x <= sealRight; x += 1) blocked[maxY * width + x] = 1;
    // A slope can end a few rows above the baseline. Close that short side gap.
    // A tree canopy ends far above the roots, so its edge is left open.
    const reach = Math.max(12, Math.round(height * 0.04));
    for (const x of [sealLeft, sealRight]) {
      let lowest = -1;
      for (let y = minY; y <= maxY; y += 1) {
        if (ink[y * width + x]) lowest = y;
      }
      if (lowest < 0 || maxY - lowest > reach) continue;
      for (let y = lowest; y <= maxY; y += 1) blocked[y * width + x] = 1;
    }
  }
  for (let y = maxY + 1; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) blocked[y * width + x] = 1;
  }
  const reached = floodFromTopSides(blocked, width, height);
  const inkLeft = new Int16Array(width);
  const inkRight = new Int16Array(width);
  const midY = (minY + maxY) / 2;
  // A mountain baseline runs across the drawing. A tree or river does not, and
  // painting that bottom row would leave a white line beside the trunk or bank.
  let bottomInkCols = 0;
  let bottomFirst = width;
  let bottomLast = -1;
  for (let x = minX; x <= maxX; x += 1) {
    let hit = false;
    for (let y = Math.max(minY, maxY - 2); y <= maxY; y += 1) {
      if (ink[y * width + x]) hit = true;
    }
    if (!hit) continue;
    bottomInkCols += 1;
    if (x < bottomFirst) bottomFirst = x;
    if (x > bottomLast) bottomLast = x;
  }
  const wideBase = bottomInkCols / Math.max(1, maxX - minX + 1) >= 0.6;
  // A river foreground is open along the bottom. A tree or house stands on a
  // ground line, and filling every gap under that canopy paints a white fringe.
  const band = Math.max(2, Math.round((maxY - minY + 1) * 0.06));
  let bottomInk = 0;
  let bottomTotal = 0;
  for (let y = Math.max(minY, maxY - band + 1); y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      bottomTotal += 1;
      if (ink[y * width + x]) bottomInk += 1;
    }
  }
  const openBottom = bottomTotal > 0 && bottomInk / bottomTotal < 0.1;
  for (let y = minY; y <= maxY; y += 1) {
    let left = -1;
    for (let x = minX; x <= maxX; x += 1) {
      if (ink[y * width + x]) left = x;
      inkLeft[x] = left;
    }
    let right = -1;
    for (let x = maxX; x >= minX; x -= 1) {
      if (ink[y * width + x]) right = x;
      inkRight[x] = right;
    }
    for (let x = minX; x <= maxX; x += 1) {
      const pixel = y * width + x;
      if (ink[pixel]) continue;
      const enclosed = !exterior[pixel];
      let inkAbove = false;
      for (let yy = y - 1; yy >= minY && !inkAbove; yy -= 1) {
        if (ink[yy * width + x]) inkAbove = true;
      }
      // The sealed bottom can mark empty paper under a tree as unreachable.
      // Keep that paper only when the drawing is actually above it.
      // On the seal row, keep paper only beside the drawing, or across a wide
      // baseline whose ink is broken.
      let besideInk = false;
      if (y >= maxY - 2) {
        for (let yy = Math.max(minY, y - 2); yy <= Math.min(maxY, y + 2) && !besideInk; yy += 1) {
          for (let xx = Math.max(minX, x - 2); xx <= Math.min(maxX, x + 2); xx += 1) {
            if (ink[yy * width + xx]) {
              besideInk = true;
              break;
            }
          }
        }
      }
      const wideBaseFill = wideBase && y >= maxY - 2 && x >= bottomFirst && x <= bottomLast;
      const sealGap = y >= maxY - 1 && !besideInk && !wideBaseFill;
      const underDrawing = (!reached[pixel] && inkAbove && !sealGap) || wideBaseFill;
      // A river foreground is open at the bottom, so the side flood can enter.
      // Below the middle, paper between the banks is still part of the scene.
      const betweenBanks = openBottom && y >= midY && inkLeft[x] >= 0 && inkRight[x] >= 0 && inkAbove;
      if (!enclosed && !underDrawing && !betweenBanks) continue;
      const i = pixel * 4;
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
      data[i + 3] = 255;
    }
  }
  return { data, width, height };
}

/** Paper reached from the top or sides is outside the drawing. The bottom stays sealed. */
function floodFromTopSides(blocked: Uint8Array, width: number, height: number): Uint8Array {
  const reached = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;
  const visit = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const pixel = y * width + x;
    if (reached[pixel] || blocked[pixel]) return;
    reached[pixel] = 1;
    queue[tail] = pixel;
    tail += 1;
  };
  for (let x = 0; x < width; x += 1) visit(x, 0);
  for (let y = 0; y < height; y += 1) {
    visit(0, y);
    visit(width - 1, y);
  }
  while (head < tail) {
    const pixel = queue[head];
    head += 1;
    const x = pixel % width;
    const y = (pixel / width) | 0;
    visit(x + 1, y);
    visit(x - 1, y);
    visit(x, y + 1);
    visit(x, y - 1);
  }
  return reached;
}

/**
 * White that is a hole in a stroke stays open. A key bow, a letter counter,
 * and the gaps between wheel spokes are see-through. A painted white body,
 * a stamp face, a star centre, and snow stay solid.
 */
export function clearDescribedOpenings(raster: Raster): Raster {
  const { width, height } = raster;
  const data = new Uint8ClampedArray(raster.data);
  const pixels = width * height;
  const white = new Uint8Array(pixels);
  const ink = new Uint8Array(pixels);
  const background = new Uint8Array(pixels);
  for (let pixel = 0; pixel < pixels; pixel += 1) {
    const i = pixel * 4;
    if (data[i + 3] < 16) background[pixel] = 1;
    else if (data[i] > 250 && data[i + 1] > 250 && data[i + 2] > 250) white[pixel] = 1;
    else ink[pixel] = 1;
  }

  const whites = labelOpeningMask(white, background, width, height);
  const inks = labelOpeningMask(ink, background, width, height);
  const whiteNeighbors = inkWhiteNeighbors(white, ink, whites, inks, width, height);
  const punch = new Uint8Array(whites.areas.length);

  for (let id = 1; id < whites.areas.length; id += 1) {
    if (whites.areas[id] < 24 || whites.touchesBackground[id]) continue;
    const surround = outwardSurround(id, whites, ink, white, background, width, height);
    const far = outwardSurround(id, whites, ink, white, background, width, height, Math.max(width, height));
    const box = Math.max(1, (whites.maxX[id] - whites.minX[id] + 1) * (whites.maxY[id] - whites.minY[id] + 1));
    const fill = whites.areas[id] / box;
    // A key bow can sit on the same ink as painted snow. Rays that stop inside
    // the shaft miss the page, so the hole check follows each ray until it leaves the ink.
    const ringHole = far.backgroundShare >= 0.8 && far.whiteShare <= 0.08 && far.medianThickness >= 18 && fill >= 0.68;
    if (!ringHole && surround.backgroundShare < 0.88) continue;
    // A white face inside a thin outline is the drawing, not a hole. Holes and
    // letter counters stay small beside the canvas.
    if (whites.areas[id] > pixels * 0.18) continue;
    if (!ringHole && substantialWhiteNeighbors(id, whites, inks, whiteNeighbors, ink, width, height) > 1) continue;
    punch[id] = 1;
  }

  punchSpokedWheels(whites, ink, white, background, width, height, punch);

  for (let pixel = 0; pixel < pixels; pixel += 1) {
    const id = whites.labels[pixel];
    if (!id || !punch[id]) continue;
    const i = pixel * 4;
    data[i] = 255;
    data[i + 1] = 255;
    data[i + 2] = 255;
    data[i + 3] = 0;
  }
  return { data, width, height };
}

type OpeningMask = {
  labels: Int32Array;
  areas: number[];
  touchesBackground: Uint8Array;
  sumX: number[];
  sumY: number[];
  minX: number[];
  minY: number[];
  maxX: number[];
  maxY: number[];
};

function labelOpeningMask(mask: Uint8Array, background: Uint8Array, width: number, height: number): OpeningMask {
  const labels = new Int32Array(mask.length);
  const areas = [0];
  const touchesBackground = [0];
  const sumX = [0];
  const sumY = [0];
  const minX = [0];
  const minY = [0];
  const maxX = [0];
  const maxY = [0];
  const queue = new Int32Array(mask.length);
  let next = 1;
  for (let start = 0; start < mask.length; start += 1) {
    if (!mask[start] || labels[start]) continue;
    let head = 0;
    let tail = 0;
    queue[tail++] = start;
    labels[start] = next;
    let area = 0;
    let sx = 0;
    let sy = 0;
    let left = width;
    let top = height;
    let right = 0;
    let bottom = 0;
    let touches = 0;
    while (head < tail) {
      const pixel = queue[head++];
      const x = pixel % width;
      const y = (pixel / width) | 0;
      area += 1;
      sx += x;
      sy += y;
      if (x < left) left = x;
      if (y < top) top = y;
      if (x > right) right = x;
      if (y > bottom) bottom = y;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const xx = x + dx;
        const yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= width || yy >= height) {
          touches = 1;
          continue;
        }
        const neighbor = yy * width + xx;
        if (background[neighbor]) touches = 1;
        if (!mask[neighbor] || labels[neighbor]) continue;
        labels[neighbor] = next;
        queue[tail++] = neighbor;
      }
    }
    areas[next] = area;
    touchesBackground[next] = touches;
    sumX[next] = sx;
    sumY[next] = sy;
    minX[next] = left;
    minY[next] = top;
    maxX[next] = right;
    maxY[next] = bottom;
    next += 1;
  }
  return {
    labels,
    areas,
    touchesBackground: Uint8Array.from(touchesBackground),
    sumX,
    sumY,
    minX,
    minY,
    maxX,
    maxY,
  };
}

function inkWhiteNeighbors(
  white: Uint8Array,
  ink: Uint8Array,
  whites: OpeningMask,
  inks: OpeningMask,
  width: number,
  height: number,
): Array<Set<number>> {
  const neighbors = Array.from({ length: inks.areas.length }, () => new Set<number>());
  for (let pixel = 0; pixel < white.length; pixel += 1) {
    const whiteId = whites.labels[pixel];
    if (!whiteId || whites.areas[whiteId] < 40) continue;
    const x = pixel % width;
    const y = (pixel / width) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const xx = x + dx;
      const yy = y + dy;
      if (xx < 0 || yy < 0 || xx >= width || yy >= height) continue;
      const neighbor = yy * width + xx;
      if (!ink[neighbor]) continue;
      neighbors[inks.labels[neighbor]]?.add(whiteId);
    }
  }
  return neighbors;
}

function substantialWhiteNeighbors(
  whiteId: number,
  whites: OpeningMask,
  inks: OpeningMask,
  neighbors: Array<Set<number>>,
  ink: Uint8Array,
  width: number,
  height: number,
): number {
  const inkIds = new Set<number>();
  for (let pixel = 0; pixel < whites.labels.length; pixel += 1) {
    if (whites.labels[pixel] !== whiteId) continue;
    const x = pixel % width;
    const y = (pixel / width) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const xx = x + dx;
      const yy = y + dy;
      if (xx < 0 || yy < 0 || xx >= width || yy >= height) continue;
      const neighbor = yy * width + xx;
      if (ink[neighbor]) inkIds.add(inks.labels[neighbor]);
    }
  }
  const whitesTouched = new Set<number>();
  for (const inkId of inkIds) {
    for (const id of neighbors[inkId] ?? []) whitesTouched.add(id);
  }
  return whitesTouched.size;
}

function outwardSurround(
  whiteId: number,
  whites: OpeningMask,
  ink: Uint8Array,
  white: Uint8Array,
  background: Uint8Array,
  width: number,
  height: number,
  maxSteps = 96,
): { backgroundShare: number; whiteShare: number; medianThickness: number } {
  const cx = whites.sumX[whiteId] / whites.areas[whiteId];
  const cy = whites.sumY[whiteId] / whites.areas[whiteId];
  let backgroundHits = 0;
  let whiteHits = 0;
  let rays = 0;
  let seenBoundary = 0;
  const thickness: number[] = [];
  for (let pixel = 0; pixel < whites.labels.length; pixel += 1) {
    if (whites.labels[pixel] !== whiteId) continue;
    const x = pixel % width;
    const y = (pixel / width) | 0;
    let edge = false;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const xx = x + dx;
      const yy = y + dy;
      if (xx < 0 || yy < 0 || xx >= width || yy >= height || whites.labels[yy * width + xx] !== whiteId) {
        edge = true;
        break;
      }
    }
    if (!edge) continue;
    seenBoundary += 1;
    if (seenBoundary % 2 === 0) continue;
    let dx = x - cx;
    let dy = y - cy;
    const length = Math.hypot(dx, dy) || 1;
    dx /= length;
    dy /= length;
    let crossedInk = false;
    let band = 0;
    let hit: 'background' | 'white' | 'other' = 'other';
    for (let step = 1; step < maxSteps; step += 1) {
      const xx = Math.round(x + dx * step);
      const yy = Math.round(y + dy * step);
      if (xx < 0 || yy < 0 || xx >= width || yy >= height) {
        hit = 'background';
        break;
      }
      const next = yy * width + xx;
      if (whites.labels[next] === whiteId) continue;
      if (ink[next]) {
        crossedInk = true;
        band += 1;
        continue;
      }
      if (!crossedInk) {
        hit = white[next] ? 'white' : 'other';
        break;
      }
      hit = background[next] ? 'background' : white[next] ? 'white' : 'other';
      break;
    }
    rays += 1;
    thickness.push(band);
    if (hit === 'background') backgroundHits += 1;
    else if (hit === 'white') whiteHits += 1;
  }
  thickness.sort((a, b) => a - b);
  return {
    backgroundShare: rays ? backgroundHits / rays : 0,
    whiteShare: rays ? whiteHits / rays : 0,
    medianThickness: thickness.length ? thickness[Math.floor(thickness.length / 2)] : 0,
  };
}

/**
 * Spoke gaps sit inside a round rim and open onto other gaps, not onto the page.
 * A cluster of those gaps inside one circular rim is a wheel, so the gaps open.
 */
function punchSpokedWheels(
  whites: OpeningMask,
  ink: Uint8Array,
  white: Uint8Array,
  background: Uint8Array,
  width: number,
  height: number,
  punch: Uint8Array,
): void {
  const gaps: number[] = [];
  for (let id = 1; id < whites.areas.length; id += 1) {
    if (punch[id] || whites.areas[id] < 20 || whites.touchesBackground[id]) continue;
    const surround = outwardSurround(id, whites, ink, white, background, width, height);
    if (surround.medianThickness > 10 || surround.whiteShare < 0.45) continue;
    gaps.push(id);
  }
  const parent = gaps.map((_, index) => index);
  const find = (index: number): number => {
    let root = index;
    while (parent[root] !== root) root = parent[root];
    let cursor = index;
    while (parent[cursor] !== cursor) {
      const next = parent[cursor];
      parent[cursor] = root;
      cursor = next;
    }
    return root;
  };
  const near = (left: number, right: number) => {
    const gap = 16;
    return whites.minX[left] <= whites.maxX[right] + gap
      && whites.maxX[left] + gap >= whites.minX[right]
      && whites.minY[left] <= whites.maxY[right] + gap
      && whites.maxY[left] + gap >= whites.minY[right];
  };
  for (let i = 0; i < gaps.length; i += 1) {
    for (let j = i + 1; j < gaps.length; j += 1) {
      if (!near(gaps[i], gaps[j])) continue;
      const a = find(i);
      const b = find(j);
      if (a !== b) parent[b] = a;
    }
  }
  const clusters = new Map<number, number[]>();
  for (let i = 0; i < gaps.length; i += 1) {
    const root = find(i);
    const list = clusters.get(root) ?? [];
    list.push(gaps[i]);
    clusters.set(root, list);
  }
  for (const members of clusters.values()) {
    if (members.length < 8) continue;
    let minX = width;
    let minY = height;
    let maxX = 0;
    let maxY = 0;
    for (const id of members) {
      minX = Math.min(minX, whites.minX[id]);
      minY = Math.min(minY, whites.minY[id]);
      maxX = Math.max(maxX, whites.maxX[id]);
      maxY = Math.max(maxY, whites.maxY[id]);
    }
    const boxW = maxX - minX + 1;
    const boxH = maxY - minY + 1;
    if (Math.min(boxW, boxH) < 48) continue;
    if (Math.max(boxW, boxH) / Math.min(boxW, boxH) > 1.28) continue;
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    // The gap boxes stop inside the tyre, so the rim sits just outside them.
    const radius = Math.min(boxW, boxH) * 0.52;
    if (!rimLooksCircular(ink, width, height, cx, cy, radius)) continue;
    const inner = radius - 4;
    for (let id = 1; id < whites.areas.length; id += 1) {
      if (whites.areas[id] < 12 || whites.touchesBackground[id]) continue;
      const x = whites.sumX[id] / whites.areas[id];
      const y = whites.sumY[id] / whites.areas[id];
      if (Math.hypot(x - cx, y - cy) <= inner) punch[id] = 1;
    }
  }
}

function rimLooksCircular(ink: Uint8Array, width: number, height: number, cx: number, cy: number, radius: number): boolean {
  let hits = 0;
  let samples = 0;
  for (let step = 0; step < 48; step += 1) {
    const angle = (step / 48) * Math.PI * 2;
    let found = false;
    for (let delta = -8; delta <= 8; delta += 1) {
      const x = Math.round(cx + Math.cos(angle) * (radius + delta));
      const y = Math.round(cy + Math.sin(angle) * (radius + delta));
      if (x < 0 || y < 0 || x >= width || y >= height) continue;
      if (ink[y * width + x]) found = true;
    }
    samples += 1;
    if (found) hits += 1;
  }
  return samples > 0 && hits / samples >= 0.72;
}

function isNearWhite(r: number, g: number, b: number): boolean {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return min >= 242 && max - min <= 18;
}

function borderBackground(data: Uint8ClampedArray, width: number, height: number): [number, number, number] {
  const rs: number[] = [];
  const gs: number[] = [];
  const bs: number[] = [];
  const take = (x: number, y: number) => {
    const i = (y * width + x) * 4;
    if (data[i + 3] < 16) return;
    rs.push(data[i]);
    gs.push(data[i + 1]);
    bs.push(data[i + 2]);
  };
  for (let x = 0; x < width; x += 1) {
    take(x, 0);
    take(x, height - 1);
  }
  for (let y = 1; y < height - 1; y += 1) {
    take(0, y);
    take(width - 1, y);
  }
  const median = (values: number[]) => {
    if (!values.length) return 255;
    values.sort((a, b) => a - b);
    return values[Math.floor(values.length / 2)];
  };
  return [median(rs), median(gs), median(bs)];
}

function isFloodPaper(r: number, g: number, b: number, background: [number, number, number]): boolean {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (min < 246 || max - min > 14) return false;
  return Math.abs(r - background[0]) <= 8 && Math.abs(g - background[1]) <= 8 && Math.abs(b - background[2]) <= 8;
}

function floodFromBorder(blocked: Uint8Array, width: number, height: number): Uint8Array {
  const exterior = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;
  const visit = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const pixel = y * width + x;
    if (exterior[pixel] || blocked[pixel]) return;
    exterior[pixel] = 1;
    queue[tail] = pixel;
    tail += 1;
  };
  for (let x = 0; x < width; x += 1) {
    visit(x, 0);
    visit(x, height - 1);
  }
  for (let y = 0; y < height; y += 1) {
    visit(0, y);
    visit(width - 1, y);
  }
  while (head < tail) {
    const pixel = queue[head];
    head += 1;
    const x = pixel % width;
    const y = (pixel / width) | 0;
    visit(x + 1, y);
    visit(x - 1, y);
    visit(x, y + 1);
    visit(x, y - 1);
  }
  return exterior;
}

/**
 * Some icons draw a white body on white paper and leave the outline open.
 * Closing those parts and filling the sealed body restores the missing white,
 * but only when the body touches several separate pieces. A gap between two
 * solid hills touches one connected landscape, so it stays background.
 */
function recoverOpenWhiteBodies(
  ink: Uint8Array,
  paper: Uint8Array,
  exterior: Uint8Array,
  width: number,
  height: number,
): Uint8Array {
  const recovered = new Uint8Array(width * height);
  const span = Math.min(width, height);
  const joinRadius = Math.max(12, Math.round(span * 0.02));
  const sealRadius = Math.max(24, Math.round(span * 0.05));
  const minNeighbor = Math.max(80, Math.round(width * height * 0.0004));
  const labels = labelMask(ink, width, height);
  const joined = dilateMask(ink, width, height, joinRadius);
  const groups = labelMask(joined, width, height);
  const proposed = new Uint8Array(width * height);

  for (let id = 1; id < groups.sizes.length; id += 1) {
    if (groups.sizes[id] < minNeighbor) continue;
    const group = new Uint8Array(width * height);
    let found = false;
    for (let pixel = 0; pixel < ink.length; pixel += 1) {
      if (groups.labels[pixel] === id && ink[pixel]) {
        group[pixel] = 1;
        found = true;
      }
    }
    if (!found) continue;
    const sealed = closeMask(group, width, height, sealRadius);
    const sealedExterior = floodFromBorder(sealed, width, height);
    for (let pixel = 0; pixel < paper.length; pixel += 1) {
      if (paper[pixel] && exterior[pixel] && !sealedExterior[pixel]) proposed[pixel] = 1;
    }
  }

  const bodies = labelMask(proposed, width, height);
  for (let id = 1; id < bodies.sizes.length; id += 1) {
    if (bodies.sizes[id] < minNeighbor) continue;
    const neighbors = new Set<number>();
    for (let pixel = 0; pixel < proposed.length; pixel += 1) {
      if (bodies.labels[pixel] !== id) continue;
      const x = pixel % width;
      const y = (pixel / width) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const xx = x + dx;
        const yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= width || yy >= height) continue;
        const neighbor = labels.labels[yy * width + xx];
        if (neighbor && labels.sizes[neighbor] >= minNeighbor) neighbors.add(neighbor);
      }
    }
    if (neighbors.size < 3) continue;
    for (let pixel = 0; pixel < proposed.length; pixel += 1) {
      if (bodies.labels[pixel] === id) recovered[pixel] = 1;
    }
  }
  return recovered;
}

function labelMask(mask: Uint8Array, width: number, height: number): { labels: Int32Array; sizes: number[] } {
  const labels = new Int32Array(mask.length);
  const sizes = [0];
  const queue = new Int32Array(mask.length);
  let next = 1;
  for (let start = 0; start < mask.length; start += 1) {
    if (!mask[start] || labels[start]) continue;
    let head = 0;
    let tail = 0;
    queue[tail] = start;
    tail += 1;
    labels[start] = next;
    let size = 0;
    while (head < tail) {
      const pixel = queue[head];
      head += 1;
      size += 1;
      const x = pixel % width;
      const y = (pixel / width) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const xx = x + dx;
        const yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= width || yy >= height) continue;
        const neighbor = yy * width + xx;
        if (!mask[neighbor] || labels[neighbor]) continue;
        labels[neighbor] = next;
        queue[tail] = neighbor;
        tail += 1;
      }
    }
    sizes[next] = size;
    next += 1;
  }
  return { labels, sizes };
}

function dilateMask(mask: Uint8Array, width: number, height: number, radius: number): Uint8Array {
  const distance = distanceToMask(mask, width, height);
  const dilated = new Uint8Array(mask.length);
  for (let pixel = 0; pixel < mask.length; pixel += 1) dilated[pixel] = distance[pixel] <= radius ? 1 : 0;
  return dilated;
}

function closeMask(mask: Uint8Array, width: number, height: number, radius: number): Uint8Array {
  const dilated = dilateMask(mask, width, height, radius);
  const background = new Uint8Array(mask.length);
  for (let pixel = 0; pixel < mask.length; pixel += 1) background[pixel] = dilated[pixel] ? 0 : 1;
  const distance = distanceToMask(background, width, height);
  const closed = new Uint8Array(mask.length);
  for (let pixel = 0; pixel < mask.length; pixel += 1) closed[pixel] = distance[pixel] > radius ? 1 : 0;
  return closed;
}

function distanceToMask(seed: Uint8Array, width: number, height: number): Float32Array {
  const distance = new Float32Array(seed.length);
  for (let pixel = 0; pixel < seed.length; pixel += 1) distance[pixel] = seed[pixel] ? 0 : 1e6;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const pixel = y * width + x;
      if (x > 0) distance[pixel] = Math.min(distance[pixel], distance[pixel - 1] + 1);
      if (y > 0) distance[pixel] = Math.min(distance[pixel], distance[pixel - width] + 1);
      if (x > 0 && y > 0) distance[pixel] = Math.min(distance[pixel], distance[pixel - width - 1] + 1.414);
      if (x + 1 < width && y > 0) distance[pixel] = Math.min(distance[pixel], distance[pixel - width + 1] + 1.414);
    }
  }
  for (let y = height - 1; y >= 0; y -= 1) {
    for (let x = width - 1; x >= 0; x -= 1) {
      const pixel = y * width + x;
      if (x + 1 < width) distance[pixel] = Math.min(distance[pixel], distance[pixel + 1] + 1);
      if (y + 1 < height) distance[pixel] = Math.min(distance[pixel], distance[pixel + width] + 1);
      if (x + 1 < width && y + 1 < height) distance[pixel] = Math.min(distance[pixel], distance[pixel + width + 1] + 1.414);
      if (x > 0 && y + 1 < height) distance[pixel] = Math.min(distance[pixel], distance[pixel + width - 1] + 1.414);
    }
  }
  return distance;
}

function luminance(r: number, g: number, b: number): number {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * JPEG edges leave a pale rim just outside the ink. Those pixels are not paper
 * enough to join the border flood, and tracing them draws a light outline.
 * A rim pixel touches the cleared background and the solid ink. A faint outline
 * touches only pale interior, and a broad shadow is thicker than this peel.
 */
function peelBackgroundFringe(data: Uint8ClampedArray, width: number, height: number): void {
  const ink = new Uint8Array(width * height);
  for (let pixel = 0; pixel < ink.length; pixel += 1) {
    const i = pixel * 4;
    if (data[i + 3] >= 16 && !isBackgroundFringe(data[i], data[i + 1], data[i + 2])) ink[pixel] = 1;
  }
  const inkDistance = distanceToMask(ink, width, height);
  for (let pass = 0; pass < 4; pass += 1) {
    const remove: number[] = [];
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const pixel = y * width + x;
        const i = pixel * 4;
        if (data[i + 3] < 16 || !isBackgroundFringe(data[i], data[i + 1], data[i + 2])) continue;
        // Stay beside the solid ink. A faint outline around a white body is pale
        // too, but it is not sitting on a darker stroke.
        if (inkDistance[pixel] > 4) continue;
        let touchesClear = x === 0 || y === 0 || x === width - 1 || y === height - 1;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
          const xx = x + dx;
          const yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= width || yy >= height) continue;
          if (data[(yy * width + xx) * 4 + 3] < 16) touchesClear = true;
        }
        if (touchesClear) remove.push(pixel);
      }
    }
    if (!remove.length) break;
    for (const pixel of remove) {
      const i = pixel * 4;
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
      data[i + 3] = 0;
    }
  }
}

function isBackgroundFringe(r: number, g: number, b: number): boolean {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const sat = max === 0 ? 0 : (max - min) / max;
  if (luminance(r, g, b) > 210 && sat < 0.22 && 255 - min < 56) return true;
  // A blue-gray rim can sit just under the pale cutoff and still read as a halo.
  // Cream fills stay out of this, because their darkest channel is higher.
  return luminance(r, g, b) > 188 && sat < 0.24 && min < 210 && 255 - min < 96;
}

/** Fold a gray antialias of one ink back into that ink. Pale cream fills stay. */
function foldInkBlends(palette: Array<[number, number, number]>): Array<[number, number, number]> {
  const folded: Array<[number, number, number]> = [];
  for (const color of palette) {
    const next = inkBlendHost(color, palette) ?? (paleInkBlend(color, palette) ? [255, 255, 255] as [number, number, number] : color);
    if (!folded.some((existing) => distance(existing, next) < 1)) folded.push(next);
  }
  return folded;
}

/** A pale wash of the ink is paper showing through the stroke, not a fill. */
function paleInkBlend(color: [number, number, number], palette: Array<[number, number, number]>): boolean {
  if (saturation(color) >= 0.2 || luminance(color[0], color[1], color[2]) < 185) return false;
  return palette.some((candidate) => candidate !== color && luminance(candidate[0], candidate[1], candidate[2]) < 160 && liesBetweenInk(color, candidate));
}

function inkBlendHost(color: [number, number, number], palette: Array<[number, number, number]>): [number, number, number] | null {
  const sat = saturation(color);
  if (luminance(color[0], color[1], color[2]) >= 190) return null;
  let host: [number, number, number] | null = null;
  let hostLum = Infinity;
  for (const candidate of palette) {
    if (candidate === color) continue;
    // A second brand colour can be muted. Only a washed-out shade of a
    // stronger ink is folded back into that ink.
    if (sat >= saturation(candidate) - 0.2) continue;
    if (luminance(candidate[0], candidate[1], candidate[2]) >= luminance(color[0], color[1], color[2]) - 8) continue;
    if (!liesBetweenInk(color, candidate)) continue;
    const lum = luminance(candidate[0], candidate[1], candidate[2]);
    if (lum < hostLum) {
      hostLum = lum;
      host = candidate;
    }
  }
  return host;
}

function saturation(color: [number, number, number]): number {
  const max = Math.max(color[0], color[1], color[2]);
  const min = Math.min(color[0], color[1], color[2]);
  return max === 0 ? 0 : (max - min) / max;
}

function liesBetweenInk(color: [number, number, number], ink: [number, number, number]): boolean {
  const paper: [number, number, number] = [255, 255, 255];
  const ab = [paper[0] - ink[0], paper[1] - ink[1], paper[2] - ink[2]];
  const length = ab[0] * ab[0] + ab[1] * ab[1] + ab[2] * ab[2];
  if (length < 1) return false;
  const t = ((color[0] - ink[0]) * ab[0] + (color[1] - ink[1]) * ab[1] + (color[2] - ink[2]) * ab[2]) / length;
  if (t <= 0.12 || t >= 0.9) return false;
  return Math.hypot(color[0] - (ink[0] + ab[0] * t), color[1] - (ink[1] + ab[1] * t), color[2] - (ink[2] + ab[2] * t)) <= 22;
}

function buildPalette(data: Uint8ClampedArray, limit: number, minDistance = 28): Array<[number, number, number]> {
  const buckets = new Map<number, { r: number; g: number; b: number; n: number }>();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 16) continue;
    if (data[i] === 255 && data[i + 1] === 255 && data[i + 2] === 255) continue;
    const key = ((data[i] >> 3) << 10) | ((data[i + 1] >> 3) << 5) | (data[i + 2] >> 3);
    const bucket = buckets.get(key) ?? { r: 0, g: 0, b: 0, n: 0 };
    bucket.r += data[i];
    bucket.g += data[i + 1];
    bucket.b += data[i + 2];
    bucket.n += 1;
    buckets.set(key, bucket);
  }
  const ranked = [...buckets.values()]
    .sort((a, b) => b.n - a.n)
    .map((bucket) => [Math.round(bucket.r / bucket.n), Math.round(bucket.g / bucket.n), Math.round(bucket.b / bucket.n)] as [number, number, number]);
  const palette: Array<[number, number, number]> = [];
  for (const color of ranked) {
    if (palette.some((existing) => distance(existing, color) < minDistance)) continue;
    palette.push(color);
    if (palette.length === limit) break;
  }
  return palette;
}

function nearest(palette: Array<[number, number, number]>, r: number, g: number, b: number): [number, number, number] {
  let best = palette[0];
  let bestDistance = Infinity;
  for (const color of palette) {
    const next = distance(color, [r, g, b]);
    if (next < bestDistance) {
      best = color;
      bestDistance = next;
    }
  }
  return best;
}

function distance(a: [number, number, number], b: [number, number, number]): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

async function decodeRaster(file: File): Promise<Raster> {
  const bitmap = await createImageBitmap(file);
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Could not read the drawn image.');
  context.drawImage(bitmap, 0, 0);
  bitmap.close();
  const image = context.getImageData(0, 0, canvas.width, canvas.height);
  return { data: image.data, width: image.width, height: image.height };
}

async function encodePng(raster: Raster): Promise<Blob> {
  const canvas = new OffscreenCanvas(raster.width, raster.height);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Could not prepare the drawn image.');
  const imageData = context.createImageData(raster.width, raster.height);
  imageData.data.set(raster.data);
  context.putImageData(imageData, 0, 0);
  return canvas.convertToBlob({ type: 'image/png' });
}
