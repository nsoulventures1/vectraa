import { expect, test, type Page } from '@playwright/test';

const smokePng = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAiUlEQVR4nGP8////f4YBBEwDafmoAxgYGBhY0AXko7fS1MKHS71R+AMeAqMOGHUARi4gFqCnZnJzD8kOQLcYXZxUh5AUBbgsJ1UN2Q6gBSDaAaT4jBS1QycERh1ASvYiRe3QCQEGBuJ8RmpBRHJJCLNgwIpiSi1EB0MrDYw6YFg6gHG0bzjiHQAA1OkkcCKX3TgAAAAASUVORK5CYII=',
  'base64',
);

async function createNoisyBrandFixture(page: Page): Promise<Buffer> {
  const dataUrl = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1254; canvas.height = 1254;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not create regression canvas.');
    const pixels = context.createImageData(canvas.width, canvas.height);
    let seed = 17;
    for (let i = 0; i < pixels.data.length; i += 4) {
      seed = (seed * 48271) % 2147483647;
      const noise = seed % 10;
      pixels.data[i] = 246 + noise;
      pixels.data[i + 1] = 246 + ((noise + 3) % 10);
      pixels.data[i + 2] = 246 + ((noise + 7) % 10);
      pixels.data[i + 3] = 255;
    }
    context.putImageData(pixels, 0, 0);
    const navy = '#032049', gold = '#b8934d';
    context.lineCap = 'round'; context.lineJoin = 'round';
    context.strokeStyle = navy; context.lineWidth = 26;
    context.beginPath(); context.arc(627, 420, 220, 0.23 * Math.PI, 1.77 * Math.PI); context.stroke();
    context.strokeStyle = gold; context.beginPath(); context.arc(627, 420, 220, -0.23 * Math.PI, 0.23 * Math.PI); context.stroke();
    context.fillStyle = navy; context.font = 'bold 300px sans-serif'; context.textAlign = 'center'; context.fillText('N', 627, 505);
    context.strokeStyle = navy; context.lineWidth = 28; context.beginPath(); context.moveTo(450, 510); context.bezierCurveTo(535, 435, 635, 610, 795, 515); context.stroke();
    context.strokeStyle = gold; context.lineWidth = 25; context.beginPath(); context.moveTo(470, 545); context.bezierCurveTo(575, 490, 645, 650, 775, 555); context.stroke();
    context.fillStyle = navy; context.font = '120px sans-serif'; context.fillText('NSOUL', 627, 790);
    context.fillStyle = gold; context.font = '54px sans-serif'; context.fillText('— V E N T U R E S —', 627, 875);
    context.fillStyle = navy; context.font = '28px sans-serif'; context.fillText('SOLUTIONS · EXECUTION · EXCELLENCE', 627, 935);
    return canvas.toDataURL('image/png');
  });
  return Buffer.from(dataUrl.split(',')[1], 'base64');
}

async function createReflectiveProductFixture(page: Page): Promise<Buffer> {
  const dataUrl = await page.evaluate(() => {
    const canvas = document.createElement('canvas'); canvas.width = 900; canvas.height = 700;
    const context = canvas.getContext('2d'); if (!context) throw new Error('Could not create product fixture.');
    context.fillStyle = '#fff'; context.fillRect(0, 0, canvas.width, canvas.height);
    const steel = context.createLinearGradient(180, 0, 720, 0);
    steel.addColorStop(0, '#444'); steel.addColorStop(.18, '#f7f7f7'); steel.addColorStop(.36, '#8a8a8a'); steel.addColorStop(.55, '#fff'); steel.addColorStop(.76, '#777'); steel.addColorStop(1, '#ddd');
    context.fillStyle = steel; context.beginPath(); context.roundRect(190, 210, 520, 330, 70); context.fill();
    context.fillStyle = '#111'; context.roundRect(610, 155, 220, 45, 22); context.fill();
    context.fillStyle = '#176db6'; context.beginPath(); context.arc(470, 355, 70, 0, Math.PI * 2); context.fill();
    context.fillStyle = '#111'; context.font = 'bold 30px sans-serif'; context.textAlign = 'center'; context.fillText('PRODUCT', 470, 365);
    return canvas.toDataURL('image/png');
  });
  return Buffer.from(dataUrl.split(',')[1], 'base64');
}

