import { describe, expect, it } from 'vitest';
import { deltaERgb } from './color';
import { ventureMarkFixture } from './fixtures';
import { JsVectorEngine } from './JsVectorEngine';
import { DEFAULT_OPTIONS } from './presets';
import { combineLogoScore, measureEdgeSmoothness } from './smoothness';
import { rasterizeSvg } from './svgRaster';

/**
 * Counts from the same synthetic mark before this fitter: ImageTracer left
 * 320 paths and 10,513 nodes, and the quality score sat at 90.
 */
const BEFORE = { paths: 320, nodes: 10513, score: 90 };

const engine = new JsVectorEngine();

describe('venture mark logo', () => {
  it('fits a uniform ring, a continuous wave and crisp inks', async () => {
    const fixture = ventureMarkFixture();
    const result = await engine.vectorizeImageData(fixture.image, DEFAULT_OPTIONS.logo);
    const ring = result.svg.match(/<circle\b[^>]*cx="([\d.]+)"[^>]*cy="([\d.]+)"[^>]*r="([\d.]+)"[^>]*stroke-width="([\d.]+)"/);
    expect(ring, result.svg.slice(0, 240)).not.toBeNull();
    expect(Number(ring?.[1])).toBeCloseTo(fixture.ring.cx, 0);
    expect(Number(ring?.[2])).toBeCloseTo(fixture.ring.cy, 0);
    expect(Number(ring?.[3])).toBeGreaterThan(80);
    expect(Number(ring?.[3])).toBeLessThan(94);
    expect(Number(ring?.[4])).toBeGreaterThan(12);
    expect(Number(ring?.[4])).toBeLessThan(17);

    const colours = uniqueColours(result.svg);
    expect(colours.length).toBeLessThanOrEqual(4);
    expect(nearest(colours, fixture.blue)).toBeLessThan(8);
    expect(nearest(colours, fixture.ink)).toBeLessThan(8);
    for (const colour of colours) {
      const distance = Math.min(...fixture.inks.map((ink) => deltaERgb(colour, ink)));
      expect(distance, JSON.stringify(colour)).toBeLessThan(36);
    }

    expect(result.quality.paths).toBeLessThan(BEFORE.paths / 4);
    expect(result.quality.nodesApprox).toBeLessThan(BEFORE.nodes / 4);
    expect(result.quality.edgeSmoothness ?? 0).toBeGreaterThanOrEqual(90);
    expect(waveCoverage(fixture, result.svg)).toBeGreaterThanOrEqual(0.85);
    expect(result.quality.score).toBeGreaterThan(70);
  });
});

describe('logo quality score', () => {
  it('scores a speckled staircase well below a clean outline', () => {
    const rough = staircaseSvg();
    const clean = '<svg xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2" width="80" height="40" fill="rgb(20,20,20)"/></svg>';
    const roughSmooth = measureEdgeSmoothness(rough).score;
    const cleanSmooth = measureEdgeSmoothness(clean).score;
    expect(cleanSmooth - roughSmooth).toBeGreaterThanOrEqual(30);
    expect(combineLogoScore(100, 92, roughSmooth)).toBeLessThan(70);
    expect(combineLogoScore(100, 92, cleanSmooth)).toBeGreaterThan(85);
  });
});

function uniqueColours(svg: string): Array<{ r: number; g: number; b: number }> {
  const found = new Map<string, { r: number; g: number; b: number }>();
  for (const match of svg.matchAll(/(?:fill|stroke)="rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)"/g)) {
    const color = { r: Number(match[1]), g: Number(match[2]), b: Number(match[3]) };
    if (color.r > 245 && color.g > 245 && color.b > 245) continue;
    found.set(`${color.r},${color.g},${color.b}`, color);
  }
  return [...found.values()];
}

function nearest(colours: Array<{ r: number; g: number; b: number }>, ink: { r: number; g: number; b: number }): number {
  return Math.min(...colours.map((color) => deltaERgb(color, ink)));
}

function waveCoverage(fixture: ReturnType<typeof ventureMarkFixture>, svg: string): number {
  const rendered = rasterizeSvg(svg, fixture.width, fixture.height, { r: 255, g: 255, b: 255 });
  let hit = 0;
  for (const [x, y] of fixture.wave) {
    let covered = false;
    for (let dy = -4; dy <= 4 && !covered; dy += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const px = Math.round(x + dx);
        const py = Math.round(y + dy);
        if (px < 0 || py < 0 || px >= fixture.width || py >= fixture.height) continue;
        const index = (py * fixture.width + px) * 4;
        if (rendered[index + 2] > rendered[index] + 30 && rendered[index + 2] > 100) covered = true;
      }
    }
    if (covered) hit += 1;
  }
  return hit / fixture.wave.length;
}

function staircaseSvg(): string {
  const commands = ['M0 0'];
  for (let index = 0; index < 80; index += 1) {
    commands.push(`L${index + 1} ${index % 2}`);
    commands.push(`L${index + 1} ${(index + 1) % 2}`);
  }
  commands.push('L80 4 L0 4 Z');
  return `<svg xmlns="http://www.w3.org/2000/svg"><path fill="rgb(10,10,10)" d="${commands.join(' ')}"/></svg>`;
}
