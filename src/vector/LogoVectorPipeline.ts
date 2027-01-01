import ImageTracer from 'imagetracerjs';
import { deltaERgb, rgbCss } from './color';
import { fitComponentContours } from './contourFit';
import { learnSeparatedPalette } from './palette';
import { extractComponents, fitPrimitive, renderPrimitive, splitConcentricRings, type MaskComponent } from './primitives';
import type { VectorQuality, VectorizeOptions } from './types';
import { inspectSvg } from './quality';
import { combineLogoScore, measureEdgeSmoothness } from './smoothness';
import { compareRasterBuffers, rasterizeSvg } from './svgRaster';
import { liftThinChains, refineLogoLabels, removeDistantSpeckles, removeSpecklesKeepingStrokes, renderTaperedRibbon, repairThinMask } from './thinStroke';

interface Rgb { r: number; g: number; b: number }
interface Lab { l: number; a: number; b: number }
interface PaletteColor { rgb: Rgb; lab: Lab; count: number }
interface Component { pixels: number[]; minX: number; minY: number; maxX: number; maxY: number; area: number }

export interface LogoPipelineResult {
  svg: string;
  quality: VectorQuality;
  palette: Rgb[];
}

/**
 * Dedicated logo pipeline.
 *
 * Brand colours are learned from source pixels and then frozen. Geometry is traced
 * from binary masks so ImageTracer cannot re-quantise those colours. Small connected
 * components are traced independently inside tight local canvases; this is important
 * for fine typography because a 5px trademark or thin tagline letter should not be
 * simplified using tolerances derived from a 1254px-wide logo canvas.
 */
