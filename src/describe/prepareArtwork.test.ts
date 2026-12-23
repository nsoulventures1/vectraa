import { describe, expect, it } from 'vitest';
import { clearDescribedOpenings, closeCenterStampRing, closeStampRings, cropDescribedRaster, dropUnrequestedScenery, flattenDescribedRaster, isolateDescribedBackground, isBlankArtwork, keepLineArtPaper, type Raster } from './prepareArtwork';

function isolated(paint: (x: number, y: number) => [number, number, number], width: number, height: number): Raster {
  return cropDescribedRaster(isolateDescribedBackground(raster(width, height, paint)));
}

function isolatedFrom(source: Raster): Raster {
  return cropDescribedRaster(isolateDescribedBackground(source));
}

function raster(width: number, height: number, paint: (x: number, y: number) => [number, number, number]): Raster {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const [r, g, b] = paint(x, y);
      const i = (y * width + x) * 4;
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
      data[i + 3] = 255;
    }
  }
  return { data, width, height };
}

describe('describe artwork prep', () => {
  it('treats a nearly white canvas as blank and a drawn mark as artwork', () => {
    const blank = raster(40, 40, () => [252, 252, 250]);
    const drawn = raster(40, 40, (x, y) => (x > 12 && x < 28 && y > 12 && y < 28 ? [20, 70, 140] : [255, 255, 255]));
    expect(isBlankArtwork(blank)).toBe(true);
    expect(isBlankArtwork(drawn)).toBe(false);
  });

  it('turns line art into black ink and crops the empty frame', () => {
    const source = raster(80, 80, (x, y) => (x > 30 && x < 50 && y > 34 && y < 46 ? [40, 40, 40] : [250, 250, 250]));
    const flat = flattenDescribedRaster(isolateDescribedBackground(source), 'line-art');
    const cropped = cropDescribedRaster(flat);
    expect(cropped.width).toBeLessThan(source.width);
    expect(cropped.height).toBeLessThan(source.height);
    const center = ((Math.floor(cropped.height / 2) * cropped.width) + Math.floor(cropped.width / 2)) * 4;
    expect([...cropped.data.slice(center, center + 3)]).toEqual([16, 16, 16]);
    expect([...cropped.data.slice(0, 3)]).toEqual([255, 255, 255]);
  });

  it('snaps a shaded logo to a small solid palette and drops pale background noise', () => {
    const source = raster(80, 80, (x, y) => {
      if (x > 28 && x < 52 && y > 28 && y < 52) return x < 40 ? [30, 80, 150] : [48, 96, 162];
      return [248, 249, 247];
    });
    const flat = flattenDescribedRaster(isolateDescribedBackground(source), 'logo');
    const colors = new Set<string>();
    for (let i = 0; i < flat.data.length; i += 4) colors.add(`${flat.data[i]},${flat.data[i + 1]},${flat.data[i + 2]}`);
    expect(colors.has('255,255,255')).toBe(true);
    expect(colors.size).toBeLessThanOrEqual(3);
    const cropped = cropDescribedRaster(flat);
    expect(cropped.width).toBeLessThan(70);
  });

  it('clears only border-connected white and keeps white enclosed by the drawing', () => {
    const source = raster(40, 40, (x, y) => {
      const ring = x >= 10 && x <= 29 && y >= 10 && y <= 29 && (x === 10 || x === 29 || y === 10 || y === 29);
      return ring ? [20, 40, 80] : [255, 255, 255];
    });
    const isolated = isolateDescribedBackground(source);
    const outside = (2 * 40 + 2) * 4;
    const inside = (20 * 40 + 20) * 4;
    expect(isolated.data[outside + 3]).toBe(0);
    expect([...isolated.data.slice(inside, inside + 4)]).toEqual([255, 255, 255, 255]);
  });

  it('keeps a white body enclosed by a faint outline on a white canvas', () => {
    const source = raster(48, 48, (x, y) => {
      const outline = x >= 12 && x <= 35 && y >= 12 && y <= 35 && (x === 12 || x === 35 || y === 12 || y === 35);
      if (outline) return [246, 246, 246];
      if (x > 12 && x < 35 && y > 12 && y < 35) return [254, 254, 254];
      return [255, 255, 255];
    });
    const isolated = isolateDescribedBackground(source);
    const outside = (2 * 48 + 2) * 4;
    const body = (24 * 48 + 24) * 4;
    expect(isolated.data[outside + 3]).toBe(0);
    expect(isolated.data[body + 3]).toBe(255);
    expect(isolated.data[body]).toBeGreaterThan(250);
  });

  it('restores a white body left open between separate parts of one object', () => {
    const source = raster(120, 120, (x, y) => {
      const window = x >= 40 && x <= 80 && y >= 24 && y <= 42;
      const leftWheel = (x - 46) ** 2 + (y - 86) ** 2 <= 64;
      const rightWheel = (x - 74) ** 2 + (y - 86) ** 2 <= 64;
      const bumper = x >= 84 && x <= 96 && y >= 48 && y <= 70;
      if (window || leftWheel || rightWheel || bumper) return [30, 60, 110];
      return [255, 255, 255];
    });
    const isolated = isolateDescribedBackground(source);
    const outside = (2 * 120 + 2) * 4;
    const body = (60 * 120 + 60) * 4;
    expect(isolated.data[outside + 3]).toBe(0);
    expect([...isolated.data.slice(body, body + 4)]).toEqual([255, 255, 255, 255]);
  });

  it('leaves the gap between two solid hills transparent', () => {
    const source = raster(120, 80, (x, y) => {
      const lower = y >= 48 && y <= 68 && x >= 10 && x <= 110;
      const upper = y >= 16 && y <= 34 && x >= 28 && x <= 92;
      if (lower) return [12, 48, 68];
      if (upper) return [240, 140, 60];
      return [255, 255, 255];
    });
    const isolated = isolateDescribedBackground(source);
    const gap = (41 * 120 + 60) * 4;
    expect(isolated.data[gap + 3]).toBe(0);
  });

  it('clears a pale rim outside the ink and keeps a cream fill', () => {
    const source = raster(48, 48, (x, y) => {
      const dx = x - 24;
      const dy = y - 24;
      const d = Math.hypot(dx, dy);
      if (d <= 12) return [214, 196, 168];
      if (d <= 15) return [20, 40, 80];
      if (d <= 17) return [214, 228, 236];
      return [255, 255, 255];
    });
    const isolated = isolateDescribedBackground(source);
    const rim = (24 * 48 + 41) * 4;
    const fill = (24 * 48 + 24) * 4;
    expect(isolated.data[rim + 3]).toBe(0);
    expect([...isolated.data.slice(fill, fill + 3)]).toEqual([214, 196, 168]);
    expect(isolated.data[fill + 3]).toBe(255);
  });

  it('clears a blue-gray rim outside the ink', () => {
    const source = raster(48, 48, (x, y) => {
      const d = Math.hypot(x - 24, y - 24);
      if (d <= 12) return [17, 67, 128];
      if (d <= 15) return [180, 203, 228];
      return [255, 255, 255];
    });
    const isolated = isolateDescribedBackground(source);
    const rim = (24 * 48 + 38) * 4;
    const ink = (24 * 48 + 24) * 4;
    expect(isolated.data[rim + 3]).toBe(0);
    expect(isolated.data[ink + 3]).toBe(255);
  });

  it('folds a gray shade of the ink back into that ink', () => {
    const source = raster(40, 40, (x, y) => {
      if (x > 10 && x < 18 && y > 8 && y < 32) return [84, 108, 116];
      if (x >= 18 && x < 30 && y > 8 && y < 32) return [2, 45, 61];
      return [255, 255, 255];
    });
    const flat = flattenDescribedRaster(isolateDescribedBackground(source), 'logo');
    const shade = (20 * 40 + 14) * 4;
    const ink = (20 * 40 + 22) * 4;
    expect([...flat.data.slice(shade, shade + 3)]).toEqual([...flat.data.slice(ink, ink + 3)]);
  });

  it('turns a pale wash of the ink into white', () => {
    const source = raster(40, 40, (x, y) => {
      if (x > 10 && x < 18 && y > 8 && y < 32) return [178, 196, 204];
      if (x >= 18 && x < 30 && y > 8 && y < 32) return [2, 45, 61];
      return [255, 255, 255];
    });
    const flat = flattenDescribedRaster(isolateDescribedBackground(source), 'logo');
    const wash = (20 * 40 + 14) * 4;
    expect([...flat.data.slice(wash, wash + 3)]).toEqual([255, 255, 255]);
  });

  it('keeps a muted brand colour beside a darker ink', () => {
    const source = raster(40, 40, (x, y) => {
      if (x > 8 && x < 20 && y > 8 && y < 32) return [54, 65, 74];
      if (x >= 20 && x < 32 && y > 8 && y < 32) return [65, 90, 98];
      return [255, 255, 255];
    });
    const flat = flattenDescribedRaster(isolateDescribedBackground(source), 'logo');
    const teal = (20 * 40 + 26) * 4;
    expect(flat.data[teal + 1]).toBeGreaterThan(flat.data[teal] + 15);
  });

  it('opens a ring hole and a spoked wheel, and keeps painted white fills', () => {
    const key = isolated((x, y) => {
      const ring = Math.hypot(x - 28, y - 28);
      if (ring >= 12 && ring <= 22) return [17, 67, 128];
      return [255, 255, 255];
    }, 56, 56);
    const openedKey = clearDescribedOpenings(key);
    expect(openedKey.data[(28 * 56 + 28) * 4 + 3]).toBe(0);
    expect(openedKey.data[(28 * 56 + 45) * 4 + 3]).toBe(255);

    const face = isolated((x, y) => {
      const dx = x - 40;
      const dy = y - 40;
      const d = Math.hypot(dx, dy);
      if (d >= 30 && d <= 36) return [20, 20, 20];
      if (x > 28 && x < 52 && y > 34 && y < 42) return [20, 20, 20];
      return [255, 255, 255];
    }, 80, 80);
    const keptFace = clearDescribedOpenings(face);
    expect(keptFace.data[(22 * 80 + 40) * 4 + 3]).toBe(255);

    const wheel = isolated((x, y) => {
      const dx = x - 48;
      const dy = y - 48;
      const d = Math.hypot(dx, dy);
      if (d >= 34 && d <= 40) return [30, 30, 30];
      if (d <= 4) return [30, 30, 30];
      if (d < 34) {
        for (let spoke = 0; spoke < 12; spoke += 1) {
          const angle = (spoke / 12) * Math.PI * 2;
          const along = dx * Math.cos(angle) + dy * Math.sin(angle);
          const across = Math.abs(-dx * Math.sin(angle) + dy * Math.cos(angle));
          if (along > 4 && along < 34 && across <= 1.2) return [30, 30, 30];
        }
      }
      return [255, 255, 255];
    }, 96, 96);
    const openedWheel = clearDescribedOpenings(wheel);
    let gapAlpha = 255;
    for (let y = 0; y < openedWheel.height && gapAlpha === 255; y += 1) {
      for (let x = 0; x < openedWheel.width; x += 1) {
        const d = Math.hypot(x - 48, y - 48);
        const i = (y * openedWheel.width + x) * 4;
        if (d > 14 && d < 26 && wheel.data[i] > 250) {
          gapAlpha = openedWheel.data[i + 3];
          break;
        }
      }
    }
    expect(gapAlpha).toBe(0);
    expect(openedWheel.data[(48 * 96 + 86) * 4 + 3]).toBe(255);
  });

  it('folds a thin colour rim on the outline and keeps a thick colour patch', () => {
    const source = raster(48, 48, (x, y) => {
      const outline = x >= 8 && x <= 39 && y >= 8 && y <= 39 && (x <= 11 || x >= 36 || y <= 11 || y >= 36);
      if (outline) return [1, 3, 40];
      if (x >= 12 && x <= 13 && y >= 12 && y <= 35) return [210, 94, 87];
      if (x >= 18 && x <= 30 && y >= 18 && y <= 30) return [210, 94, 87];
      if (x > 11 && x < 36 && y > 11 && y < 36) return [237, 136, 51];
      return [255, 255, 255];
    });
    const flat = flattenDescribedRaster(isolateDescribedBackground(source), 'logo');
    const rim = (20 * 48 + 12) * 4;
    const patch = (24 * 48 + 24) * 4;
    expect([...flat.data.slice(rim, rim + 3)]).toEqual([1, 3, 40]);
    expect([...flat.data.slice(patch, patch + 3)]).toEqual([210, 94, 87]);
  });

  it('turns a gray stamp ring into solid ink', () => {
    const source = raster(40, 40, (x, y) => {
      const ring = Math.hypot(x - 20, y - 20);
      if (ring >= 14 && ring <= 17) return [43, 49, 51];
      if (x > 16 && x < 24 && y > 16 && y < 24) return [253, 155, 11];
      return [255, 255, 255];
    });
    const flat = flattenDescribedRaster(isolateDescribedBackground(source), 'stamp');
    const ring = (20 * 40 + 35) * 4;
    const fill = (20 * 40 + 20) * 4;
    expect([...flat.data.slice(ring, ring + 3)]).toEqual([18, 20, 24]);
    expect([...flat.data.slice(fill, fill + 3)]).toEqual([253, 155, 11]);
  });

  it('folds dark outline fringe back into the main dark ink', () => {
    const source = raster(48, 48, (x, y) => {
      if (x > 10 && x < 38 && y > 10 && y < 38) return [1, 3, 40];
      if (x > 8 && x < 40 && y > 8 && y < 40) return [43, 13, 11];
      return [255, 255, 255];
    });
    const flat = flattenDescribedRaster(isolateDescribedBackground(source), 'logo');
    const ink = (24 * 48 + 24) * 4;
    const fringe = (9 * 48 + 24) * 4;
    expect([...flat.data.slice(fringe, fringe + 3)]).toEqual([...flat.data.slice(ink, ink + 3)]);
  });

  it('opens a compact key-bow hole even when the same ink also holds painted snow', () => {
    const source = raster(80, 48, (x, y) => {
      const bow = Math.hypot(x - 22, y - 24);
      if (bow >= 10 && bow <= 18) return [20, 140, 150];
      if (x > 36 && x < 70 && y > 18 && y < 30) return [20, 140, 150];
      if (x > 48 && x < 62 && y > 8 && y < 18) return [20, 70, 90];
      return [255, 255, 255];
    });
    // Paint a snow cap on the mountain so the hole is not the only enclosed white.
    for (let y = 10; y < 16; y += 1) {
      for (let x = 52; x < 58; x += 1) {
        const i = (y * 80 + x) * 4;
        source.data[i] = 255;
        source.data[i + 1] = 255;
        source.data[i + 2] = 255;
      }
    }
    const opened = clearDescribedOpenings(isolatedFrom(source));
    expect(opened.data[(24 * opened.width + 22) * 4 + 3]).toBe(0);
  });

  it('closes short gaps in a stamp ring and leaves a short arc open', () => {
    const ring = raster(80, 80, (x, y) => {
      const d = Math.hypot(x - 40, y - 40);
      if (d < 28 || d > 34) return [255, 255, 255];
      const angle = Math.atan2(y - 40, x - 40);
      if (angle > 0.2 && angle < 0.55) return [255, 255, 255];
      return [160, 40, 40];
    });
    const closed = closeStampRings(ring);
    const gap = (51 * 80 + 69) * 4;
    expect(ring.data[gap]).toBeGreaterThan(250);
    expect(closed.data[gap]).toBeLessThan(200);

    const dashed = raster(120, 120, (x, y) => {
      const d = Math.hypot(x - 60, y - 60);
      if (d < 46 || d > 52) return [255, 255, 255];
      const angle = Math.atan2(y - 60, x - 60);
      const dash = Math.floor(((angle + Math.PI) / (Math.PI * 2)) * 36);
      return dash % 2 === 0 ? [20, 20, 20] : [255, 255, 255];
    });
    const sealed = closeStampRings(dashed);
    let open = 0;
    for (let step = 0; step < 360; step += 1) {
      const angle = (step / 360) * Math.PI * 2;
      const x = Math.round(60 + Math.cos(angle) * 49);
      const y = Math.round(60 + Math.sin(angle) * 49);
      if (sealed.data[(y * 120 + x) * 4] > 200) open += 1;
    }
    expect(open).toBe(0);

    const arc = raster(80, 80, (x, y) => {
      const d = Math.hypot(x - 40, y - 40);
      if (d < 28 || d > 34) return [255, 255, 255];
      const angle = Math.atan2(y - 40, x - 40);
      if (angle < -0.4 || angle > 0.4) return [255, 255, 255];
      return [160, 40, 40];
    });
    const left = closeStampRings(arc);
    expect(left.data[(40 * 80 + 8) * 4]).toBeGreaterThan(250);
  });

  it('darkens pale steam and leaves a white rim white', () => {
    const source = raster(40, 40, (x, y) => {
      if (x > 8 && x < 32 && y > 8 && y < 14) return [236, 248, 250];
      if (x > 8 && x < 32 && y >= 14 && y < 18) return [255, 255, 255];
      if (x > 8 && x < 32 && y >= 18 && y < 32) return [40, 90, 110];
      return [255, 255, 255];
    });
    const flat = flattenDescribedRaster(isolateDescribedBackground(source), 'logo');
    const steam = (10 * 40 + 20) * 4;
    const rim = (16 * 40 + 20) * 4;
    expect(flat.data[steam]).toBeLessThan(230);
    expect([...flat.data.slice(rim, rim + 3)]).toEqual([255, 255, 255]);
  });

  it('keeps white paper inside an open line-art mountain', () => {
    const source = raster(80, 60, (x, y) => {
      const left = Math.abs(y - (48 - (x - 10) * 0.7)) <= 1 && x >= 10 && x <= 40;
      const right = Math.abs(y - (20 + (x - 40) * 0.7)) <= 1 && x >= 40 && x <= 70;
      if (left || right) return [16, 16, 16];
      return [255, 255, 255];
    });
    const kept = keepLineArtPaper(flattenDescribedRaster(isolateDescribedBackground(source), 'line-art'));
    const inside = (40 * 80 + 40) * 4;
    const sky = (8 * 80 + 8) * 4;
    expect(kept.data[inside + 3]).toBe(255);
    expect(kept.data[sky + 3]).toBe(0);
    const beside = (40 * 80 + 4) * 4;
    expect(kept.data[beside + 3]).toBe(0);
    const corner = (47 * 80 + 66) * 4;
    expect(kept.data[corner + 3]).toBe(255);
  });

  it('does not paint a white halo beside a line-art tree canopy', () => {
    const source = raster(80, 80, (x, y) => {
      const canopy = Math.hypot(x - 40, y - 28) <= 16;
      const trunk = x >= 37 && x <= 43 && y >= 42 && y <= 68;
      if ((canopy || trunk) && (Math.hypot(x - 40, y - 28) >= 14 || trunk)) return [16, 16, 16];
      if (trunk) return [16, 16, 16];
      return [255, 255, 255];
    });
    const kept = keepLineArtPaper(flattenDescribedRaster(isolateDescribedBackground(source), 'line-art'));
    const halo = (28 * 80 + 18) * 4;
    const inside = (28 * 80 + 40) * 4;
    expect(kept.data[halo + 3]).toBe(0);
    expect(kept.data[inside + 3]).toBe(255);
    // The canopy is wider than the trunk, so the sealed bottom must not draw a
    // white line across the empty paper beside the roots.
    const besideRoots = (68 * 80 + 12) * 4;
    expect(kept.data[besideRoots + 3]).toBe(0);
  });

  it('darkens a pale bicycle spoke and leaves a broad gray panel gray', () => {
    const source = raster(48, 48, (x, y) => {
      if (x > 6 && x < 18 && y > 6 && y < 42) return [36, 38, 42];
      if (x === 30 && y > 8 && y < 40) return [170, 171, 173];
      return [255, 255, 255];
    });
    const flat = flattenDescribedRaster(source, 'icon');
    const spoke = (24 * 48 + 30) * 4;
    const panel = (24 * 48 + 12) * 4;
    expect(flat.data[spoke]).toBeLessThan(90);
    expect(flat.data[panel]).toBeLessThan(60);

    const slate = raster(48, 48, (x, y) => {
      if (x > 6 && x < 18 && y > 6 && y < 42) return [58, 66, 74];
      if (x === 30 && y > 8 && y < 40) return [170, 171, 173];
      return [255, 255, 255];
    });
    const slateFlat = flattenDescribedRaster(slate, 'icon');
    expect(slateFlat.data[spoke]).toBeLessThan(120);
  });

  it('unifies a lighter distress shade inside a stamp ring', () => {
    const ring = raster(80, 80, (x, y) => {
      const d = Math.hypot(x - 40, y - 40);
      if (d < 28 || d > 36) return [255, 255, 255];
      if (x > 70 && x < 76 && y > 37 && y < 43) return [196, 78, 72];
      return [160, 40, 40];
    });
    const closed = closeStampRings(ring);
    const hole = (40 * 80 + 73) * 4;
    expect(closed.data[hole]).toBeLessThan(180);
    expect(closed.data[hole + 1]).toBeLessThan(70);
  });

  it('fills a pale distress hole inside a stamp ring', () => {
    const ring = raster(80, 80, (x, y) => {
      const d = Math.hypot(x - 40, y - 40);
      if (d < 28 || d > 36) return [255, 255, 255];
      if (x > 70 && x < 76 && y > 37 && y < 43) return [255, 236, 236];
      return [160, 40, 40];
    });
    const closed = closeStampRings(ring);
    const hole = (40 * 80 + 73) * 4;
    expect(closed.data[hole]).toBeLessThan(200);
  });

  it('redraws a broken gray ring in a stamp centre', () => {
    const stamp = raster(120, 120, (x, y) => {
      const d = Math.hypot(x - 60, y - 60);
      if (d >= 48 && d <= 54) return [20, 20, 20];
      if (d >= 16 && d <= 20 && (x + y) % 5 !== 0) return [168, 170, 172];
      return [255, 255, 255];
    });
    const closed = closeCenterStampRing(stamp);
    const ring = (60 * 120 + 78) * 4;
    expect(closed.data[ring]).toBeGreaterThan(140);
    expect(closed.data[ring]).toBeLessThan(200);

    const speckled = raster(120, 120, (x, y) => {
      const d = Math.hypot(x - 60, y - 60);
      if (d >= 48 && d <= 54) return [20, 20, 20];
      if (d >= 16 && d <= 22) return [168, 170, 172];
      if (d > 22 && d < 30 && x > 78 && y > 52 && y < 68) return [18, 18, 18];
      if (x >= 84 && x <= 87 && y >= 58 && y <= 61) return [255, 255, 255];
      if (d > 22 && d < 36) return [18, 18, 18];
      return [255, 255, 255];
    });
    const cleaned = closeCenterStampRing(speckled);
    const speck = (59 * 120 + 85) * 4;
    expect(cleaned.data[speck]).toBeLessThan(40);
  });

  it('drops detached scenery, a sun, and a ground band from a lone object', () => {
    const source = raster(120, 120, (x, y) => {
      if (x >= 42 && x <= 78 && y >= 48 && y <= 86) return [30, 70, 140];
      if (Math.hypot(x - 60, y - 18) <= 8) return [230, 140, 30];
      if (x >= 8 && x <= 28 && y >= 58 && y <= 86 && y >= 86 - (x - 8)) return [70, 120, 70];
      if (x >= 92 && x <= 112 && y >= 58 && y <= 86 && y >= 86 - (112 - x)) return [70, 120, 70];
      if (x >= 16 && x <= 104 && y >= 104 && y <= 110) return [170, 172, 174];
      return [255, 255, 255];
    });
    const cleaned = dropUnrequestedScenery(source, 'icon', 'a pair of scissors');
    const body = (66 * 120 + 60) * 4;
    const sun = (18 * 120 + 60) * 4;
    const hill = (80 * 120 + 16) * 4;
    const band = (107 * 120 + 60) * 4;
    expect(cleaned.scenery).toBe(false);
    expect([...cleaned.raster.data.slice(body, body + 3)]).toEqual([30, 70, 140]);
    expect([...cleaned.raster.data.slice(sun, sun + 3)]).toEqual([255, 255, 255]);
    expect([...cleaned.raster.data.slice(hill, hill + 3)]).toEqual([255, 255, 255]);
    expect([...cleaned.raster.data.slice(band, band + 3)]).toEqual([255, 255, 255]);

    const kept = dropUnrequestedScenery(source, 'logo', 'a green valley with a river');
    expect([...kept.raster.data.slice(sun, sun + 3)]).toEqual([230, 140, 30]);
  });

  it('drops a small detached bar under a lone object', () => {
    const source = raster(100, 100, (x, y) => {
      if (x >= 30 && x <= 70 && y >= 28 && y <= 62) return [30, 70, 140];
      if (x >= 40 && x <= 60 && y >= 78 && y <= 82) return [30, 70, 140];
      return [255, 255, 255];
    });
    const cleaned = dropUnrequestedScenery(source, 'icon', 'a pair of scissors');
    const body = (44 * 100 + 50) * 4;
    const bar = (80 * 100 + 50) * 4;
    expect([...cleaned.raster.data.slice(body, body + 3)]).toEqual([30, 70, 140]);
    expect([...cleaned.raster.data.slice(bar, bar + 3)]).toEqual([255, 255, 255]);
  });

  it('drops a detached circle beside a narrow neck even when the body bbox overlaps it', () => {
    const source = raster(160, 160, (x, y) => {
      const body = x >= 36 && x <= 118 && y >= 92 && y <= 138;
      const neck = x >= 100 && x <= 112 && y >= 28 && y <= 92;
      const peg = x >= 114 && x <= 122 && y >= 32 && y <= 40;
      const circle = Math.hypot(x - 58, y - 52) <= 11;
      if (body || neck || peg) return [92, 48, 28];
      if (circle) return [230, 120, 36];
      return [255, 255, 255];
    });
    const cleaned = dropUnrequestedScenery(source, 'logo', 'a violin');
    const body = (110 * 160 + 70) * 4;
    const neck = (50 * 160 + 106) * 4;
    const peg = (36 * 160 + 118) * 4;
    const circle = (52 * 160 + 58) * 4;
    expect([...cleaned.raster.data.slice(body, body + 3)]).toEqual([92, 48, 28]);
    expect([...cleaned.raster.data.slice(neck, neck + 3)]).toEqual([92, 48, 28]);
    expect([...cleaned.raster.data.slice(peg, peg + 3)]).toEqual([92, 48, 28]);
    expect([...cleaned.raster.data.slice(circle, circle + 3)]).toEqual([255, 255, 255]);
  });

  it('drops scenery beside a subject larger than 150000 pixels without overflowing the stack', () => {
    const width = 420;
    const height = 420;
    const source = raster(width, height, (x, y) => {
      if (x >= 30 && x <= 419 && y >= 30 && y <= 419) return [40, 70, 120];
      if (Math.hypot(x - 12, y - 12) <= 8) return [230, 140, 30];
      return [255, 255, 255];
    });
    let subjectPixels = 0;
    for (let y = 30; y <= 419; y += 1) {
      for (let x = 30; x <= 419; x += 1) subjectPixels += 1;
    }
    expect(subjectPixels).toBeGreaterThan(150000);
    const cleaned = dropUnrequestedScenery(source, 'logo', 'a violin');
    const body = (200 * width + 200) * 4;
    const sun = (12 * width + 12) * 4;
    expect([...cleaned.raster.data.slice(body, body + 3)]).toEqual([40, 70, 120]);
    expect([...cleaned.raster.data.slice(sun, sun + 3)]).toEqual([255, 255, 255]);
  });

  it('keeps a bottle cap that sits on the bottle and a stamp ring', () => {
    const bottle = raster(80, 80, (x, y) => {
      if (x >= 30 && x <= 50 && y >= 28 && y <= 64) return [20, 80, 140];
      if (x >= 34 && x <= 46 && y >= 20 && y <= 27) return [20, 80, 140];
      return [255, 255, 255];
    });
    const kept = dropUnrequestedScenery(bottle, 'logo', 'a bottle');
    const cap = (23 * 80 + 40) * 4;
    expect([...kept.raster.data.slice(cap, cap + 3)]).toEqual([20, 80, 140]);

    const stamp = raster(100, 100, (x, y) => {
      const d = Math.hypot(x - 50, y - 50);
      if (d >= 40 && d <= 44) return [20, 20, 20];
      if (x >= 40 && x <= 60 && y >= 42 && y <= 62) return [20, 70, 140];
      if (Math.hypot(x - 8, y - 8) <= 5) return [230, 140, 30];
      return [255, 255, 255];
    });
    const cleaned = dropUnrequestedScenery(stamp, 'stamp', 'a ceramic teapot');
    const ring = (50 * 100 + 92) * 4;
    const sun = (8 * 100 + 8) * 4;
    expect(cleaned.raster.data[ring]).toBeLessThan(40);
    expect([...cleaned.raster.data.slice(sun, sun + 3)]).toEqual([255, 255, 255]);
  });

  it('drops a mountains-and-sun badge above a turtle', () => {
    const turtle = raster(120, 140, (x, y) => {
      const shell = Math.hypot((x - 60) / 34, (y - 88) / 22) <= 1;
      const badge = (y >= 16 && y <= 42 && x >= 28 && x <= 92) || Math.hypot(x - 60, y - 28) <= 12;
      if (shell) return [36, 140, 132];
      if (badge) return [40, 110, 170];
      return [255, 255, 255];
    });
    const cleanedTurtle = dropUnrequestedScenery(turtle, 'logo', 'a turtle');
    const shell = (88 * 120 + 60) * 4;
    const badge = (28 * 120 + 60) * 4;
    expect([...cleanedTurtle.raster.data.slice(shell, shell + 3)]).toEqual([36, 140, 132]);
    expect([...cleanedTurtle.raster.data.slice(badge, badge + 3)]).toEqual([255, 255, 255]);
  });

  it('still floods JPEG paper noise that has no outline', () => {
    const source = raster(36, 36, (x, y) => (x > 14 && x < 22 && y > 14 && y < 22 ? [20, 70, 140] : [252, 253, 251]));
    const isolated = isolateDescribedBackground(source);
    expect(isolated.data[3]).toBe(0);
    const mark = (18 * 36 + 18) * 4;
    expect(isolated.data[mark + 3]).toBe(255);
  });
});
