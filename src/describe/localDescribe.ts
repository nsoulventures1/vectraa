import { buildImagePrompt } from './prompt';
import { encodeClipPrompt } from './clipTokenizer';
import type { DescribeStyle } from './styles';

export type LocalDescribeProgress = {
  phase: 'download' | 'ready' | 'draw';
  loaded: number;
  total: number;
  label: string;
};

type ModelIndex = {
  files: Array<{ name: string; bytes: number; parts: string[] }>;
};

const CACHE = 'vectraa-sdxs-v1';
const MODEL_ROOT = '/models/sdxs';

type OrtModule = typeof import('onnxruntime-web/webgpu');
type Provider = 'webgpu' | 'wasm';

let ortPromise: Promise<OrtModule> | null = null;
let sessions: {
  provider: Provider;
  text: import('onnxruntime-web').InferenceSession;
  unet: import('onnxruntime-web').InferenceSession;
  vae: import('onnxruntime-web').InferenceSession;
  tokenizer: { model: { vocab: Record<string, number>; merges: Array<[string, string] | string> } };
} | null = null;
let modelBytes: Map<string, Uint8Array> | null = null;

export async function localDescribeAvailable(): Promise<boolean> {
  const gpu = typeof navigator === 'undefined' ? undefined : (navigator as Navigator & { gpu?: { requestAdapter(): Promise<{ features: { has(name: string): boolean } } | null> } }).gpu;
  if (!gpu) return false;
  try {
    const adapter = await gpu.requestAdapter();
    return Boolean(adapter);
  } catch {
    return false;
  }
}

export async function generateLocalDescribedImage(
  prompt: string,
  style: DescribeStyle,
  onProgress?: (progress: LocalDescribeProgress) => void,
): Promise<File> {
  let ready = await loadSessions(onProgress, await preferredProvider());
  onProgress?.({ phase: 'draw', loaded: 1, total: 1, label: 'Drawing on this device' });
  let image = await draw(ready, prompt, style);
  if (ready.provider === 'webgpu' && looksBlank(image)) {
    ready = await loadSessions(onProgress, 'wasm');
    onProgress?.({ phase: 'draw', loaded: 1, total: 1, label: 'Drawing on this device' });
    image = await draw(ready, prompt, style);
  }
  if (looksBlank(image)) throw new Error('The drawing came back blank. Try the description again.');
  const blob = await pixelsToPng(image, 512, 512);
  return new File([blob], `described-${style}.png`, { type: 'image/png' });
}

async function draw(
  ready: NonNullable<typeof sessions>,
  prompt: string,
  style: DescribeStyle,
): Promise<Float32Array> {
  const ort = await loadOrt();
  const ids = encodeClipPrompt(buildImagePrompt(prompt, style), ready.tokenizer);
  const text = await ready.text.run({
    input_ids: new ort.Tensor('int32', ids, [1, 77]),
  });
  const hidden = tensorFloats(text.encoder_hidden_states);
  // The exported SDXS step feeds raw noise to the UNet, then forms the clean latent.
  const noise = gaussian(1 * 4 * 64 * 64);
  const unet = await ready.unet.run({
    sample: new ort.Tensor('float16', float32ToFloat16(noise), [1, 4, 64, 64]),
    timestep: new ort.Tensor('float32', Float32Array.from([999]), [1]),
    encoder_hidden_states: new ort.Tensor('float16', float32ToFloat16(hidden), [1, 77, 768]),
  });
  const eps = tensorFloats(unet.noise_pred);
  const latent = new Float32Array(eps.length);
  for (let index = 0; index < eps.length; index += 1) {
    latent[index] = 14.64259147644043 * noise[index] - 14.579278945922852 * eps[index];
  }
  const decoded = await ready.vae.run({
    latent: new ort.Tensor('float16', float32ToFloat16(latent), [1, 4, 64, 64]),
  });
  return tensorFloats(decoded.image);
}

async function preferredProvider(): Promise<Provider> {
  return (await localDescribeAvailable()) ? 'webgpu' : 'wasm';
}

function looksBlank(image: Float32Array): boolean {
  let sum = 0;
  let dark = 0;
  for (const value of image) {
    sum += value;
    if (value < 0.02) dark += 1;
  }
  return sum / image.length < 0.02 || dark / image.length > 0.98;
}

function tensorFloats(tensor: { data: unknown; type: string }): Float32Array {
  if (tensor.data instanceof Float32Array) return tensor.data;
  if (typeof Float16Array !== 'undefined' && tensor.data instanceof Float16Array) {
    return Float32Array.from(tensor.data);
  }
  if (tensor.data instanceof Uint16Array) return float16ToFloat32(tensor.data);
  throw new Error('The drawing model returned an unexpected image.');
}

async function loadSessions(onProgress: ((progress: LocalDescribeProgress) => void) | undefined, provider: Provider) {
  if (sessions?.provider === provider) {
    onProgress?.({ phase: 'ready', loaded: 1, total: 1, label: 'Model ready' });
    return sessions;
  }
  const ort = await loadOrt();
  if (!modelBytes) {
    const index = await fetchJson<ModelIndex>(`${MODEL_ROOT}/index.json`);
    const total = index.files.reduce((sum, file) => sum + file.bytes, 0);
    let loaded = 0;
    const blobs = new Map<string, Uint8Array>();
    for (const file of index.files) {
      const bytes = await loadCachedFile(file, (delta) => {
        loaded += delta;
        onProgress?.({
          phase: 'download',
          loaded,
          total,
          label: `Downloading the drawing model (${Math.min(100, Math.round((loaded / total) * 100))}%)`,
        });
      });
      blobs.set(file.name, bytes);
    }
    modelBytes = blobs;
  }
  onProgress?.({ phase: 'ready', loaded: 1, total: 1, label: 'Starting the drawing model' });
  const tokenizer = JSON.parse(new TextDecoder().decode(modelBytes.get('tokenizer.json'))) as {
    model: { vocab: Record<string, number>; merges: Array<[string, string] | string> };
  };
  const options = { executionProviders: [provider] };
  if (sessions) {
    await sessions.text.release();
    await sessions.unet.release();
    await sessions.vae.release();
  }
  sessions = {
    provider,
    text: await ort.InferenceSession.create(modelBytes.get('text_encoder_fp16.onnx')!, options),
    unet: await ort.InferenceSession.create(modelBytes.get('unet_fp16.onnx')!, options),
    vae: await ort.InferenceSession.create(modelBytes.get('vae_large_decoder_fp16.onnx')!, options),
    tokenizer,
  };
  return sessions;
}