async function createDarkEmblemFixture(page: Page): Promise<Buffer> {
  const dataUrl = await page.evaluate(() => {
    const canvas = document.createElement('canvas'); canvas.width = 900; canvas.height = 900;
    const context = canvas.getContext('2d'); if (!context) throw new Error('Could not create emblem fixture.');
    context.fillStyle = '#030303'; context.fillRect(0, 0, 900, 900);
    context.fillStyle = '#11108d'; context.beginPath(); context.arc(450, 450, 350, 0, Math.PI * 2); context.fill();
    context.strokeStyle = '#f4b900'; context.lineWidth = 24; context.beginPath(); context.arc(450, 450, 335, 0, Math.PI * 2); context.stroke();
    context.lineWidth = 15; context.beginPath(); context.arc(450, 450, 255, 0, Math.PI * 2); context.stroke();
    context.fillStyle = '#f4b900'; context.font = 'bold 62px sans-serif'; context.textAlign = 'center';
    context.fillText('EASTERN NAVAL', 450, 255); context.fillText('COMMAND', 450, 700);
    context.font = 'bold 200px serif'; context.fillText('⚓', 450, 535);
    // Deterministic low-amplitude compression-like noise should not turn a
    // three-ink badge into photographic high-detail artwork.
    const image = context.getImageData(0, 0, 900, 900); let seed = 29;
    for (let i = 0; i < image.data.length; i += 4) {
      seed = (seed * 48271) % 2147483647; const n = (seed % 5) - 2;
      image.data[i] = Math.max(0, Math.min(255, image.data[i] + n));
      image.data[i + 1] = Math.max(0, Math.min(255, image.data[i + 1] + n));
      image.data[i + 2] = Math.max(0, Math.min(255, image.data[i + 2] + n));
    }
    context.putImageData(image, 0, 0);
    return canvas.toDataURL('image/png');
  });
  return Buffer.from(dataUrl.split(',')[1], 'base64');
}