export async function vectorizeLogoHighFidelity(source: ImageData, options: VectorizeOptions): Promise<LogoPipelineResult> {
  const background = estimateBackground(source);
  const keepCanvas = options.keepCanvas === true;
  const keepPaper = options.keepEnclosedWhite === true || keepCanvas;
  const foreground = buildForegroundMask(source, background, keepPaper);
  cleanSpeckles(foreground, source.width, source.height);

  const separated = learnSeparatedPalette(source, Math.max(2, Math.min(24, options.colors || 8)), background);
  const withoutLighting = dropLightingTints(separated, background);
  // A pale separator between flat petals is closer to the paper than to either
  // petal. Dropping it as lighting opens white cracks, so Describe keeps that tint.
  const learned = keepPaper
    ? keepPaperSnappedTints(withoutLighting, separated, source, background)
    : withoutLighting;
  if (keepPaper && hasOpaqueWhite(source) && !learned.some((color) => color.r > 250 && color.g > 250 && color.b > 250)) {
    learned.push({ r: 255, g: 255, b: 255 });
  }
  if (keepCanvas && !learned.some((color) => deltaERgb(color, background) < 10)) {
    learned.unshift(background);
  }
  const palette: PaletteColor[] = learned.map((rgb) => ({ rgb, lab: rgbToLab(rgb), count: 1 }));
  if (!palette.length) palette.push({ rgb: { r: 20, g: 42, b: 82 }, lab: rgbToLab({ r: 20, g: 42, b: 82 }), count: 1 });

  const labels = assignPixelsToPalette(source, foreground, palette, background, keepPaper);
  refineLogoLabels(labels, palette.map((entry) => entry.rgb), background, source.width, source.height, keepPaper);
  const layerMasks = palette.map((_, index) => makeLayerMask(labels, index, source.width, source.height));
  for (const mask of layerMasks) preserveAndCleanLayer(mask, source.width, source.height);

  const paths: string[] = [];
  const layerOrder = palette.map((_, index) => index);
  if (keepPaper) {
    // White is the paper behind the drawing. Tracing it last let a white ring
    // stroke paint over the symbol and open a hole in the middle of a stamp.
    layerOrder.sort((left, right) => Number(isPaperWhite(palette[right].rgb)) - Number(isPaperWhite(palette[left].rgb)));
  }
  if (keepCanvas) {
    layerOrder.sort((left, right) => Number(deltaERgb(palette[right].rgb, background) < 10) - Number(deltaERgb(palette[left].rgb, background) < 10));
  }
  for (const index of layerOrder) {
    const mask = layerMasks[index];
    if (!hasForeground(mask)) continue;

    const whiteLayer = keepPaper && isPaperWhite(palette[index].rgb);
    const color = rgbCss(palette[index].rgb);
    for (const chain of liftThinChains(mask, source.width, source.height)) {
      paths.push(renderTaperedRibbon(chain.points, chain.widths, color));
    }
    const { components, labels: componentLabels } = extractComponents(mask, source.width, source.height);
    const tolerances = fitTolerances(options);
    const emit = (component: MaskComponent, labels: Int32Array, allowSplit: boolean) => {
      if (allowSplit && !whiteLayer) {
        const split = splitConcentricRings(source.width, source.height, component);
        if (split) {
          for (const ring of split.rings) paths.push(renderPrimitive(ring, color));
          if (split.rings.length && split.labels) {
            for (const piece of split.leftovers) emit(piece, split.labels, false);
          } else {
            emit(component, labels, false);
          }
          return;
        }
      }
      const primitive = fitPrimitive(mask, source.width, source.height, component);
      // A straight-line fit turns a gentle wave into a chord. Letters and
      // swooshes stay filled outlines, so line primitives are not used here.
      // A white face with a symbol cut out of it is not a ring. Fitting one
      // leaves the paper beside the symbol empty.
      if (primitive && primitive.kind !== 'line' && !(whiteLayer && (primitive.kind === 'circle' || primitive.kind === 'ring'))) {
        paths.push(renderPrimitive(primitive, color));
        return;
      }
      // A trademark is a few dozen pixels across. The logo-wide corner window
      // collapses its strokes into one blob, so a mark this size is traced in
      // its own tight canvas. Smaller crumbs stay on the contour fitter first.
      const span = Math.max(component.maxX - component.minX + 1, component.maxY - component.minY + 1);
      if (span <= 64 && component.area >= 400 && component.area <= 1800) {
        paths.push(...traceMicroComponent(component, source.width, palette[index].rgb, options));
        return;
      }
      const fitted = fitComponentContours(source.width, source.height, component, labels, tolerances);
      if (fitted) {
        paths.push(`<path fill="${color}" fill-rule="evenodd" d="${fitted}"/>`);
        return;
      }
      // A tagline stem, a period, or a middle dot can be only a few pixels
      // across. Contour fitting often fails on those marks, and dropping them
      // is what erased "I" letters and the stop in "EST.". Isolated dust of the
      // same size stays out: a small mark is traced only when it sits beside
      // the rest of the artwork.
      if (component.area < 4) return;
      if (component.area < 18 && !nearSiblingInk(mask, component, source.width, source.height) && !betweenWords(mask, component, source.width, source.height)) return;
      paths.push(...traceMicroComponent(component, source.width, palette[index].rgb, options));
    };
    for (const component of components) emit(component, componentLabels, true);
  }

  const canvasFill = keepCanvas ? `<rect width="${source.width}" height="${source.height}" fill="${rgbCss(background)}"/>` : '';
  const tracedSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${source.width} ${source.height}" width="${source.width}" height="${source.height}">${canvasFill}${paths.join('')}</svg>`;
  const { svg, removedPaths } = keepPaper ? { svg: tracedSvg, removedPaths: 0 } : stripBackgroundPaths(tracedSvg, background);
  const structural = inspectSvg(svg);
  const smoothness = measureEdgeSmoothness(svg);
  const paletteRgb = palette.map((entry) => entry.rgb);
  let fidelity: { score: number; warnings: string[] };
  try {
    // Rasterize the paths directly. Chrome rejects SVG blobs in createImageBitmap,
    // and a knocked-out paper background would otherwise be compared as black ink.
    const rendered = rasterizeSvg(svg, source.width, source.height, background);
    const compared = compareRasterBuffers(source, rendered, background, paletteRgb);
    fidelity = { score: compared.score, warnings: compared.warnings };
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'SVG rasterization failed';
    fidelity = {
      score: Math.min(90, structural.score),
      warnings: [`Visual verification was unavailable (${reason}); retained the validated specialist logo trace.`],
    };
  }
  const warnings = [...structural.warnings, ...fidelity.warnings];
  if (removedPaths) warnings.push(`Removed ${removedPaths} traced canvas-noise layer${removedPaths === 1 ? '' : 's'}.`);
  if (smoothness.score < 72) {
    warnings.push(`Edge smoothness is ${smoothness.score}/100, so the quality score accounts for rough or broken outlines.`);
  }
  const score = combineLogoScore(structural.score, fidelity.score, smoothness.score);

  return {
    svg,
    palette: paletteRgb,
    quality: { ...structural, score, warnings, edgeSmoothness: smoothness.score },
  };
}

