export type DecodedHeic = {
  width: number;
  height: number;
  data: Uint8ClampedArray;
};

type HeifImage = {
  get_width: () => number;
  get_height: () => number;
  display: (target: ImageData, done: (result: ImageData | null) => void) => void;
};

type HeifModule = {
  HeifDecoder: new () => { decode: (bytes: Uint8Array) => HeifImage[] };
};

let decoderPromise: Promise<HeifModule> | null = null;

export function isHeicFile(file: File): boolean {
  const name = file.name.toLowerCase();
  return file.type === 'image/heic' || file.type === 'image/heif' || name.endsWith('.heic') || name.endsWith('.heif');
}

export async function decodeHeic(file: File): Promise<DecodedHeic> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const libheif = await loadDecoder();
  const images = new libheif.HeifDecoder().decode(bytes);
  const image = images[0];
  if (!image) throw new Error('This HEIC file did not contain a photo Vectraa could decode.');
  const width = image.get_width();
  const height = image.get_height();
  const pixels = new ImageData(width, height);
  await new Promise<void>((resolve, reject) => {
    image.display(pixels, (result) => {
      if (!result) reject(new Error('The HEIC decoder could not read this photo.'));
      else resolve();
    });
  });
  return { width, height, data: pixels.data };
}

async function loadDecoder(): Promise<HeifModule> {
  if (!decoderPromise) {
    const decoderUrl = '/vendor/libheif/libheif-bundle.mjs';
    decoderPromise = import(/* @vite-ignore */ decoderUrl).then(async (module: { default: (options?: object) => Promise<HeifModule> | HeifModule }) => {
      const factory = module.default;
      return await factory();
    });
  }
  return decoderPromise;
}

export async function heicToBlob(file: File, format: 'image/jpeg' | 'image/png', quality: number): Promise<Blob> {
  const decoded = await decodeHeic(file);
  const canvas = document.createElement('canvas');
  canvas.width = decoded.width;
  canvas.height = decoded.height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser cannot convert HEIC photos.');
  const pixels = new Uint8ClampedArray(decoded.data.length);
  pixels.set(decoded.data);
  context.putImageData(new ImageData(pixels, decoded.width, decoded.height), 0, 0);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, format, quality));
  if (!blob) throw new Error('The browser could not write the converted photo.');
  return blob;
}
