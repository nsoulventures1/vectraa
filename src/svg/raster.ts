import { prepareSvgForRender, readSvgSize } from './parseSvg';
import { parseCssColor, rgbImageToPdf, rgbaToRgb } from './pdf';
import { sanitizeUserSvg } from './sanitizeUserSvg';

export type RasterOptions = {
  width: number;
  height: number;
  background: string | null;
};

function loadSvgImage(svg: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('The browser could not paint this SVG. Check the markup and try again.'));
    };
    image.src = url;
  });
}

export async function rasterizeSvgToCanvas(svg: string, options: RasterOptions): Promise<HTMLCanvasElement> {
  const clean = sanitizeUserSvg(svg).svg;
  const prepared = prepareSvgForRender(clean, options.width, options.height);
  const image = await loadSvgImage(prepared);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(options.width));
  canvas.height = Math.max(1, Math.round(options.height));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser cannot create a drawing canvas.');
  if (options.background) {
    context.fillStyle = options.background;
    context.fillRect(0, 0, canvas.width, canvas.height);
  } else {
    context.clearRect(0, 0, canvas.width, canvas.height);
  }
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
}

export async function svgToPngBlob(svg: string, options: RasterOptions): Promise<Blob> {
  const canvas = await rasterizeSvgToCanvas(svg, options);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('The browser could not encode a PNG from this SVG.');
  return blob;
}

export async function svgToPdfBlob(svg: string, options: RasterOptions & { pageWidth?: number; pageHeight?: number }): Promise<Blob> {
  const background = options.background ?? '#ffffff';
  const canvas = await rasterizeSvgToCanvas(svg, { ...options, background });
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser cannot read the rasterized SVG.');
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  const rgb = rgbaToRgb(pixels.data, parseCssColor(background));
  const size = readSvgSize(svg);
  const pdf = await rgbImageToPdf({
    rgb,
    pixelWidth: canvas.width,
    pixelHeight: canvas.height,
    pageWidth: options.pageWidth ?? size.width,
    pageHeight: options.pageHeight ?? size.height,
  });
  const pdfBytes = new Uint8Array(pdf.byteLength);
  pdfBytes.set(pdf);
  return new Blob([pdfBytes], { type: 'application/pdf' });
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}