test('stamp and photo landing pages embed the converter', async ({ page }) => {
  await page.goto('/stamp-to-svg');
  await expect(page.getByRole('heading', { level: 1, name: 'Company stamp and seal to SVG.' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Related converters' })).toBeVisible();
  await expect(page.getByRole('img', { name: /NSoul Ventures rubber stamp/ })).toBeVisible();
  await expect(page.locator('input[type="file"]')).toBeAttached();

  await page.goto('/photo-of-logo-to-svg');
  await expect(page.getByRole('heading', { level: 1, name: 'Convert a photo or WhatsApp image of a logo to SVG.' })).toBeVisible();
  await expect(page.getByText(/vector health score/i).first()).toBeVisible();
  await expect(page.getByRole('link', { name: 'How to convert a logo to SVG without losing quality', exact: true })).toBeVisible();
  await expect(page.locator('input[type="file"]')).toBeAttached();
});

test('wave 2 landing pages show a converter, a before/after and a guide', async ({ page }) => {
  const pages = [
    { path: '/jpg-to-vector', h1: 'From JPG to vector, free.', image: /sample Vectraa mark/i, guide: 'PNG vs SVG for printing' },
    { path: '/whatsapp-logo-to-svg', h1: 'WhatsApp logo to SVG.', image: /compressed JPEG of a sample Vectraa mark/i, guide: 'How to convert a logo to SVG' },
    { path: '/company-stamp-vector-for-invoices', h1: 'Company stamp vector for invoices.', image: /NSoul Ventures rubber stamp/i, guide: 'PNG vs SVG for printing' },
    { path: '/vs/vectorizer-ai-alternative', h1: 'A free Vectorizer.AI alternative.', image: /sample Vectraa mark/i, guide: 'How to reduce SVG nodes' },
    { path: '/vs/convertio-svg-alternative', h1: 'A free Convertio alternative for SVG.', image: /sample Vectraa mark/i, guide: 'PNG to SVG: how to convert a PNG to a clean vector' },
    { path: '/vs/svgconverter-alternative', h1: 'A free SVGConverter alternative.', image: /sample Vectraa mark/i, guide: 'Convert an image to SVG free' },
  ];
  for (const landing of pages) {
    await page.goto(landing.path);
    await expect(page.getByRole('heading', { level: 1, name: landing.h1 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Related converters' })).toBeVisible();
    await expect(page.getByRole('img', { name: landing.image }).first()).toBeVisible();
    await expect(page.getByRole('link', { name: landing.guide, exact: true }).first()).toBeVisible();
    await expect(page.locator('input[type="file"]')).toBeAttached();
  }
});

test('converter traces a small batch and offers a ZIP download', async ({ page }) => {
  await page.goto('/');
  const input = page.locator('input[type="file"]');
  await input.setInputFiles([
    { name: 'batch-a.png', mimeType: 'image/png', buffer: smokePng },
    { name: 'batch-b.png', mimeType: 'image/png', buffer: smokePng },
  ]);
  await expect(page.getByText(/Recommended:/)).toBeVisible();
  await page.getByRole('button', { name: /Make Best Vector|Rescue & Vectorize/ }).click();
  await expect(page.getByText(/2 of 2 converted on this device/)).toBeVisible({ timeout: 60_000 });
  await expect(page.getByRole('button', { name: /^Download batch ZIP$/ })).toBeEnabled();
});

test('production converter loads, vectorizes, records local workspace metadata, and exposes SVG download', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: /Anything/ })).toBeVisible();
  await expect(page.getByText(/processed on your device/i)).toBeVisible();
  const workspace = page.getByRole('region', { name: 'My Workspace' });
  await expect(workspace.getByText(/No conversion history yet/i)).toBeVisible();

  const input = page.locator('input[type="file"]');
  await input.setInputFiles({ name: 'smoke.png', mimeType: 'image/png', buffer: smokePng });

  await expect(page.getByText(/Recommended:/)).toBeVisible();
  const convert = page.getByRole('button', { name: /Make Best Vector|Rescue & Vectorize/ });
  await expect(convert).toBeEnabled();
  await convert.click();

  await expect(page.getByAltText('Vectorized result')).toBeVisible({ timeout: 45_000 });
  const diagnostics = page.locator('.metrics');
  await expect(diagnostics).toBeVisible();
  await expect(diagnostics.getByText(/vector health/i)).toBeVisible();
  await expect(page.getByRole('button', { name: /^Download SVG$/ })).toBeEnabled();
  await expect(page.getByRole('button', { name: /^Download SVG$/ })).toHaveAttribute('data-export-gate', 'upload');
  await expect(page.getByRole('button', { name: /^Copy SVG$/ })).toBeEnabled();
  await expect(page.getByText(/Real SVG paths/i)).toBeHidden();

  await expect(workspace.getByText('smoke.png')).toBeVisible();
  await expect(workspace.getByText(/Quality \d+\/100/)).toBeVisible();
  await expect(workspace.getByText(/Local-only workspace/i)).toBeVisible();
  await workspace.getByRole('button', { name: 'Clear history' }).click();
  await expect(workspace.getByText(/No conversion history yet/i)).toBeVisible();
});

test('describe draws into the workspace, traces on the device, and downloads through the free gate', async ({ page }) => {
  await page.route('**/api/describe', async (route) => {
    const body = route.request().postDataJSON() as { prompt?: string; style?: string };
    expect(body.prompt).toBe('a lighthouse on a cliff');
    expect(body.style).toBe('logo');
    await route.fulfill({ status: 200, contentType: 'image/png', body: smokePng, headers: { 'cache-control': 'no-store' } });
  });

  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Describe what you want' })).toBeEnabled();
  await expect(page.getByText('Soon')).toHaveCount(0);
  await page.getByRole('button', { name: 'Describe what you want' }).click();
  await expect(page.getByText('Simple letter marks, symbols, common objects, animals, and simple scenes are drawn on this device. Other descriptions are sent to Vectraa to draw the image. Tracing still happens on this device. Uploaded images are never sent.')).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Logo' })).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByRole('radio', { name: 'Stamp' })).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Line art' })).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Icon' })).toBeVisible();

  await page.getByLabel('Describe what you want').fill('a lighthouse on a cliff');
  await page.getByRole('button', { name: 'Generate', exact: true }).click();

  await expect(page.getByAltText('Generated artwork')).toBeVisible();
  await expect(page.getByAltText('Vectorized result')).toBeVisible({ timeout: 45_000 });
  await expect(page.getByText(/traced on this device/i)).toBeVisible();
  const download = page.getByRole('button', { name: /^Download SVG$/ });
  await expect(download).toBeEnabled();
  await expect(download).toHaveAttribute('data-export-gate', 'describe');

  const generations = await page.evaluate(() => localStorage.getItem('vectraa.describe.freeGenerations'));
  expect(generations).toBe('{"freeGenerations":1}');
  const stored = await page.evaluate(() => JSON.stringify(localStorage));
  expect(stored.toLowerCase()).not.toContain('coffee');

  const downloadPromise = page.waitForEvent('download');
  await download.click();
  const file = await downloadPromise;
  const stream = await file.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  const svg = Buffer.concat(chunks).toString('utf8');
  expect(svg).toMatch(/^<svg\b/);
  expect(svg).not.toMatch(/<image\b/i);
});

test('describe draws a device fallback when the image service returns 503', async ({ page }) => {
  await page.route('**/api/describe', async (route) => {
    await route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ code: 'unavailable', error: 'Image drawing is unavailable right now. Try again later, or upload an image. Uploaded pictures stay on your device.' }),
    });
  });

  await page.goto('/');
  await page.getByRole('button', { name: 'Describe what you want' }).click();
  await page.getByLabel('Describe what you want').fill('a dragon');
  await page.getByRole('button', { name: 'Generate', exact: true }).click();

  await expect(page.getByAltText('Generated artwork')).toBeVisible();
  await expect(page.getByAltText('Vectorized result')).toBeVisible({ timeout: 45_000 });
  await expect(page.getByRole('status')).toHaveText('A simpler version was drawn on this device.');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.getByText('Image drawing is unavailable')).toHaveCount(0);
});