/** A pale, weakly saturated tint of a darker ink is paper lighting, not a second brand colour. */
function dropLightingTints(colors: Rgb[], background: Rgb): Rgb[] {
  const bgLum = luminance(background);
  const kept = colors.filter((color) => {
    const hsv = rgbToHsv(color);
    const nearPaper = Math.abs(luminance(color) - bgLum) < 38 && hsv.s < 0.28 && hsv.v > 0.55;
    if (!nearPaper) return true;
    return !colors.some((other) => other !== color && luminance(other) < luminance(color) - 40 && rgbToHsv(other).s > 0.15);
  });
  return kept.length ? kept : colors;
}

/** Keep a dropped pale tint when its pixels would otherwise snap to the paper and open a gap. */
function keepPaperSnappedTints(kept: Rgb[], separated: Rgb[], source: ImageData, background: Rgb): Rgb[] {
  const restored = kept.map((color) => ({ ...color }));
  const backgroundLab = rgbToLab(background);
  for (const color of separated) {
    if (restored.some((entry) => entry.r === color.r && entry.g === color.g && entry.b === color.b)) continue;
    const colorLab = rgbToLab(color);
    let samples = 0;
    let paperSnaps = 0;
    for (let i = 0; i < source.data.length; i += 16) {
      if (source.data[i + 3] < 16) continue;
      const pixel = { r: source.data[i], g: source.data[i + 1], b: source.data[i + 2] };
      const pixelLab = rgbToLab(pixel);
      if (deltaE76(pixelLab, colorLab) > 10) continue;
      samples += 1;
      const paperDistance = deltaE76(pixelLab, backgroundLab);
      let nearest = Infinity;
      for (const entry of restored) nearest = Math.min(nearest, deltaE76(pixelLab, rgbToLab(entry)));
      if (paperDistance + 1.5 < nearest) paperSnaps += 1;
    }
    if (samples >= 8 && paperSnaps / samples > 0.6) restored.push({ ...color });
  }
  return restored;
}

function fitTolerances(options: VectorizeOptions): { straight: number; curve: number; cornerDegrees: number } {
  const smoothing = Math.max(0, Math.min(100, options.smoothing)) / 100;
  const detail = Math.max(0, Math.min(100, options.detail)) / 100;
  return {
    straight: 1.2 + smoothing * 0.85 + (1 - detail) * 0.4,
    curve: 1.05 + smoothing * 0.65 + (1 - detail) * 0.3,
    cornerDegrees: 64 - smoothing * 16,
  };
}

function stripBackgroundPaths(svg: string, background: Rgb): { svg: string; removedPaths: number } {
  const backgroundLab = rgbToLab(background);
  const backgroundLuminance = luminance(background);
  let removedPaths = 0;
  const cleaned = svg.replace(/<path\b[^>]*(?:\/>|>[\s\S]*?<\/path>)/gi, (path) => {
    const fill = path.match(/fill="rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)"/i);
    if (!fill) return path;
    const rgb = { r: Number(fill[1]), g: Number(fill[2]), b: Number(fill[3]) };
    const hsv = rgbToHsv(rgb);
    const nearBackground = hsv.s < 0.12
      && deltaE76(rgbToLab(rgb), backgroundLab) < 14
      && Math.abs(luminance(rgb) - backgroundLuminance) < 24;
    if (!nearBackground) return path;
    removedPaths += 1;
    return '';
  }).replace(/<g\b[^>]*>\s*<\/g>/gi, '');
  return { svg: cleaned, removedPaths };
}

