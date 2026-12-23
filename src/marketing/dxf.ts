import type { Faq } from './faq';

export type DxfPage = {
  path: '/svg-to-dxf' | '/png-to-dxf';
  kind: 'svg' | 'image';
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

export const DXF_LASTMOD = '2026-12-23';

export const DXF_PAGES: DxfPage[] = [
  {
    path: '/svg-to-dxf',
    kind: 'svg',
    title: 'SVG to DXF Converter — Laser, CNC and Cricut | Vectraa',
    description: 'Convert SVG to DXF in your browser for laser cutters, CNC and cutting machines. Set millimetres or inches, flatten curves, and download R12 DXF. No upload.',
    eyebrow: 'FREE SVG TO DXF CONVERTER',
    heading: 'SVG to DXF converter.',
    lead: 'Turn an SVG into an R12 DXF on this device. Paths, shapes, transforms and curves become cut lines. Choose millimetres, inches or pixels, then download the DXF. The file is not uploaded.',
    intro: 'Laser software, CNC controllers and many cutting apps still open DXF more reliably than SVG. This converter writes ASCII DXF R12, the version those programs most often accept.',
    lastmod: DXF_LASTMOD,
    benefits: [
      { title: 'Cut-ready outlines', body: 'Paths, rectangles, circles, ellipses, lines and polygons are written as DXF polylines or circles.' },
      { title: 'Real units', body: 'Export in millimetres, inches, or pixels at a DPI you choose. The drawing keeps the SVG size unless you scale it.' },
      { title: 'Stays in the browser', body: 'The SVG is read locally. Vectraa does not receive the file, and there is no daily cap.' },
    ],
    sections: [
      {
        heading: 'What the DXF contains',
        paragraphs: [
          'Curves are flattened to polylines. A smaller tolerance follows the curve more closely and writes more points. Circles stay circles when the transform does not squash them.',
          'Fills are not hatches. A filled shape is exported as its outline, which is what a cutter follows. Text is left out unless you convert it to paths first. Each stroke or fill colour can become its own layer.',
        ],
        tips: [
          'Use millimetres for most laser and CNC jobs.',
          'Open the DXF in your machine software and check the size before cutting.',
          'Stroke width is not expanded. The centre line of the path is exported.',
        ],
      },
    ],
    faqs: [
      { question: 'Which DXF version is this?', answer: 'R12 ASCII, also called AC1009. It is the widely compatible version for laser, CNC and cutting software.' },
      { question: 'Are curves kept as curves?', answer: 'Circles stay circles when they are not distorted. Other curves are flattened to polylines within the tolerance you set.' },
      { question: 'Does the SVG get uploaded?', answer: 'No. The conversion runs in your browser.' },
      { question: 'Can I convert a PNG instead?', answer: 'Yes. The PNG to DXF page traces the image first, then writes the DXF.' },
    ],
    related: [
      { path: '/png-to-dxf', label: 'PNG to DXF' },
      { path: '/svg-to-png', label: 'SVG to PNG' },
      { path: '/png-to-svg-for-cricut', label: 'PNG to SVG for Cricut' },
      { path: '/guides/prepare-svg-for-cricut-laser-cutting', label: 'Prepare an SVG for cutting' },
    ],
  },
  {
    path: '/png-to-dxf',
    kind: 'image',
    title: 'PNG to DXF Converter — Trace an Image to DXF | Vectraa',
    description: 'Convert PNG, JPG or WebP to DXF in your browser. Vectraa traces the image to SVG paths, then writes an R12 DXF for cutting. The image is not uploaded.',
    eyebrow: 'PNG TO DXF',
    heading: 'PNG to DXF converter.',
    lead: 'Drop a PNG, JPG or WebP. Vectraa traces it to SVG paths on this device, then writes a DXF you can open in laser, CNC or cutting software. The image is not uploaded.',
    intro: 'A photo or logo file is not a cut path. This page traces the image first, so the DXF contains outlines rather than pixels.',
    lastmod: DXF_LASTMOD,
    benefits: [
      { title: 'Trace, then cut', body: 'The image becomes SVG paths, and those paths become DXF polylines.' },
      { title: 'Same unit controls', body: 'After tracing, choose millimetres, inches or pixels, plus the curve tolerance.' },
      { title: 'Private on the device', body: 'Tracing and DXF export both run in the browser. There is no upload and no daily cap.' },
    ],
    sections: [
      {
        heading: 'When to start from a PNG',
        paragraphs: [
          'Use this page when the artwork is a PNG, JPG or WebP and the machine wants DXF. A clean, high-contrast logo traces more reliably than a photograph.',
          'If you already have an SVG, use the SVG to DXF page. That keeps the original paths instead of tracing them again.',
        ],
      },
    ],
    faqs: [
      { question: 'Does a JPG work too?', answer: 'Yes. PNG, JPG and WebP can be traced, then exported as DXF.' },
      { question: 'Will a photograph become a clean cut file?', answer: 'A simple logo or line drawing works best. A busy photo can produce many small paths. Check the preview before you cut.' },
      { question: 'Is the image uploaded?', answer: 'No. Tracing and the DXF export run in your browser.' },
    ],
    related: [
      { path: '/svg-to-dxf', label: 'SVG to DXF' },
      { path: '/png-to-svg', label: 'PNG to SVG' },
      { path: '/png-to-svg-for-cricut', label: 'PNG to SVG for Cricut' },
      { path: '/image-to-svg', label: 'Image to SVG' },
    ],
  },
];

export function currentDxfPage(pathname: string): DxfPage | null {
  const path = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;
  return DXF_PAGES.find((page) => page.path === path) ?? null;
}