test('letter and shape marks are drawn on the device without calling the image model', async ({ page }) => {
  let apiCalls = 0;
  await page.route('**/api/describe', async (route) => {
    apiCalls += 1;
    await route.fulfill({ status: 500, body: 'letter marks should not call the image model' });
  });

  await page.goto('/');
  await page.getByRole('button', { name: 'Describe what you want' }).click();
  await page.getByLabel('Describe what you want').fill('circle with n inside');
  await page.getByRole('button', { name: 'Generate', exact: true }).click();

  await expect(page.getByAltText('Generated artwork')).toBeVisible();
  await expect(page.getByAltText('Vectorized result')).toBeVisible({ timeout: 45_000 });
  await expect(page.locator('.result .score')).toHaveText('Vector match 100/100');
  expect(apiCalls).toBe(0);

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /^Download SVG$/ }).click();
  const file = await downloadPromise;
  const stream = await file.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  const svg = Buffer.concat(chunks).toString('utf8');
  expect(svg).toContain('<path');
  expect(svg).toContain('<circle');
  expect(svg).not.toMatch(/<text\b/i);
  expect(svg).not.toMatch(/<image\b/i);
});

test('a simple cup is drawn on the device with a handle and steam', async ({ page }) => {
  let apiCalls = 0;
  await page.route('**/api/describe', async (route) => {
    apiCalls += 1;
    await route.fulfill({ status: 500, body: 'a simple cup should not call the image model' });
  });

  await page.goto('/');
  await page.getByRole('button', { name: 'Describe what you want' }).click();
  await page.getByRole('radio', { name: 'Icon' }).click();
  await page.getByLabel('Describe what you want').fill('a simple cup');
  await page.getByRole('button', { name: 'Generate', exact: true }).click();

  await expect(page.getByAltText('Generated artwork')).toBeVisible();
  await expect(page.getByAltText('Vectorized result')).toBeVisible({ timeout: 45_000 });
  await expect(page.locator('.result .score')).toHaveText('Vector match 100/100');
  expect(apiCalls).toBe(0);

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /^Download SVG$/ }).click();
  const file = await downloadPromise;
  const stream = await file.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  const svg = Buffer.concat(chunks).toString('utf8');
  expect(svg).toContain('M332 214');
  expect(svg).toContain('M176 148');
  expect(svg).not.toMatch(/<image\b/i);
});

test('dog, horse, and bird are drawn on the device without scenery', async ({ page }) => {
  let apiCalls = 0;
  await page.route('**/api/describe', async (route) => {
    apiCalls += 1;
    await route.fulfill({ status: 500, body: 'common animals should not call the image model' });
  });

  await page.goto('/');
  await page.getByRole('button', { name: 'Describe what you want' }).click();

  for (const prompt of ['dog', 'horse', 'rabbit', 'a rocket', 'butterfly', 'a lighthouse', 'a plane', 'an apple', 'a house', 'a tree', 'i want a logo of colourful minimal butterfly', 'logo of a rocket', 'bird']) {
    await page.getByLabel('Describe what you want').fill(prompt);
    await page.getByRole('button', { name: 'Generate', exact: true }).click();
    await expect(page.getByAltText('Vectorized result')).toBeVisible({ timeout: 45_000 });
    await expect(page.locator('.result .score')).toHaveText('Vector match 100/100');
  }
  expect(apiCalls).toBe(0);

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /^Download SVG$/ }).click();
  const file = await downloadPromise;
  const stream = await file.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  const svg = Buffer.concat(chunks).toString('utf8');
  expect(svg).toContain('M258 176 L338 168 L262 206 Z');
  expect(svg).not.toMatch(/<image\b/i);
});

test('a minimal owl logo is drawn on the device with both ears intact', async ({ page }) => {
  let apiCalls = 0;
  await page.route('**/api/describe', async (route) => {
    apiCalls += 1;
    await route.fulfill({ status: 500, body: 'a minimal owl logo should not call the image model' });
  });

  await page.goto('/');
  await page.getByRole('button', { name: 'Describe what you want' }).click();
  await page.getByLabel('Describe what you want').fill('minimal owl logo');
  await page.getByRole('button', { name: 'Generate', exact: true }).click();

  await expect(page.getByAltText('Generated artwork')).toBeVisible();
  await expect(page.getByAltText('Vectorized result')).toBeVisible({ timeout: 45_000 });
  await expect(page.locator('.result .score')).toHaveText('Vector match 100/100');
  expect(apiCalls).toBe(0);

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /^Download SVG$/ }).click();
  const file = await downloadPromise;
  const stream = await file.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  const svg = Buffer.concat(chunks).toString('utf8');
  expect(svg).toContain('M176 118 L196 62 L228 112 Z');
  expect(svg).toContain('M284 112 L316 62 L336 118 Z');
  expect(svg).not.toMatch(/<image\b/i);
});