function isPaperWhite(color: Rgb): boolean {
  return color.r > 250 && color.g > 250 && color.b > 250;
}

function hasOpaqueWhite(source: ImageData): boolean {
  for (let i = 0; i < source.data.length; i += 4) {
    if (source.data[i + 3] < 16) continue;
    if (source.data[i] > 250 && source.data[i + 1] > 250 && source.data[i + 2] > 250) return true;
  }
  return false;
}

function buildForegroundMask(source: ImageData, background: Rgb, keepEnclosedWhite: boolean): Uint8Array {
  const mask = new Uint8Array(source.width * source.height);
  const bgLab = rgbToLab(background);
  const bgLum = luminance(background);
  const noise = estimateBackgroundNoise(source, background);
  const deltaThreshold = Math.max(5.5, Math.min(20, noise.deltaE95 + 2.5));
  const darkerThreshold = Math.max(8, Math.min(22, noise.luma95 + 3));
  const neutralDeltaThreshold = Math.max(12, Math.min(30, deltaThreshold * 1.8));
  for (let p = 0, i = 0; p < mask.length; p += 1, i += 4) {
    if (source.data[i + 3] < 10) continue;
    if (keepEnclosedWhite) {
      mask[p] = 1;
      continue;
    }
    const rgb = { r: source.data[i], g: source.data[i + 1], b: source.data[i + 2] };
    const hsv = rgbToHsv(rgb);
    const delta = deltaE76(rgbToLab(rgb), bgLab);
    const darker = bgLum - luminance(rgb);
    const nearCanvas = hsv.s < 0.12 && delta < 14 && Math.abs(darker) < 24;
    if (nearCanvas) continue;
    // Low-saturation JPEG/chroma noise may exceed the general Delta-E floor and
    // percolate into one canvas-sized component. Require a much stronger neutral
    // difference, while saturated brand colours retain the more sensitive gate.
    const chromaticInk = hsv.s >= 0.07 && delta >= Math.max(4.5, deltaThreshold * 0.65);
    const neutralInk = hsv.s < 0.07 && (darker >= darkerThreshold || delta >= neutralDeltaThreshold);
    if (chromaticInk || neutralInk) mask[p] = 1;
  }
  return mask;
}

function estimateBackgroundNoise(source: ImageData, background: Rgb): { deltaE95: number; luma95: number } {
  const bgLab = rgbToLab(background);
  const bgLum = luminance(background);
  const deltas: number[] = [];
  const lumas: number[] = [];
  const band = Math.max(2, Math.round(Math.min(source.width, source.height) * 0.05));
  const sx = Math.max(1, Math.floor(source.width / 100));
  const sy = Math.max(1, Math.floor(source.height / 100));
  for (let y = 0; y < source.height; y += sy) for (let x = 0; x < source.width; x += sx) {
    if (x >= band && x < source.width - band && y >= band && y < source.height - band) continue;
    const i = (y * source.width + x) * 4;
    if (source.data[i + 3] < 20) continue;
    const rgb = { r: source.data[i], g: source.data[i + 1], b: source.data[i + 2] };
    deltas.push(deltaE76(rgbToLab(rgb), bgLab));
    lumas.push(Math.abs(luminance(rgb) - bgLum));
  }
  return { deltaE95: percentile(deltas, 0.95), luma95: percentile(lumas, 0.95) };
}

