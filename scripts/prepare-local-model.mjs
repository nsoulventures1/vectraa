import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, existsSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const cache = process.env.VECTRAA_MODEL_CACHE || '/tmp/sdxs';
const out = join(root, 'dist', 'models', 'sdxs');
const ortOut = join(root, 'dist', 'ort');
const source = 'https://huggingface.co/creador/sdxs-512-dreamshaper-onnx/resolve/main';
const chunkSize = 20 * 1024 * 1024;

const files = [
  'manifest.json',
  'tokenizer.json',
  'text_encoder_fp16.onnx',
  'unet_fp16.onnx',
  'vae_large_decoder_fp16.onnx',
];

mkdirSync(cache, { recursive: true });
mkdirSync(out, { recursive: true });
mkdirSync(ortOut, { recursive: true });

for (const name of files) {
  const cached = join(cache, name);
  if (!existsSync(cached)) {
    const response = await fetch(`${source}/${name}`);
    if (!response.ok) throw new Error(`Could not download ${name}: ${response.status}`);
    writeFileSync(cached, Buffer.from(await response.arrayBuffer()));
  }
}

const published = [];
for (const name of files) {
  const bytes = readFileSync(join(cache, name));
  if (bytes.length <= chunkSize) {
    writeFileSync(join(out, name), bytes);
    published.push({ name, bytes: bytes.length, sha256: sha(bytes), parts: [`/models/sdxs/${name}`] });
    continue;
  }
  const parts = [];
  for (let offset = 0, index = 0; offset < bytes.length; offset += chunkSize, index += 1) {
    const part = `${name}.part${String(index).padStart(2, '0')}`;
    const slice = bytes.subarray(offset, Math.min(bytes.length, offset + chunkSize));
    writeFileSync(join(out, part), slice);
    parts.push(`/models/sdxs/${part}`);
  }
  published.push({ name, bytes: bytes.length, sha256: sha(bytes), parts });
}

writeFileSync(join(out, 'index.json'), JSON.stringify({
  model: 'IDKiro/sdxs-512-dreamshaper',
  license: 'CreativeML Open RAIL++-M',
  revision: '76f720262bb051da75666b22c902a78c8e16c763',
  files: published,
}, null, 2));

const ortDist = join(root, 'node_modules', 'onnxruntime-web', 'dist');
for (const name of ['ort-wasm-simd-threaded.jsep.mjs', 'ort-wasm-simd-threaded.jsep.wasm']) {
  copyFileSync(join(ortDist, name), join(ortOut, name));
}

function sha(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

console.log(`Prepared ${published.length} local Describe model files in dist/models/sdxs`);
