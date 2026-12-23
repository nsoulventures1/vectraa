export type PdfImage = {
  rgb: Uint8Array;
  pixelWidth: number;
  pixelHeight: number;
  pageWidth: number;
  pageHeight: number;
};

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

function encode(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}

async function deflate(bytes: Uint8Array): Promise<Uint8Array> {
  if (typeof CompressionStream === 'undefined') {
    throw new Error('This browser cannot compress the PDF image.');
  }
  const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new CompressionStream('deflate'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

function xrefLine(offset: number): string {
  return `${String(offset).padStart(10, '0')} 00000 n \n`;
}

/** One-page PDF with a FlateDecode RGB image. Built locally; no PDF library. */
export async function rgbImageToPdf(image: PdfImage): Promise<Uint8Array> {
  const compressed = await deflate(image.rgb);
  const objects: Uint8Array[] = [];

  const add = (body: Uint8Array | string) => {
    objects.push(typeof body === 'string' ? encode(body) : body);
  };

  add('<< /Type /Catalog /Pages 2 0 R >>');
  add('<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${image.pageWidth} ${image.pageHeight}] /Contents 4 0 R /Resources << /XObject << /Im0 5 0 R >> >> >>`);

  const content = `q ${image.pageWidth} 0 0 ${image.pageHeight} 0 0 cm /Im0 Do Q\n`;
  add(`<< /Length ${content.length} >>\nstream\n${content}endstream`);

  const imageHeader = `<< /Type /XObject /Subtype /Image /Width ${image.pixelWidth} /Height ${image.pixelHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode /Length ${compressed.length} >>\nstream\n`;
  add(concat([encode(imageHeader), compressed, encode('\nendstream')]));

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
  for (let index = 1; index < offsets.length; index += 1) xref += xrefLine(offsets[index]);
  xref += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  chunks.push(encode(xref));
  return concat(chunks);
}

export function rgbaToRgb(rgba: Uint8ClampedArray, background: { r: number; g: number; b: number }): Uint8Array {
  const rgb = new Uint8Array((rgba.length / 4) * 3);
  for (let source = 0, target = 0; source < rgba.length; source += 4, target += 3) {
    const alpha = rgba[source + 3] / 255;
    rgb[target] = Math.round(rgba[source] * alpha + background.r * (1 - alpha));
    rgb[target + 1] = Math.round(rgba[source + 1] * alpha + background.g * (1 - alpha));
    rgb[target + 2] = Math.round(rgba[source + 2] * alpha + background.b * (1 - alpha));
  }
  return rgb;
}

export function parseCssColor(value: string): { r: number; g: number; b: number } {
  const hex = value.trim();
  const short = hex.match(/^#([0-9a-f]{3})$/i);
  if (short) {
    return {
      r: parseInt(short[1][0] + short[1][0], 16),
      g: parseInt(short[1][1] + short[1][1], 16),
      b: parseInt(short[1][2] + short[1][2], 16),
    };
  }
  const full = hex.match(/^#([0-9a-f]{6})$/i);
  if (full) {
    return {
      r: parseInt(full[1].slice(0, 2), 16),
      g: parseInt(full[1].slice(2, 4), 16),
      b: parseInt(full[1].slice(4, 6), 16),
    };
  }
  return { r: 255, g: 255, b: 255 };
}