function extractPaletteLab(source: ImageData, interiorMask: Uint8Array, fallbackMask: Uint8Array, background: Rgb, maxColors: number): PaletteColor[] {
  const samples = collectSamples(source, hasEnough(interiorMask, 30) ? interiorMask : fallbackMask, 70000, background);
  if (!samples.length) return [];

  const k = Math.max(2, Math.min(maxColors, 7, samples.length));
  let centres = initialiseKmeansPlusPlus(samples, k);
  let assignments: Int16Array<ArrayBufferLike> = new Int16Array(samples.length);
  for (let iteration = 0; iteration < 15; iteration += 1) {
    assignments = assignLabs(samples.map((s) => s.lab), centres);
    const next = recomputeCentres(samples, assignments, centres.length);
    if (centresConverged(centres, next)) { centres = next; break; }
    centres = next;
  }

  const clusters: PaletteColor[] = [];
  for (let c = 0; c < centres.length; c += 1) {
    const members = samples.filter((_, index) => assignments[index] === c);
    if (!members.length) continue;
    if (members.length / samples.length < 0.0008) continue;
    const rgb = exactRepresentativeRgb(members.map((m) => m.rgb));
    const hsv = rgbToHsv(rgb);
    if (hsv.v > 0.965 && hsv.s < 0.08) continue;
    clusters.push({ rgb, lab: rgbToLab(rgb), count: members.length });
  }

  clusters.sort((a, b) => b.count - a.count);
  const merged: PaletteColor[] = [];
  for (const cluster of clusters) {
    const existing = merged.find((candidate) => deltaE76(candidate.lab, cluster.lab) < 7.0);
    if (existing) {
      if (cluster.count > existing.count) { existing.rgb = cluster.rgb; existing.lab = cluster.lab; }
      existing.count += cluster.count;
    } else merged.push({ ...cluster });
  }

  const backgroundLab = rgbToLab(background);
  const backgroundLuminance = luminance(background);
  const filtered = merged.filter((candidate, index, list) => {
    const hsv = rgbToHsv(candidate.rgb);
    const backgroundDelta = deltaE76(candidate.lab, backgroundLab);
    const luminanceDelta = Math.abs(luminance(candidate.rgb) - backgroundLuminance);
    // JPEG/WebP compression creates several off-white clusters around a nominally
    // white canvas. They are not brand colours and can otherwise consume every
    // palette slot, crowding out a smaller but intentional accent such as gold.
    // Saturated accents remain eligible even when relatively bright.
    if (hsv.s < 0.12 && backgroundDelta < 14 && luminanceDelta < 24) return false;
    if (hsv.s >= 0.18) return true;
    return !list.some((other, j) => {
      if (j === index) return false;
      const oh = rgbToHsv(other.rgb);
      return oh.s > hsv.s + 0.28 && deltaE76(candidate.lab, other.lab) < 18;
    });
  });
  return mergePaletteFamilies(filtered).slice(0, maxColors);
}

function mergePaletteFamilies(colors: PaletteColor[]): PaletteColor[] {
  const families: PaletteColor[] = [];
  for (const color of [...colors].sort((a, b) => b.count - a.count)) {
    const hsv = rgbToHsv(color.rgb);
    const family = families.find((candidate) => {
      const other = rgbToHsv(candidate.rgb);
      const hueDistance = Math.min(Math.abs(hsv.h - other.h), 360 - Math.abs(hsv.h - other.h));
      return hueDistance < 42
        && deltaE76(color.lab, candidate.lab) < 30
        && Math.abs(hsv.v - other.v) < 0.42;
    });
    if (family) family.count += color.count;
    else families.push({ ...color });
  }
  return families;
}

function assignPixelsToPalette(source: ImageData, foreground: Uint8Array, palette: PaletteColor[], background: Rgb, keepEnclosedWhite: boolean): Int16Array {
  const labels = new Int16Array(foreground.length); labels.fill(-1);
  const bgLab = rgbToLab(background);
  for (let p = 0, i = 0; p < foreground.length; p += 1, i += 4) {
    if (!foreground[p]) continue;
    const rgb = { r: source.data[i], g: source.data[i + 1], b: source.data[i + 2] };
    const lab = rgbToLab(rgb);
    let best = 0; let bestD = Infinity;
    for (let c = 0; c < palette.length; c += 1) {
      const d = deltaE76(lab, palette[c].lab);
      if (d < bestD) { bestD = d; best = c; }
    }
    const bgD = deltaE76(lab, bgLab);
    if (!keepEnclosedWhite && bgD + 1.5 < bestD && bestD > 12) continue;
    labels[p] = best;
  }
  return labels;
}

function makeLayerMask(labels: Int16Array, layer: number, width: number, height: number): Uint8Array {
  const mask = new Uint8Array(width * height);
  for (let i = 0; i < labels.length; i += 1) if (labels[i] === layer) mask[i] = 1;
  return mask;
}

