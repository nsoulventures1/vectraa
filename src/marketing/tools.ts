import type { Faq } from './faq';

export type SvgToolId = 'png' | 'pdf' | 'editor' | 'compress';

export type SvgToolPage = {
  id: SvgToolId;
  path: string;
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

export const SVG_TOOL_LASTMOD = '2026-12-23';

export const SVG_TOOL_PAGES: SvgToolPage[] = [
  {
    id: 'png',
    path: '/svg-to-png',
    title: 'SVG to PNG Converter — Free, No Upload | Vectraa',
    description: 'Convert SVG to PNG free in your browser. Set the size, keep transparency or pick a background colour, then download. The SVG is never uploaded.',
    eyebrow: 'FREE SVG TO PNG CONVERTER',
    heading: 'SVG to PNG converter.',
    lead: 'Turn an SVG into a PNG on this device. Choose the pixel size, keep a transparent background or fill it with a colour, and download the PNG. The file is not uploaded.',
    intro: 'PNG is the format most apps, slides and chats expect. This converter paints your SVG with the browser, so text, gradients and paths stay as sharp as the size you choose.',
    lastmod: SVG_TOOL_LASTMOD,
    benefits: [
      { title: 'Size you control', body: 'Export at the SVG’s own size, a multiple of it, or a custom width and height.' },
      { title: 'Transparent or solid', body: 'Keep the alpha channel, or place the artwork on white, black or any colour.' },
      { title: 'Stays in the browser', body: 'The SVG is read locally. Vectraa does not receive the file, and there is no daily cap.' },
    ],
    sections: [
      {
        heading: 'How to convert SVG to PNG',
        paragraphs: [
          'Open an SVG, drop one onto the page, or paste the markup. Vectraa reads the width, height or viewBox and suggests a PNG size. Change the scale or type a custom size, then download.',
          'Use a transparent background when the PNG will sit on another colour. Use a solid background when the next app fills transparency with black.',
        ],
        tips: [
          '2× or 3× is usually enough for slides and retina screens.',
          'If the SVG has no width or height, Vectraa uses the viewBox.',
        ],
      },
      {
        heading: 'What this converter keeps',
        paragraphs: [
          'The browser paints the SVG, including text that uses fonts already on the device. External images, scripts and remote links are removed before the preview is drawn.',
          'Need a PDF instead? Open SVG to PDF. Need a smaller SVG first? Run the compressor, then convert.',
        ],
      },
    ],
    faqs: [
      { question: 'Is the SVG to PNG converter free?', answer: 'Yes. Convert and download as many files as you want. There is no account, no watermark and no daily limit.' },
      { question: 'Does the SVG get uploaded?', answer: 'No. The file stays in your browser. Vectraa paints the PNG on your device.' },
      { question: 'Can I keep a transparent background?', answer: 'Yes. Leave the background set to transparent, or pick a colour if the next app needs a solid canvas.' },
      { question: 'Can I choose the PNG size?', answer: 'Yes. Use 1×, 2×, 3× or 4×, or type a custom width and height in pixels.' },
      { question: 'Does it work with SVG text?', answer: 'Yes. Text is painted with fonts already installed on your device. If a named font is missing, the browser substitutes another face.' },
    ],
    related: [
      { path: '/svg-to-pdf', label: 'SVG to PDF' },
      { path: '/svg-editor', label: 'SVG viewer and editor' },
      { path: '/svg-compressor', label: 'SVG compressor' },
      { path: '/', label: 'Image to SVG converter' },
    ],
  },
  {
    id: 'pdf',
    path: '/svg-to-pdf',
    title: 'SVG to PDF Converter — Free, No Upload | Vectraa',
    description: 'Convert SVG to PDF free in your browser. Vectraa paints the SVG on your device and downloads a one-page PDF. The file is never uploaded.',
    eyebrow: 'FREE SVG TO PDF CONVERTER',
    heading: 'SVG to PDF converter.',
    lead: 'Make a one-page PDF from an SVG in your browser. Set the export size, pick a background, and download. The SVG is not uploaded.',
    intro: 'A PDF is easy to print, email and drop into a document. This tool paints the SVG locally, then writes a PDF page that matches the artwork size.',
    lastmod: SVG_TOOL_LASTMOD,
    benefits: [
      { title: 'Printable page', body: 'The PDF page follows the SVG width and height, so logos and wordmarks keep their proportions.' },
      { title: 'Sharp raster export', body: 'Choose 1× to 4× so the page stays crisp when you zoom or print.' },
      { title: 'Private by design', body: 'The SVG never leaves the browser. There is no account and no conversion quota.' },
    ],
    sections: [
      {
        heading: 'How to convert SVG to PDF',
        paragraphs: [
          'Open or paste an SVG, check the preview, choose a scale, then download the PDF. Transparent areas are placed on white unless you pick another background, because a PDF page needs a solid canvas.',
          'The download is a one-page PDF that contains a high-resolution painting of the SVG. It is meant for sharing and print proofs. If you need editable vector paths, keep the original SVG.',
        ],
      },
      {
        heading: 'When to use PNG instead',
        paragraphs: [
          'Use SVG to PNG when the next step is a slide, a chat image or a transparent overlay. Use PDF when someone asked for a document they can print or attach.',
        ],
      },
    ],
    faqs: [
      { question: 'Is SVG to PDF free?', answer: 'Yes. There is no account, no watermark and no daily conversion limit.' },
      { question: 'Is the PDF a vector file?', answer: 'The PDF page contains a high-resolution painting of the SVG. Keep the SVG if you need editable paths.' },
      { question: 'Does the file leave my browser?', answer: 'No. Vectraa writes the PDF on your device and does not upload the SVG.' },
      { question: 'What happens to transparency?', answer: 'Transparent areas are composited onto white, or onto the background colour you choose.' },
      { question: 'Can I convert SVG with text?', answer: 'Yes. The browser paints the text with fonts on your device, then the PDF stores that painting.' },
    ],
    related: [
      { path: '/svg-to-png', label: 'SVG to PNG' },
      { path: '/svg-editor', label: 'SVG viewer and editor' },
      { path: '/svg-compressor', label: 'SVG compressor' },
      { path: '/', label: 'Image to SVG converter' },
    ],
  },
  {
    id: 'editor',
    path: '/svg-editor',
    title: 'SVG Viewer and Editor — Free Online, No Upload | Vectraa',
    description: 'View and edit SVG code in your browser. Live preview, fill colours, width and height, then download. The file is never uploaded.',
    eyebrow: 'FREE SVG VIEWER AND EDITOR',
    heading: 'SVG viewer and editor.',
    lead: 'Open an SVG, paste the markup, and watch the preview update. Change fill colours or the size, then download the edited file. Nothing is uploaded.',
    intro: 'This is a small editor for everyday SVG jobs: check a file, tweak a colour, set a width, and save. The preview uses a cleaned copy of the markup so scripts cannot run.',
    lastmod: SVG_TOOL_LASTMOD,
    benefits: [
      { title: 'Live preview', body: 'Edit the code or paste a new file and the preview updates on this device.' },
      { title: 'Colour and size', body: 'Recolour fills and strokes, and set the width and height without leaving the page.' },
      { title: 'Safe preview', body: 'Scripts, event handlers and remote links are stripped before the SVG is shown.' },
    ],
    sections: [
      {
        heading: 'View or edit an SVG',
        paragraphs: [
          'Drop a file, choose one from disk, or paste SVG markup. The left side is the code. The right side is the painted preview. Download when the preview looks right.',
          'Colour chips list the fills and strokes Vectraa found. Pick a chip, choose a new colour, and the markup updates. Width and height write pixel sizes onto the root SVG.',
        ],
      },
      {
        heading: 'What this editor is for',
        paragraphs: [
          'Use it to inspect a logo, fix a colour, or prepare an SVG before converting it to PNG or PDF. It is not a full illustration program. For tracing a photo into SVG, use the image converter.',
        ],
      },
    ],
    faqs: [
      { question: 'Can I paste SVG code?', answer: 'Yes. Paste the markup into the editor. The preview updates after Vectraa cleans the SVG.' },
      { question: 'Does the editor upload my file?', answer: 'No. Viewing and editing happen in your browser.' },
      { question: 'Can I change colours?', answer: 'Yes. Detected fill and stroke colours appear as chips. Choose a chip and a new colour to rewrite that paint.' },
      { question: 'Can I change the SVG size?', answer: 'Yes. Set width and height in pixels. The viewBox stays so the artwork scales cleanly.' },
      { question: 'Is there a usage limit?', answer: 'No. Open and download as many SVGs as your browser can handle.' },
    ],
    related: [
      { path: '/svg-to-png', label: 'SVG to PNG' },
      { path: '/svg-to-pdf', label: 'SVG to PDF' },
      { path: '/svg-compressor', label: 'SVG compressor' },
      { path: '/', label: 'Image to SVG converter' },
    ],
  },
  {
    id: 'compress',
    path: '/svg-compressor',
    title: 'SVG Compressor — Free SVG Optimizer, No Upload | Vectraa',
    description: 'Compress and optimize SVG files free in your browser. See the before and after size, then download a smaller SVG. The file is never uploaded.',
    eyebrow: 'FREE SVG COMPRESSOR',
    heading: 'SVG compressor and optimizer.',
    lead: 'Shrink an SVG on this device. Vectraa strips editor leftovers, comments and extra precision, then shows the before and after size so you can download the smaller file.',
    intro: 'Exported SVGs often carry comments, metadata and long decimals. This compressor removes that extra weight without sending the file anywhere.',
    lastmod: SVG_TOOL_LASTMOD,
    benefits: [
      { title: 'Before and after size', body: 'See the original bytes, the optimized bytes and how much space you saved.' },
      { title: 'Keeps the drawing', body: 'Paths, text and colours stay. The tool does not retrace or flatten the artwork.' },
      { title: 'No upload, no quota', body: 'Optimization runs in the browser. There is no daily cap and no account.' },
    ],
    sections: [
      {
        heading: 'How SVG compression works here',
        paragraphs: [
          'Vectraa removes XML declarations, comments, metadata, editor namespaces and default attributes. It shortens colours such as #ffffff to #fff and rounds long decimals. If the result is not smaller, you keep the original.',
          'This is a local optimizer, not a visual redraw. It will not merge complex paths the way a desktop editor might. For fewer nodes after a trace, read the guide on reducing SVG nodes.',
        ],
      },
      {
        heading: 'After you compress',
        paragraphs: [
          'Download the smaller SVG, or send it to SVG to PNG or SVG to PDF. If you still need to edit a fill, open the SVG viewer and editor.',
        ],
      },
    ],
    faqs: [
      { question: 'Is the SVG compressor free?', answer: 'Yes. Compress as many files as you want. There is no account and no daily limit.' },
      { question: 'Does compression change how the SVG looks?', answer: 'The drawing stays. Rounding long decimals can change a coordinate by a tiny fraction. Preview the result before you download.' },
      { question: 'Is my SVG uploaded?', answer: 'No. The optimizer runs in your browser.' },
      { question: 'What does the compressor remove?', answer: 'Comments, metadata, editor attributes, extra whitespace, default opacity values and overly long colour or number text.' },
      { question: 'What if the file does not get smaller?', answer: 'Vectraa keeps the original markup when optimization would not save bytes.' },
    ],
    related: [
      { path: '/svg-to-png', label: 'SVG to PNG' },
      { path: '/svg-to-pdf', label: 'SVG to PDF' },
      { path: '/svg-editor', label: 'SVG viewer and editor' },
      { path: '/guides/reduce-svg-nodes', label: 'How to reduce SVG nodes' },
    ],
  },
];

export function currentSvgToolPage(pathname = window.location.pathname): SvgToolPage | null {
  const normalized = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;
  return SVG_TOOL_PAGES.find((page) => page.path === normalized) ?? null;
}
