import '../src/vector/imageDataSetup';
import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { JsVectorEngine } from '../src/vector/JsVectorEngine';
import { ventureMarkFixture } from '../src/vector/fixtures';
import { inspectSvg } from '../src/vector/quality';
import { DEFAULT_OPTIONS } from '../src/vector/presets';

const outDir = process.argv[2] ?? '/tmp/vectraa-venture-before';
mkdirSync(outDir, { recursive: true });

const fixture = ventureMarkFixture();
const result = await new JsVectorEngine().vectorizeImageData(fixture.image, DEFAULT_OPTIONS.logo);
writeFileSync(`${outDir}/source.png`, encodePng(fixture.image));
writeFileSync(`${outDir}/vector.svg`, result.svg);
const summary = {
  quality: inspectSvg(result.svg),
  elapsedMs: result.elapsedMs,
  warnings: result.quality.warnings,
  reportedScore: result.quality.score,
  hasCircle: result.svg.includes('<circle'),
  circleCount: (result.svg.match(/<circle\b/g) ?? []).length,
  pathCount: (result.svg.match(/<path\b/g) ?? []).length,
};
writeFileSync(`${outDir}/summary.json`, JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));

function encodePng(image: ImageData): Buffer {
  const stride = image.width * 4 + 1;
  const raw = Buffer.alloc(stride * image.height);
  for (let y = 0; y < image.height; y += 1) {
    raw[y * stride] = 0;
    Buffer.from(image.data.buffer, image.data.byteOffset + y * image.width * 4, image.width * 4).copy(raw, y * stride + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(image.width, 0);
  ihdr.writeUInt32BE(image.height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function chunk(type: string, data: Buffer): Buffer {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}

function crc32(buffer: Buffer): number {
  let crc = ~0;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return ~crc >>> 0;
}