function preserveAndCleanLayer(mask: Uint8Array, width: number, height: number): void {
  const copy = mask.slice();
  for (let y = 1; y < height - 1; y += 1) for (let x = 1; x < width - 1; x += 1) {
    const p = y * width + x;
    if (copy[p]) continue;
    let neighbours = 0;
    for (let dy = -1; dy <= 1; dy += 1) for (let dx = -1; dx <= 1; dx += 1) if (dx || dy) neighbours += copy[(y + dy) * width + x + dx];
    if (neighbours >= 7) mask[p] = 1;
  }
  repairThinMask(mask, width, height);
  removeSpecklesKeepingStrokes(mask, width, height, Math.max(3, Math.round((width * height) / 150_000)));
  removeDistantSpeckles(mask, width, height);
}

/**
 * Trace a fine connected component in its own padded local coordinate system.
 * Local tracing is the key detail: a 20x8 tagline glyph is no longer simplified
 * as though it lived on a 1254x1254 canvas. The resulting path is translated back
 * into the original logo coordinate system and remains independently editable.
 */
function traceMicroComponent(component: Component, sourceWidth: number, color: Rgb, options: VectorizeOptions): string[] {
  const padding = 3;
  const originX = Math.max(0, component.minX - padding);
  const originY = Math.max(0, component.minY - padding);
  const localWidth = component.maxX - component.minX + 1 + padding * 2;
  const localHeight = component.maxY - component.minY + 1 + padding * 2;
  const image = new ImageData(localWidth, localHeight);
  const data = image.data;

  for (let i = 0; i < data.length; i += 4) {
    data[i] = 255; data[i + 1] = 255; data[i + 2] = 255; data[i + 3] = 255;
  }
  for (const p of component.pixels) {
    const x = p % sourceWidth;
    const y = Math.floor(p / sourceWidth);
    const lx = x - originX;
    const ly = y - originY;
    if (lx < 0 || ly < 0 || lx >= localWidth || ly >= localHeight) continue;
    const i = (ly * localWidth + lx) * 4;
    data[i] = 0; data[i + 1] = 0; data[i + 2] = 0; data[i + 3] = 255;
  }

  const detail = Math.max(0.94, options.detail / 100);
  const traceOptions = {
    ltres: Math.max(0.035, 0.12 - detail * 0.075),
    qtres: Math.max(0.05, 0.17 - detail * 0.11),
    pathomit: 0,
    rightangleenhance: true,
    colorsampling: 0,
    numberofcolors: 2,
    mincolorratio: 0,
    colorquantcycles: 1,
    layering: 0,
    strokewidth: 0,
    linefilter: false,
    scale: 1,
    roundcoords: 7,
    viewbox: true,
    desc: false,
    blurradius: 0,
    blurdelta: 0,
  } as Parameters<typeof ImageTracer.imagedataToSVG>[1];

  const traced = ImageTracer.imagedataToSVG(image, traceOptions);
  const tags = extractColoredPaths(traced, color);
  return tags.map((tag) => `<g transform="translate(${originX} ${originY})">${tag}</g>`);
}

function extractColoredPaths(svg: string, color: Rgb): string[] {
  const tags = svg.match(/<path\b[^>]*\/>|<path\b[^>]*>[\s\S]*?<\/path>/g) ?? [];
  const retained: string[] = [];
  for (const tag of tags) {
    const fill = tag.match(/fill="rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)"/);
    if (!fill) continue;
    const r = Number(fill[1]), g = Number(fill[2]), b = Number(fill[3]);
    if (r > 220 && g > 220 && b > 220) continue;
    const painted = tag
      .replace(/fill="rgb\([^"]+\)"/, `fill="rgb(${color.r},${color.g},${color.b})"`)
      .replace(/\sstroke="rgb\(\s*0\s*,\s*0\s*,\s*0\s*\)"/g, '')
      .replace(/\sstroke-width="0"/g, '');
    retained.push(painted);
  }
  return retained;
}