test('NSoul noisy-canvas regression preserves brand colours without tracing the background', async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto('/');

  const input = page.locator('input[type="file"]');
  await input.setInputFiles({ name: 'nsoul-noisy-logo.png', mimeType: 'image/png', buffer: await createNoisyBrandFixture(page) });
  await expect(page.getByText(/Recommended:.*Logo/i)).toBeVisible();

  const convert = page.getByRole('button', { name: /Make Best Vector|Rescue & Vectorize/ });
  await expect(convert).toBeEnabled();
  await convert.click();
  await expect(page.getByAltText('Vectorized result')).toBeVisible({ timeout: 120_000 });

  const qualityText = await page.locator('.result .score').innerText();
  const quality = Number(qualityText.match(/(\d+)\/100/)?.[1] ?? 0);

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /^Download SVG$/ }).click();
  const download = await downloadPromise;
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  const svgBuffer = Buffer.concat(chunks);
  const svg = svgBuffer.toString('utf8');

  expect(svgBuffer.byteLength, 'NSoul logo SVG must remain practical for web and print workflows').toBeLessThan(1_000_000);
  expect(svg).toMatch(/^<svg\b/);
  expect(svg).not.toMatch(/<image\b/i);
  expect(svg).not.toMatch(/<rect\b[^>]*(?:width="1254"|width="100%")/i);
  const pathCount = (svg.match(/<path\b/g) ?? []).length;
  expect(pathCount, 'Flat brand artwork must not fragment into hundreds of shade-derived paths').toBeLessThan(180);

  const fills = [
    ...[...svg.matchAll(/fill="rgb\((\d+),(\d+),(\d+)\)"/g)].map((match) => match.slice(1, 4).map(Number)),
    ...[...svg.matchAll(/fill="#([0-9a-f]{3}|[0-9a-f]{6})"/gi)].map((match) => {
      const hex = match[1].length === 3 ? match[1].split('').map((part) => part + part).join('') : match[1];
      return [Number.parseInt(hex.slice(0, 2), 16), Number.parseInt(hex.slice(2, 4), 16), Number.parseInt(hex.slice(4, 6), 16)];
    }),
  ];
  const distinctFills = new Set(fills.map((fill) => fill.join(',')));
  expect(distinctFills.size, `Anti-alias shades leaked into the brand palette: ${JSON.stringify([...distinctFills])}`).toBeLessThanOrEqual(3);
  const hasNavy = fills.some(([r, g, b]) => b > r * 1.35 && b > g * 1.15 && r < 80);
  const hasGold = fills.some(([r, g, b]) => r > 130 && g > 85 && g < r * 0.92 && b < g * 0.75);
  const hasCanvasNoise = fills.some(([r, g, b]) => r > 220 && g > 220 && b > 220);
  expect(hasNavy, `Missing navy in ${JSON.stringify(fills)}`).toBe(true);
  expect(hasGold, `Missing gold in ${JSON.stringify(fills)}`).toBe(true);
  expect(hasCanvasNoise, `Near-white canvas colours leaked into ${JSON.stringify(fills)}`).toBe(false);
  expect(
    quality,
    `Expected launch-quality NSoul output, received ${qualityText}; ${svgBuffer.byteLength} bytes; fills ${JSON.stringify(fills)}`,
  ).toBeGreaterThanOrEqual(75);
});

test('reflective products on white route to high detail instead of destructive logo rescue', async ({ page }) => {
  await page.goto('/');
  await page.locator('input[type="file"]').setInputFiles({ name: 'reflective-product.png', mimeType: 'image/png', buffer: await createReflectiveProductFixture(page) });
  const analysisBar = page.locator('.analysisBar[aria-live="polite"]');
  await expect(analysisBar.locator('.analysisBadge')).toBeVisible();
  const signals = await analysisBar.getAttribute('data-analysis');
  await expect(analysisBar.locator('.analysisBadge'), `Measured product signals: ${signals}`).toContainText(/Recommended:\s*High detail/i);
  await expect(page.locator('.pills button', { hasText: 'High detail' })).toHaveClass(/selected/);
});

