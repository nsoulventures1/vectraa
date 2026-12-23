import { detectRasterMime } from '../vector/fileSignature';
import { searchQualityAndScale } from './search';
import { kbToBytes } from './units';

export type OutputFormat = 'image/jpeg' | 'image/png' | 'image/webp';

export type CropBox = { x: number; y: number; width: number; height: number };

export type ResizeRequest = {
  file: File;
  minKb: number;
  maxKb: number;
  width?: number;
  height?: number;
  format: OutputFormat;
  rotate: 0 | 90 | 180 | 270;
  crop?: CropBox | null;
  whiteBackground: boolean;
  signatureCleanup: boolean;
};

export type ResizeResult = {
  blob: Blob;
  width: number;
  height: number;
  bytes: number;
  quality: number;
  format: OutputFormat;
};

export async function assertRasterFile(file: File): Promise<void> {
  if (file.size === 0) throw new Error('The selected file is empty.');
  const header = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  if (!detectRasterMime(header)) throw new Error('Use a JPG, PNG or WebP image.');
}

export async function resizeImageToTarget(request: ResizeRequest): Promise<ResizeResult> {
  await assertRasterFile(request.file);
  if (!(request.maxKb > 0) || request.minKb < 0 || request.minKb > request.maxKb) {
    throw new Error('Set a target size, or a minimum that is not above the maximum.');
  }
  const bitmap = await createImageBitmap(request.file);
  try {
    const prepared = drawPrepared(bitmap, request);
    const maxBytes = kbToBytes(request.maxKb);
    const minBytes = request.minKb > 0 ? kbToBytes(request.minKb) : 0;
    const targetWidth = request.width && request.width > 0 ? Math.round(request.width) : prepared.width;
    const targetHeight = request.height && request.height > 0 ? Math.round(request.height) : prepared.height;

    const encode = async (quality: number, scale: number) => {
      const canvas = scaleCanvas(prepared, Math.max(1, Math.round(targetWidth * scale)), Math.max(1, Math.round(targetHeight * scale)), request.whiteBackground || request.format === 'image/jpeg');
      const blob = await canvasToBlob(canvas, request.format, quality);
      return blob.size;
    };

    if (request.format === 'image/png') {
      const fitted = await fitPng(prepared, targetWidth, targetHeight, maxBytes, request.whiteBackground);
      return { ...fitted, format: request.format, quality: 1 };
    }

    const found = await searchQualityAndScale(encode, maxBytes, minBytes);
    const canvas = scaleCanvas(prepared, Math.max(1, Math.round(targetWidth * found.scale)), Math.max(1, Math.round(targetHeight * found.scale)), request.whiteBackground || request.format === 'image/jpeg');
    const blob = await canvasToBlob(canvas, request.format, found.quality);
    if (blob.size > maxBytes) throw new Error('The resized file is still over the target. Lower the pixel size and try again.');
    return { blob, width: canvas.width, height: canvas.height, bytes: blob.size, quality: found.quality, format: request.format };
  } finally {
    bitmap.close();
  }
}

function drawPrepared(bitmap: ImageBitmap, request: ResizeRequest): HTMLCanvasElement {
  const crop = normalizeCrop(request.crop, bitmap.width, bitmap.height);
  const rotated = request.rotate === 90 || request.rotate === 270;
  const canvas = document.createElement('canvas');
  canvas.width = rotated ? crop.height : crop.width;
  canvas.height = rotated ? crop.width : crop.height;
  const context = canvas.getContext('2d', { willReadFrequently: request.signatureCleanup });
  if (!context) throw new Error('This browser cannot resize images.');
  if (request.whiteBackground || request.format === 'image/jpeg') {
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  context.translate(canvas.width / 2, canvas.height / 2);
  context.rotate((request.rotate * Math.PI) / 180);
  context.drawImage(bitmap, crop.x, crop.y, crop.width, crop.height, -crop.width / 2, -crop.height / 2, crop.width, crop.height);
  if (request.signatureCleanup) cleanSignature(context, canvas.width, canvas.height);
  return canvas;
}

function normalizeCrop(crop: CropBox | null | undefined, width: number, height: number): CropBox {
  if (!crop) return { x: 0, y: 0, width, height };
  const x = clamp(Math.round(crop.x), 0, width - 1);
  const y = clamp(Math.round(crop.y), 0, height - 1);
  return {
    x,
    y,
    width: clamp(Math.round(crop.width), 1, width - x),
    height: clamp(Math.round(crop.height), 1, height - y),
  };
}

function cleanSignature(context: CanvasRenderingContext2D, width: number, height: number) {
  const image = context.getImageData(0, 0, width, height);
  const data = image.data;
  for (let index = 0; index < data.length; index += 4) {
    const luminance = 0.2126 * data[index] + 0.7152 * data[index + 1] + 0.0722 * data[index + 2];
    if (luminance > 210) {
      data[index] = 255;
      data[index + 1] = 255;
      data[index + 2] = 255;
    } else {
      const ink = Math.max(0, Math.min(255, (luminance - 40) * 0.72));
      data[index] = ink;
      data[index + 1] = ink;
      data[index + 2] = ink;
    }
    data[index + 3] = 255;
  }
  context.putImageData(image, 0, 0);
}

function scaleCanvas(source: HTMLCanvasElement, width: number, height: number, white: boolean): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser cannot resize images.');
  if (white) {
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, width, height);
  }
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  context.drawImage(source, 0, 0, width, height);
  return canvas;
}

async function fitPng(source: HTMLCanvasElement, width: number, height: number, maxBytes: number, white: boolean) {
  let scale = 1;
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const canvas = scaleCanvas(source, Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale)), white);
    const blob = await canvasToBlob(canvas, 'image/png', 1);
    if (blob.size <= maxBytes) return { blob, width: canvas.width, height: canvas.height, bytes: blob.size };
    scale *= 0.82;
  }
  throw new Error('PNG cannot reach that size without becoming too small. Choose JPG.');
}

function canvasToBlob(canvas: HTMLCanvasElement, format: OutputFormat, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('The browser could not encode this image.')), format, quality);
  });
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