function collectSamples(source: ImageData, mask: Uint8Array, limit: number, background: Rgb): Array<{ rgb: Rgb; lab: Lab }> {
  const backgroundLab = rgbToLab(background);
  const backgroundLuminance = luminance(background);
  let count = 0;
  for (let p = 0, i = 0; p < mask.length; p += 1, i += 4) {
    if (!mask[p]) continue;
    const rgb = { r: source.data[i], g: source.data[i + 1], b: source.data[i + 2] };
    if (isPaletteInk(rgb, backgroundLab, backgroundLuminance)) count += 1;
  }
  const step = Math.max(1, Math.floor(count / limit));
  const out: Array<{ rgb: Rgb; lab: Lab }> = []; let seen = 0;
  for (let p = 0, i = 0; p < mask.length; p += 1, i += 4) {
    if (!mask[p]) continue;
    const rgb = { r: source.data[i], g: source.data[i + 1], b: source.data[i + 2] };
    if (!isPaletteInk(rgb, backgroundLab, backgroundLuminance)) continue;
    if ((seen++ % step) !== 0) continue;
    out.push({ rgb, lab: rgbToLab(rgb) });
  }
  return out;
}

function isPaletteInk(rgb: Rgb, backgroundLab: Lab, backgroundLuminance: number): boolean {
  const hsv = rgbToHsv(rgb);
  if (hsv.s >= 0.12) return true;
  return deltaE76(rgbToLab(rgb), backgroundLab) >= 14 || Math.abs(luminance(rgb) - backgroundLuminance) >= 24;
}

function initialiseKmeansPlusPlus(samples: Array<{ rgb: Rgb; lab: Lab }>, k: number): Lab[] {
  const centres: Lab[] = [samples[Math.floor(samples.length / 2)].lab];
  while (centres.length < k) {
    let bestSample = samples[0].lab; let bestDistance = -1;
    for (const sample of samples) {
      const nearest = Math.min(...centres.map((c) => deltaE76(sample.lab, c)));
      if (nearest > bestDistance) { bestDistance = nearest; bestSample = sample.lab; }
    }
    centres.push({ ...bestSample });
  }
  return centres;
}

function assignLabs(samples: Lab[], centres: Lab[]): Int16Array {
  const assignments = new Int16Array(samples.length);
  samples.forEach((sample, index) => { let best = 0, distance = Infinity; centres.forEach((centre, c) => { const d = deltaE76(sample, centre); if (d < distance) { distance = d; best = c; } }); assignments[index] = best; });
  return assignments;
}

function recomputeCentres(samples: Array<{ rgb: Rgb; lab: Lab }>, assignments: Int16Array, k: number): Lab[] {
  const sums = Array.from({ length: k }, () => ({ l: 0, a: 0, b: 0, n: 0 }));
  samples.forEach((sample, index) => { const s = sums[assignments[index]]; s.l += sample.lab.l; s.a += sample.lab.a; s.b += sample.lab.b; s.n += 1; });
  return sums.map((s) => s.n ? { l: s.l / s.n, a: s.a / s.n, b: s.b / s.n } : { l: 0, a: 0, b: 0 });
}
function centresConverged(a: Lab[], b: Lab[]): boolean { return a.every((centre, index) => deltaE76(centre, b[index]) < 0.25); }

function exactRepresentativeRgb(colors: Rgb[]): Rgb {
  const bins = new Map<number, Rgb[]>();
  for (const color of colors) {
    const key = ((color.r >> 2) << 12) | ((color.g >> 2) << 6) | (color.b >> 2);
    const bucket = bins.get(key) ?? []; bucket.push(color); bins.set(key, bucket);
  }
  const winner = [...bins.values()].sort((a, b) => b.length - a.length)[0] ?? colors;
  return { r: Math.round(median(winner.map((c) => c.r))), g: Math.round(median(winner.map((c) => c.g))), b: Math.round(median(winner.map((c) => c.b))) };
}