test('dark flat-colour emblems use the clean logo tracer without band seams or palette noise', async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto('/');
  await page.locator('input[type="file"]').setInputFiles({ name: 'dark-emblem.png', mimeType: 'image/png', buffer: await createDarkEmblemFixture(page) });
  const analysisBar = page.locator('.analysisBar[aria-live="polite"]');
  const signals = await analysisBar.getAttribute('data-analysis');
  await expect(analysisBar.locator('.analysisBadge'), `Measured emblem signals: ${signals}`).toContainText(/Recommended:\s*Logo/i);
  await page.getByRole('button', { name: /Make Best Vector|Rescue & Vectorize/ }).click();
  await expect(page.getByAltText('Vectorized result')).toBeVisible({ timeout: 120_000 });

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /^Download SVG$/ }).click();
  const download = await downloadPromise; const stream = await download.createReadStream(); const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  const svgBuffer = Buffer.concat(chunks); const svg = svgBuffer.toString('utf8');
  expect(svgBuffer.byteLength).toBeLessThan(1_000_000);
  expect(svg).not.toMatch(/<image\b/i);
  expect(svg).not.toContain('data-vectraa-centred-badge');
  expect((svg.match(/<path\b/g) ?? []).length).toBeLessThan(300);
  const fills = new Set([
    ...[...svg.matchAll(/fill="rgb\((\d+),(\d+),(\d+)\)"/g)].map((match) => match.slice(1, 4).join(',')),
    ...[...svg.matchAll(/fill="#([0-9a-f]{3}|[0-9a-f]{6})"/gi)].map((match) => {
      const hex = match[1].length === 3 ? match[1].split('').map((part) => part + part).join('') : match[1];
      return [Number.parseInt(hex.slice(0, 2), 16), Number.parseInt(hex.slice(2, 4), 16), Number.parseInt(hex.slice(4, 6), 16)].join(',');
    }),
  ]);
  expect(fills.size, `Flat emblem exceeded its bounded specialist palette: ${JSON.stringify([...fills])}`).toBeLessThanOrEqual(6);
});

test('SVG toolkit pages convert, edit and compress sample artwork', async ({ page }) => {
  await page.goto('/svg-to-png');
  await expect(page.getByRole('heading', { level: 1, name: 'SVG to PNG converter.' })).toBeVisible();
  await page.getByRole('button', { name: 'Sample mark' }).click();
  await expect(page.getByAltText('SVG preview')).toBeVisible();
  const pngDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PNG' }).click();
  const png = await pngDownload;
  expect(png.suggestedFilename()).toMatch(/\.png$/);

  await page.goto('/svg-to-pdf');
  await expect(page.getByRole('heading', { level: 1, name: 'SVG to PDF converter.' })).toBeVisible();
  await page.getByRole('button', { name: 'SVG with text' }).click();
  await expect(page.getByAltText('SVG preview')).toBeVisible();
  const pdfDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PDF' }).click();
  const pdf = await pdfDownload;
  expect(pdf.suggestedFilename()).toMatch(/\.pdf$/);

  await page.goto('/svg-editor');
  await expect(page.getByRole('heading', { level: 1, name: 'SVG viewer and editor.' })).toBeVisible();
  await page.getByRole('button', { name: 'Complex stamp' }).click();
  await expect(page.getByAltText('SVG preview')).toBeVisible();
  await page.getByLabel('SVG width').fill('320');
  await page.getByLabel('SVG height').fill('320');
  await page.getByRole('button', { name: 'Apply size' }).click();
  await expect(page.locator('.svgCode')).toHaveValue(/width="320"/);

  await page.goto('/svg-compressor');
  await expect(page.getByRole('heading', { level: 1, name: 'SVG compressor and optimizer.' })).toBeVisible();
  await page.getByRole('button', { name: 'Complex stamp' }).click();
  await expect(page.locator('.compressStats')).toContainText('before');
  await expect(page.getByRole('button', { name: 'Download optimized SVG' })).toBeVisible();
});

async function photoFixture(page: Page, kind: 'photo' | 'signature'): Promise<Buffer> {
  const dataUrl = await page.evaluate((fixtureKind) => {
    const canvas = document.createElement('canvas');
    canvas.width = fixtureKind === 'signature' ? 900 : 1200;
    canvas.height = fixtureKind === 'signature' ? 320 : 1500;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not create fixture canvas.');
    if (fixtureKind === 'signature') {
      context.fillStyle = '#f4f1ea';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.strokeStyle = '#1a1a1a';
      context.lineWidth = 8;
      context.beginPath();
      context.moveTo(40, 180);
      context.bezierCurveTo(180, 40, 280, 260, 420, 140);
      context.bezierCurveTo(540, 40, 680, 240, 860, 120);
      context.stroke();
    } else {
      const pixels = context.createImageData(canvas.width, canvas.height);
      let seed = 91;
      for (let i = 0; i < pixels.data.length; i += 4) {
        seed = (seed * 48271) % 2147483647;
        const x = (i / 4) % canvas.width;
        const y = Math.floor(i / 4 / canvas.width);
        pixels.data[i] = 40 + (x % 180) + (seed % 30);
        pixels.data[i + 1] = 70 + (y % 140) + (seed % 20);
        pixels.data[i + 2] = 90 + ((x + y) % 100);
        pixels.data[i + 3] = 255;
      }
      context.putImageData(pixels, 0, 0);
      context.fillStyle = '#f2c7a5';
      context.beginPath();
      context.ellipse(600, 620, 280, 360, 0, 0, Math.PI * 2);
      context.fill();
    }
    return canvas.toDataURL('image/jpeg', 0.92);
  }, kind);
  return Buffer.from(dataUrl.split(',')[1], 'base64');
}

