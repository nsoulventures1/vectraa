export type PdfPageSize = 'a4' | 'letter' | 'fit';
export type PdfOrientation = 'auto' | 'portrait' | 'landscape';

export type PdfJpegPage = {
  jpeg: Uint8Array;
  pixelWidth: number;
  pixelHeight: number;
};

export type ImagesToPdfOptions = {
  pageSize: PdfPageSize;
  orientation: PdfOrientation;
  marginMm: number;
};

const PAGE_POINTS = {
  a4: { width: 595.28, height: 841.89 },
  letter: { width: 612, height: 792 },
};

export function jpegSize(bytes: Uint8Array): { width: number; height: number } {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error('The PDF writer expected a JPEG image.');
  let offset = 2;
  while (offset + 8 < bytes.length) {
    if (bytes[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = bytes[offset + 1];
    if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7)) {
      offset += 2;
      continue;
    }
    const length = (bytes[offset + 2] << 8) | bytes[offset + 3];
    if (marker >= 0xc0 && marker <= 0xc3) {
      return {
        height: (bytes[offset + 5] << 8) | bytes[offset + 6],
        width: (bytes[offset + 7] << 8) | bytes[offset + 8],
      };
    }
    offset += 2 + length;
  }
  throw new Error('Could not read the JPEG size.');
}

export function imagesToPdf(pages: PdfJpegPage[], options: ImagesToPdfOptions): Uint8Array {
  if (pages.length === 0) throw new Error('Add at least one image.');
  const margin = Math.max(0, options.marginMm) * 72 / 25.4;
  const objects: Uint8Array[] = [];
  const add = (body: Uint8Array | string) => {
    objects.push(typeof body === 'string' ? encode(body) : body);
  };

  add('<< /Type /Catalog /Pages 2 0 R >>');
  add('PAGES');

  const kids: string[] = [];
  pages.forEach((page, index) => {
    const pageId = 3 + index * 3;
    const contentId = pageId + 1;
    const imageId = pageId + 2;
    kids.push(`${pageId} 0 R`);
    const box = pageBox(page, options, margin);
    add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${fmt(box.pageWidth)} ${fmt(box.pageHeight)}] /Contents ${contentId} 0 R /Resources << /XObject << /Im0 ${imageId} 0 R >> >> >>`);
    const content = `q ${fmt(box.drawWidth)} 0 0 ${fmt(box.drawHeight)} ${fmt(box.x)} ${fmt(box.y)} cm /Im0 Do Q\n`;
    add(`<< /Length ${content.length} >>\nstream\n${content}endstream`);
    const header = `<< /Type /XObject /Subtype /Image /Width ${page.pixelWidth} /Height ${page.pixelHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.jpeg.length} >>\nstream\n`;
    add(concat([encode(header), page.jpeg, encode('\nendstream')]));
  });

  objects[1] = encode(`<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${pages.length} >>`);

  const header = concat([encode('%PDF-1.4\n%'), new Uint8Array([0x80, 0x80, 0x80, 0x80]), encode('\n')]);
  const chunks: Uint8Array[] = [header];
  const offsets = [0];
  let position = header.length;
  objects.forEach((body, index) => {
    const prefix = encode(`${index + 1} 0 obj\n`);
    const suffix = encode('\nendobj\n');
    offsets.push(position);
    chunks.push(prefix, body, suffix);
    position += prefix.length + body.length + suffix.length;
  });
  const xrefStart = position;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let index = 1; index < offsets.length; index += 1) xref += `${String(offsets[index]).padStart(10, '0')} 00000 n \n`;
  xref += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  chunks.push(encode(xref));
  return concat(chunks);
}

function pageBox(page: PdfJpegPage, options: ImagesToPdfOptions, margin: number) {
  const landscapeImage = page.pixelWidth > page.pixelHeight;
  const landscape = options.orientation === 'landscape' || (options.orientation === 'auto' && landscapeImage);
  if (options.pageSize === 'fit') {
    const pageWidth = page.pixelWidth + margin * 2;
    const pageHeight = page.pixelHeight + margin * 2;
    return { pageWidth, pageHeight, drawWidth: page.pixelWidth, drawHeight: page.pixelHeight, x: margin, y: margin };
  }
  const base = PAGE_POINTS[options.pageSize];
  const pageWidth = landscape ? base.height : base.width;
  const pageHeight = landscape ? base.width : base.height;
  const innerWidth = Math.max(1, pageWidth - margin * 2);
  const innerHeight = Math.max(1, pageHeight - margin * 2);
  const scale = Math.min(innerWidth / page.pixelWidth, innerHeight / page.pixelHeight);
  const drawWidth = page.pixelWidth * scale;
  const drawHeight = page.pixelHeight * scale;
  return {
    pageWidth,
    pageHeight,
    drawWidth,
    drawHeight,
    x: (pageWidth - drawWidth) / 2,
    y: (pageHeight - drawHeight) / 2,
  };
}

function fmt(value: number): string {
  return (Math.round(value * 100) / 100).toString();
}

function encode(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}

function concat(parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

export async function fileToJpegPage(file: File): Promise<PdfJpegPage> {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser cannot prepare the PDF.');
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92));
  if (!blob) throw new Error('The browser could not write a JPEG for the PDF.');
  const jpeg = new Uint8Array(await blob.arrayBuffer());
  const size = jpegSize(jpeg);
  return { jpeg, pixelWidth: size.width, pixelHeight: size.height };
}

export function isPdfImage(file: File): boolean {
  const name = file.name.toLowerCase();
  return file.type === 'image/jpeg' || file.type === 'image/png' || name.endsWith('.jpg') || name.endsWith('.jpeg') || name.endsWith('.png');
}