function estimateBackground(source: ImageData): Rgb {
  const colors: Rgb[] = []; const band = Math.max(2, Math.round(Math.min(source.width, source.height) * 0.05));
  const sx = Math.max(1, Math.floor(source.width / 90)), sy = Math.max(1, Math.floor(source.height / 90));
  for (let y = 0; y < source.height; y += sy) for (let x = 0; x < source.width; x += sx) {
    if (x >= band && x < source.width - band && y >= band && y < source.height - band) continue;
    const i = (y * source.width + x) * 4; if (source.data[i + 3] < 20) continue;
    colors.push({ r: source.data[i], g: source.data[i + 1], b: source.data[i + 2] });
  }
  return colors.length ? exactRepresentativeRgb(colors) : { r: 255, g: 255, b: 255 };
}

function cleanSpeckles(mask: Uint8Array, width: number, height: number): void {
  // Scale the speckle floor with the canvas. A two-pixel fragment on a 3000px
  // source is background noise, while genuine trademark dots and tagline glyphs
  // remain comfortably above this conservative threshold.
  removeSpecklesKeepingStrokes(mask, width, height, Math.max(2, Math.round((width * height) / 450_000)));
  removeDistantSpeckles(mask, width, height);
}
function betweenWords(mask: Uint8Array, component: MaskComponent, width: number, height: number): boolean {
  const span = Math.max(component.maxX - component.minX + 1, component.maxY - component.minY + 1);
  if (span > 6) return false;
  const midY = Math.round((component.minY + component.maxY) / 2);
  const reach = 22;
  let left = false;
  let right = false;
  for (let dx = 1; dx <= reach; dx += 1) {
    const lx = component.minX - dx;
    const rx = component.maxX + dx;
    if (lx >= 0 && mask[midY * width + lx]) left = true;
    if (rx < width && mask[midY * width + rx]) right = true;
  }
  return left && right;
}
function nearSiblingInk(mask: Uint8Array, component: MaskComponent, width: number, height: number): boolean {
  const radius = 10;
  const owned = new Set(component.pixels);
  for (let y = Math.max(0, component.minY - radius); y <= Math.min(height - 1, component.maxY + radius); y += 1) {
    for (let x = Math.max(0, component.minX - radius); x <= Math.min(width - 1, component.maxX + radius); x += 1) {
      const index = y * width + x;
      if (mask[index] && !owned.has(index)) return true;
    }
  }
  return false;
}
function hasForeground(mask: Uint8Array): boolean { return mask.some((v) => v === 1); }
function hasEnough(mask: Uint8Array, minimum: number): boolean { let n = 0; for (const value of mask) if (value && ++n >= minimum) return true; return false; }
function luminance(p: Rgb): number { return 0.2126 * p.r + 0.7152 * p.g + 0.0722 * p.b; }
function median(values: number[]): number { const s = values.slice().sort((a, b) => a - b), m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
function percentile(values: number[], quantile: number): number {
  if (!values.length) return 0;
  const sorted = values.slice().sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.max(0, Math.floor((sorted.length - 1) * quantile)))];
}
function deltaE76(a: Lab, b: Lab): number { return Math.hypot(a.l - b.l, a.a - b.a, a.b - b.b); }
function rgbToHsv(p: Rgb): { h: number; s: number; v: number } { const r = p.r / 255, g = p.g / 255, b = p.b / 255, max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min; let h = 0; if (d) { if (max === r) h = 60 * (((g - b) / d) % 6); else if (max === g) h = 60 * ((b - r) / d + 2); else h = 60 * ((r - g) / d + 4); } if (h < 0) h += 360; return { h, s: max === 0 ? 0 : d / max, v: max }; }
function rgbToLab(rgb: Rgb): Lab {
  const linear = [rgb.r, rgb.g, rgb.b].map((value) => { const v = value / 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  const x = (linear[0] * 0.4124 + linear[1] * 0.3576 + linear[2] * 0.1805) / 0.95047;
  const y = linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
  const z = (linear[0] * 0.0193 + linear[1] * 0.1192 + linear[2] * 0.9505) / 1.08883;
  const f = (v: number) => v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116;
  const fx = f(x), fy = f(y), fz = f(z);
  return { l: 116 * fy - 16, a: 500 * (fx - fy), b: 200 * (fy - fz) };
}