async function resizeAndRead(page: Page, path: string, file: Buffer, name: string) {
  await page.goto(path);
  await page.locator('input[type="file"]').setInputFiles({ name, mimeType: 'image/jpeg', buffer: file });
  await page.getByRole('button', { name: 'Resize to KB' }).click();
  await expect(page.locator('.compressStats')).toContainText('Final size');
  const text = await page.locator('.compressStats').innerText();
  const kb = Number(text.match(/Final size\s+([\d.]+)\s+KB/)?.[1]);
  const bytes = Number(text.match(/Bytes\s+(\d+)/)?.[1]);
  return { kb, bytes, text };
}

test('KB resizer hits 10, 20, 50 and 100 KB and a 10-20 KB signature', async ({ page }) => {
  test.setTimeout(120_000);
  const photo = await photoFixture(page, 'photo');
  const signature = await photoFixture(page, 'signature');

  await page.goto('/image-resizer-kb');
  await expect(page.getByRole('heading', { level: 1, name: 'Resize a photo or signature to a KB size.' })).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://vectraa.com/image-resizer-kb');

  for (const target of [10, 20, 50, 100]) {
    await page.goto('/image-resizer-kb');
    await page.locator('input[type="file"]').setInputFiles({ name: 'portrait.jpg', mimeType: 'image/jpeg', buffer: photo });
    await page.getByLabel('Minimum KB').fill('');
    await page.getByLabel('Maximum KB').fill(String(target));
    await page.getByRole('button', { name: 'Resize to KB' }).click();
    await expect(page.locator('.compressStats')).toContainText('Final size');
    const bytes = Number((await page.locator('.compressStats').innerText()).match(/Bytes\s+(\d+)/)?.[1]);
    expect(bytes).toBeGreaterThan(0);
    expect(bytes).toBeLessThanOrEqual(target * 1024);
    expect(bytes).toBeGreaterThan(target * 1024 * 0.9);
  }

  const signed = await resizeAndRead(page, '/resize-signature-20kb', signature, 'signature.jpg');
  expect(signed.bytes).toBeGreaterThanOrEqual(10 * 1024);
  expect(signed.bytes).toBeLessThanOrEqual(20 * 1024);

  await page.goto('/resize-signature-20kb');
  await page.locator('input[type="file"]').setInputFiles('tests/fixtures/signature.png');
  await page.getByRole('button', { name: 'Resize to KB' }).click();
  await expect(page.locator('.compressStats')).toContainText('Final size');
  const realSignatureBytes = Number((await page.locator('.compressStats').innerText()).match(/Bytes\s+(\d+)/)?.[1]);
  expect(realSignatureBytes).toBeGreaterThanOrEqual(10 * 1024);
  expect(realSignatureBytes).toBeLessThanOrEqual(20 * 1024);

  await page.goto('/resize-image-to-20kb');
  await expect(page.getByRole('heading', { level: 1, name: 'Resize an image to 20KB.' })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole('button', { name: 'Resize to KB' })).toBeVisible();
});

test('SVG to DXF downloads an R12 file and the converter offers DXF', async ({ page }) => {
  await page.goto('/svg-to-dxf');
  await expect(page.getByRole('heading', { level: 1, name: 'SVG to DXF converter.' })).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://vectraa.com/svg-to-dxf');
  await page.locator('input[type="file"]').setInputFiles('public/examples/jpg-logo.svg');
  await expect(page.getByAltText('Artwork preview')).toBeVisible();
  await page.getByRole('button', { name: 'Convert to DXF' }).click();
  await expect(page.locator('.compressStats')).toContainText('Entities');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download DXF' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/\.dxf$/);
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  const dxf = Buffer.concat(chunks).toString('utf8');
  expect(dxf).toContain('AC1009');
  expect(dxf).toContain('CIRCLE');

  await page.goto('/png-to-dxf');
  await expect(page.getByRole('heading', { level: 1, name: 'PNG to DXF converter.' })).toBeVisible();
});

