import type { Faq } from './faq';

export type HeicPage = {
  path: '/heic-to-jpg' | '/heic-to-png';
  format: 'image/jpeg' | 'image/png';
  title: string;
  description: string;
  eyebrow: string;
  heading: string;
  lead: string;
  intro: string;
  lastmod: string;
  benefits: Array<{ title: string; body: string }>;
  sections: Array<{ heading: string; paragraphs: string[]; tips?: string[] }>;
  faqs: Faq[];
  related: Array<{ path: string; label: string }>;
};

export const HEIC_LASTMOD = '2026-12-23';

export const HEIC_PAGES: HeicPage[] = [
  {
    path: '/heic-to-jpg',
    format: 'image/jpeg',
    title: 'HEIC to JPG Converter — iPhone Photos, No Upload | Vectraa',
    description: 'Convert HEIC to JPG in your browser. Batch convert iPhone photos, set JPEG quality, and download one file or a ZIP. The photos are not uploaded.',
    eyebrow: 'HEIC TO JPG',
    heading: 'HEIC to JPG converter.',
    lead: 'Convert iPhone HEIC photos to JPG on this device. Add one photo or a batch, choose the JPEG quality, and download the results. The photos are not uploaded.',
    intro: 'Many apps and websites still expect a JPG. This converter reads the HEIC in your browser and writes a JPEG, including when you drop several photos at once.',
    lastmod: HEIC_LASTMOD,
    benefits: [
      { title: 'Batch conversion', body: 'Add several HEIC photos and convert them together. One photo downloads as a JPG. Several download as a ZIP.' },
      { title: 'Quality you choose', body: 'A higher JPEG quality keeps more detail and makes a larger file. A lower quality makes a smaller file.' },
      { title: 'Stays on the device', body: 'The decoder is served from Vectraa and runs in the browser. There is no upload and no daily cap.' },
    ],
    sections: [
      {
        heading: 'Why an iPhone photo is HEIC',
        paragraphs: [
          'iPhones often save photos as HEIC, also called HEIF. The file is smaller than a comparable JPG, but some Windows apps, forms and older editors cannot open it.',
          'Converting to JPG makes a copy those apps can open. The original HEIC stays on your device.',
        ],
      },
      {
        heading: 'The decoder license',
        paragraphs: [
          'HEIC decoding uses libheif and libde265, served from Vectraa as separate files. Those libraries are LGPL-3.0. Commercial use is allowed. The files stay separate so they can be replaced, and the license text is published with them.',
          'The LGPL covers copyright in the decoder. It does not grant rights under HEVC patents. That is a separate question from the copyright license.',
        ],
      },
    ],
    faqs: [
      { question: 'Can I convert more than one HEIC?', answer: 'Yes. Add several photos. If more than one converts, Vectraa downloads a ZIP of the JPG files.' },
      { question: 'Does quality change the photo size in pixels?', answer: 'No. Quality changes JPEG compression. The pixel width and height stay the same.' },
      { question: 'Are my photos uploaded?', answer: 'No. Decoding and conversion run in your browser.' },
      { question: 'Can I get a PNG instead?', answer: 'Yes. The HEIC to PNG page writes PNG files, which keep sharp edges and transparency better than JPG.' },
    ],
    related: [
      { path: '/heic-to-png', label: 'HEIC to PNG' },
      { path: '/jpg-to-svg', label: 'JPG to SVG' },
      { path: '/image-resizer-kb', label: 'Resize image in KB' },
      { path: '/png-to-svg', label: 'PNG to SVG' },
    ],
  },
  {
    path: '/heic-to-png',
    format: 'image/png',
    title: 'HEIC to PNG Converter — Batch Convert iPhone Photos | Vectraa',
    description: 'Convert HEIC to PNG in your browser. Batch convert iPhone photos and download one PNG or a ZIP. PNG keeps sharp detail. The photos are not uploaded.',
    eyebrow: 'HEIC TO PNG',
    heading: 'HEIC to PNG converter.',
    lead: 'Convert HEIC photos to PNG on this device. PNG is lossless, so the converted file keeps the decoded pixels without JPEG compression. Add one photo or a batch.',
    intro: 'PNG is the better choice when the photo will be edited again, or when you want a file without JPEG artifacts. The conversion still happens in the browser.',
    lastmod: HEIC_LASTMOD,
    benefits: [
      { title: 'Lossless PNG', body: 'The decoded pixels are written as PNG. There is no JPEG quality slider because PNG does not use that compression.' },
      { title: 'Several photos at once', body: 'Convert a batch and download a ZIP when there is more than one PNG.' },
      { title: 'No upload', body: 'The HEIC is read on this device. Vectraa does not receive the photo.' },
    ],
    sections: [
      {
        heading: 'PNG or JPG after HEIC',
        paragraphs: [
          'Use PNG when you want to edit the photo again or keep text and sharp edges clean. Use JPG when a form or chat asks for JPEG, or when the file needs to be smaller.',
          'A PNG made from a photo is often larger than a JPG of the same photo. That is expected, because PNG does not throw away detail to save space.',
        ],
      },
    ],
    faqs: [
      { question: 'Why is there no quality slider?', answer: 'PNG is lossless. The page writes the decoded image without a JPEG quality setting.' },
      { question: 'Will the PNG keep transparency?', answer: 'If the HEIC contains transparency and the decoder returns it, the PNG keeps it. A normal iPhone photo is usually opaque.' },
      { question: 'Can I convert a batch?', answer: 'Yes. More than one converted photo downloads as a ZIP.' },
    ],
    related: [
      { path: '/heic-to-jpg', label: 'HEIC to JPG' },
      { path: '/png-to-svg', label: 'PNG to SVG' },
      { path: '/image-resizer-kb', label: 'Resize image in KB' },
      { path: '/png-to-dxf', label: 'PNG to DXF' },
    ],
  },
];

export function currentHeicPage(pathname: string): HeicPage | null {
  const path = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;
  return HEIC_PAGES.find((page) => page.path === path) ?? null;
}