async function loadOrt(): Promise<OrtModule> {
  if (!ortPromise) {
    ortPromise = import('onnxruntime-web/webgpu').then((ort) => {
      ort.env.wasm.wasmPaths = '/ort/';
      return ort;
    });
  }
  return ortPromise;
}

async function loadCachedFile(
  file: { name: string; parts: string[] },
  onBytes: (delta: number) => void,
): Promise<Uint8Array> {
  const cache = await caches.open(CACHE);
  const chunks: Uint8Array[] = [];
  let size = 0;
  let complete = true;
  for (const part of file.parts) {
    const cached = await cache.match(part);
    if (!cached) {
      complete = false;
      break;
    }
    const chunk = new Uint8Array(await cached.arrayBuffer());
    chunks.push(chunk);
    size += chunk.length;
    onBytes(chunk.length);
  }
  if (!complete) {
    chunks.length = 0;
    size = 0;
    for (const part of file.parts) {
      const response = await fetch(part);
      if (!response.ok) throw new Error('The drawing model could not be downloaded.');
      const chunk = new Uint8Array(await response.arrayBuffer());
      chunks.push(chunk);
      size += chunk.length;
      onBytes(chunk.length);
      // Cache each chunk. A single multi-hundred-megabyte entry can fail in the Cache API.
      try {
        await cache.put(part, new Response(chunk, { headers: { 'content-type': 'application/octet-stream' } }));
      } catch {
        // A full cache still leaves the downloaded model usable for this visit.
      }
    }
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  return bytes;
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new Error('The drawing model is not available.');
  return response.json() as Promise<T>;
}

function gaussian(length: number): Float32Array {
  const values = new Float32Array(length);
  for (let index = 0; index < length; index += 2) {
    const u = Math.max(1e-7, Math.random());
    const v = Math.random();
    const mag = Math.sqrt(-2 * Math.log(u));
    values[index] = mag * Math.cos(2 * Math.PI * v);
    if (index + 1 < length) values[index + 1] = mag * Math.sin(2 * Math.PI * v);
  }
  return values;
}

function float32ToFloat16(input: Float32Array): Uint16Array {
  const output = new Uint16Array(input.length);
  for (let index = 0; index < input.length; index += 1) output[index] = toHalf(input[index]);
  return output;
}

function float16ToFloat32(input: Uint16Array): Float32Array {
  const output = new Float32Array(input.length);
  for (let index = 0; index < input.length; index += 1) output[index] = fromHalf(input[index]);
  return output;
}

function toHalf(value: number): number {
  const float = new Float32Array(1);
  const int = new Uint32Array(float.buffer);
  float[0] = value;
  const bits = int[0];
  const sign = (bits >>> 16) & 0x8000;
  let exponent = ((bits >>> 23) & 0xff) - 127 + 15;
  let mantissa = bits & 0x7fffff;
  if (exponent <= 0) {
    if (exponent < -10) return sign;
    mantissa = (mantissa | 0x800000) >>> (1 - exponent);
    return sign | ((mantissa + 0x1000) >>> 13);
  }
  if (exponent >= 31) return sign | 0x7c00;
  return sign | (exponent << 10) | ((mantissa + 0x1000) >>> 13);
}

function fromHalf(value: number): number {
  const sign = (value & 0x8000) << 16;
  let exponent = (value >>> 10) & 0x1f;
  let mantissa = value & 0x3ff;
  if (exponent === 0) {
    if (mantissa === 0) return sign ? -0 : 0;
    while ((mantissa & 0x400) === 0) {
      mantissa <<= 1;
      exponent -= 1;
    }
    exponent += 1;
    mantissa &= 0x3ff;
  } else if (exponent === 31) {
    const bits = sign | 0x7f800000 | (mantissa << 13);
    const int = new Uint32Array([bits]);
    return new Float32Array(int.buffer)[0];
  }
  const bits = sign | ((exponent + 127 - 15) << 23) | (mantissa << 13);
  return new Float32Array(new Uint32Array([bits]).buffer)[0];
}

async function pixelsToPng(chw: Float32Array, width: number, height: number): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Could not draw that image.');
  const pixels = context.createImageData(width, height);
  const plane = width * height;
  for (let index = 0; index < plane; index += 1) {
    pixels.data[index * 4] = clampByte(chw[index] * 255);
    pixels.data[index * 4 + 1] = clampByte(chw[plane + index] * 255);
    pixels.data[index * 4 + 2] = clampByte(chw[plane * 2 + index] * 255);
    pixels.data[index * 4 + 3] = 255;
  }
  context.putImageData(pixels, 0, 0);
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((next) => (next ? resolve(next) : reject(new Error('Could not draw that image.'))), 'image/png');
  });
  return blob;
}

function clampByte(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}