test('HEIC to JPG converts a sample photo and HEIC to PNG page loads', async ({ page }) => {
  await page.goto('/heic-to-jpg');
  await expect(page.getByRole('heading', { level: 1, name: 'HEIC to JPG converter.' })).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://vectraa.com/heic-to-jpg');
  await page.locator('input[type="file"]').setInputFiles('tests/fixtures/sample.heic');
  await expect(page.getByAltText('Converted photo preview')).toBeVisible({ timeout: 30000 });
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/\.jpg$/);
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  const jpg = Buffer.concat(chunks);
  expect(jpg[0]).toBe(0xff);
  expect(jpg[1]).toBe(0xd8);

  await page.goto('/heic-to-png');
  await expect(page.getByRole('heading', { level: 1, name: 'HEIC to PNG converter.' })).toBeVisible();
  await page.locator('input[type="file"]').setInputFiles(['tests/fixtures/sample.heic', 'tests/fixtures/sample.heic']);
  await expect(page.locator('.compressStats')).toContainText('Converted');
  const zipPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download ZIP' }).click();
  const zip = await zipPromise;
  expect(zip.suggestedFilename()).toMatch(/\.zip$/);
});

test('image to PDF combines a JPG and a PNG and the related pages load', async ({ page }) => {
  await page.goto('/image-to-pdf');
  await expect(page.getByRole('heading', { level: 1, name: 'Image to PDF converter.' })).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://vectraa.com/image-to-pdf');
  await page.locator('input[type="file"]').setInputFiles(['public/examples/jpg-logo.jpg', 'public/examples/nsoul-stamp.png']);
  await expect(page.getByText('2 pages')).toBeVisible();
  await page.getByRole('button', { name: 'Move nsoul-stamp.png up' }).click();
  await expect(page.locator('.pdfOrder li').first()).toContainText('nsoul-stamp.png');
  await page.getByLabel('Page size').selectOption('letter');
  await page.getByLabel('Orientation').selectOption('landscape');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PDF' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('images.pdf');
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  const pdf = Buffer.concat(chunks).toString('latin1');
  expect(pdf.startsWith('%PDF-1.4')).toBe(true);
  expect(pdf).toContain('/Count 2');
  expect(pdf).toContain('/MediaBox [0 0 792 612]');

  await page.goto('/jpg-to-pdf');
  await expect(page.getByRole('heading', { level: 1, name: 'JPG to PDF converter.' })).toBeVisible();
  await page.goto('/png-to-pdf');
  await expect(page.getByRole('heading', { level: 1, name: 'PNG to PDF converter.' })).toBeVisible();
});

test('passport photo maker crops to India and US sizes and links the KB resizer', async ({ page }) => {
  await page.goto('/passport-photo-maker');
  await expect(page.getByRole('heading', { level: 1, name: 'Passport photo maker.' })).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://vectraa.com/passport-photo-maker');
  await expect(page.getByRole('link', { name: 'resize the photo to a KB limit' })).toHaveAttribute('href', '/image-resizer-kb');
  await page.locator('input[type="file"]').setInputFiles('public/examples/jpg-logo.jpg');
  await expect(page.getByLabel('Passport crop preview')).toBeVisible();
  const indiaPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download photo' }).click();
  const india = await indiaPromise;
  expect(india.suggestedFilename()).toBe('india-passport-photo.jpg');
  const indiaBytes = await readDownload(india);
  expect(jpegSize(indiaBytes)).toEqual({ width: 413, height: 531 });

  await page.getByLabel('Photo size').selectOption('us');
  const usPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download photo' }).click();
  const us = await usPromise;
  expect(jpegSize(await readDownload(us))).toEqual({ width: 600, height: 600 });

  const sheetPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download 4×6 sheet' }).click();
  const sheet = await sheetPromise;
  expect(jpegSize(await readDownload(sheet))).toEqual({ width: 1800, height: 1200 });

  await page.goto('/india-passport-photo');
  await expect(page.getByRole('heading', { level: 1, name: 'India passport photo, 35 × 45 mm.' })).toBeVisible();
  await page.goto('/us-passport-photo');
  await expect(page.getByRole('heading', { level: 1, name: 'US passport photo, 2 × 2 inches.' })).toBeVisible();
  await expect(page.getByLabel('Photo size')).toHaveValue('us');
});

async function readDownload(download: { createReadStream: () => Promise<NodeJS.ReadableStream | null> }): Promise<Buffer> {
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  if (!stream) return Buffer.alloc(0);
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks);
}

function jpegSize(bytes: Buffer): { width: number; height: number } {
  let offset = 2;
  while (offset + 8 < bytes.length) {
    if (bytes[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = bytes[offset + 1];
    const length = (bytes[offset + 2] << 8) | bytes[offset + 3];
    if (marker >= 0xc0 && marker <= 0xc3) {
      return { height: (bytes[offset + 5] << 8) | bytes[offset + 6], width: (bytes[offset + 7] << 8) | bytes[offset + 8] };
    }
    offset += 2 + length;
  }
  throw new Error('JPEG size not found');
}
