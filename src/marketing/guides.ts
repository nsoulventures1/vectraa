import type { Faq } from './faq';

export type GuideSection = {
  heading: string;
  paragraphs: string[];
  tips?: string[];
};

export type GuideTool = {
  name: string;
  reason: string;
  href: string;
};

export const AMAZON_ASSOCIATE_TAG = 'vectraa-21';
export const CREATIVE_FABRICA_URL = 'https://www.creativefabrica.com/ref/30517372/';
export const AFFILIATE_DISCLOSURE = 'Some links here are affiliate links. If you buy through them, Vectraa may earn a small commission at no extra cost to you. As an Amazon Associate I earn from qualifying purchases.';

export function amazonIndiaSearch(query: string): string {
  return `https://www.amazon.in/s?k=${encodeURIComponent(query)}&tag=${AMAZON_ASSOCIATE_TAG}`;
}

export type GuidePage = {
  path: string;
  title: string;
  description: string;
  eyebrow: string;
  heading: string;
  lead: string;
  updated: string;
  readingTime: string;
  sections: GuideSection[];
  tools: GuideTool[];
  faqs: Faq[];
  lastmod: string;
  relatedConverters: Array<{ path: string; label: string }>;
};

export const GUIDE_PAGES: GuidePage[] = [
  {
    path: '/guides/convert-logo-to-svg',
    title: 'How to Convert a Logo to SVG Without Losing Quality | Vectraa',
    description: 'Learn how to convert a JPG or PNG logo to a clean SVG, choose the right source file, inspect tracing quality and avoid common vectorization problems.',
    eyebrow: 'LOGO VECTORIZATION GUIDE',
    heading: 'How to convert a logo to SVG without losing quality',
    lead: 'A practical workflow for turning raster brand artwork into scalable paths while preserving edges, colors and recognizable geometry.',
    updated: 'December 1, 2026',
    readingTime: '6 min read',
    lastmod: '2026-12-01',
    relatedConverters: [
      { path: '/logo-vectorizer', label: 'Vectorize your logo free' },
      { path: '/convert-logo-to-svg', label: 'Convert a logo to SVG' },
      { path: '/photo-of-logo-to-svg', label: 'Photo or WhatsApp logo to SVG' },
    ],
    faqs: [
      { question: 'What file should I start with when converting a logo?', answer: 'Use the largest, cleanest version you have. A transparent PNG is usually easier to trace than a small JPEG or a screenshot.' },
      { question: 'Does Vectraa upload my logo?', answer: 'No. Your image is never uploaded. The logo and the SVG stay in your browser.' },
      { question: 'When is automatic tracing not enough?', answer: 'Very small text, gradients, photographic effects and badly damaged artwork may need a manual redraw. Keep an approved brand master as the reference.' },
    ],
    sections: [
      {
        heading: 'Start with the strongest source file',
        paragraphs: ['Vector tracing can only interpret the pixels it receives. Use the largest, cleanest version of the logo you can find. A transparent PNG is usually better than a small JPEG copied from a website because JPEG compression creates fuzzy edges and stray colors.'],
        tips: ['Prefer a large PNG or lossless image.', 'Avoid screenshots, shadows and textured backgrounds.', 'Crop excess space so the logo fills the canvas.'],
      },
      {
        heading: 'Use logo-focused tracing',
        paragraphs: ['Logos usually need fewer colors, smoother boundaries and less noise than photographs. Vectraa detects logo-like artwork and can apply Logo Rescue to simplify compression artifacts, remove a near-white background and compare multiple trace candidates before choosing a result.'],
      },
      {
        heading: 'Inspect the SVG before using it',
        paragraphs: ['Zoom in on curves, corners and small lettering. Compare the vector against the original, then check path count, approximate nodes and file size. A visually accurate result with an extreme node count can be difficult to edit or cut.'],
        tips: ['Check thin gaps and enclosed counters in letters.', 'Confirm brand colors against an approved reference.', 'Ask your printer or fabricator about required color and cutting settings.'],
      },
      {
        heading: 'Know when automatic tracing is not enough',
        paragraphs: ['Very small text, gradients, photographic effects and badly damaged artwork may need manual redrawing. Automatic vectorization is strongest when the original has clear edges and a limited palette. Keep the original image as a visual reference and never replace an approved brand master without review.'],
      },
    ],
    tools: [
      { name: 'Drawing tablet', reason: 'Redraw thin lettering and broken edges when a trace is not clean enough to keep.', href: amazonIndiaSearch('drawing tablet') },
      { name: 'Logo design book', reason: 'Check spacing, type and simple marks before you replace an approved brand file.', href: amazonIndiaSearch('logo design book') },
      { name: 'Color swatch book', reason: 'Compare printed brand colors with the SVG instead of trusting the screen.', href: amazonIndiaSearch('color swatch book') },
      { name: 'Font and logo SVG library', reason: 'Start from a real font or a simple logo graphic when the source image is too small to trace.', href: CREATIVE_FABRICA_URL },
    ],
  },
  {
    path: '/guides/png-vs-svg-for-printing',
    title: 'PNG vs SVG for Printing: Which Format Should You Use? | Vectraa',
    description: 'Compare PNG and SVG for printing, signage, apparel and packaging. Learn when a raster image is enough and when scalable vector paths are the better choice.',
    eyebrow: 'PRINT FILE GUIDE',
    heading: 'PNG vs SVG for printing: which format should you use?',
    lead: 'Choose the right artwork format for print, packaging, apparel and signage without confusing resolution with vector quality.',
    updated: 'December 1, 2026',
    readingTime: '5 min read',
    lastmod: '2026-12-01',
    relatedConverters: [
      { path: '/png-to-svg', label: 'Convert PNG to SVG free' },
      { path: '/image-to-svg', label: 'Image to SVG converter' },
    ],
    faqs: [
      { question: 'Should I print from PNG or SVG?', answer: 'Use SVG for logos, icons, lettering and flat illustrations that must scale. Use a high-resolution PNG for photographs and textured artwork when the pixel size already fits the print.' },
      { question: 'Does an SVG always print sharply?', answer: 'A genuine path-based SVG scales cleanly. An SVG that only embeds a raster image does not. Confirm the file contains paths before you send it.' },
      { question: 'Can I send an SVG straight to a printer?', answer: 'Often, yes. Still confirm color mode, bleed, fonts and the preferred file format with the vendor. SVG support varies by workflow.' },
    ],
    sections: [
      {
        heading: 'The short answer',
        paragraphs: ['Use SVG for logos, icons, lettering and flat illustrations that must scale cleanly. Use PNG for photographs, textured artwork and finished raster graphics when the pixel dimensions are already sufficient for the final print size.'],
      },
      {
        heading: 'Why SVG scales cleanly',
        paragraphs: ['SVG describes shapes and paths instead of storing a fixed grid of pixels. A genuine vector can be enlarged without becoming blocky, which makes it useful for signs, packaging and other jobs that may reuse the same artwork at many sizes.'],
        tips: ['Confirm that the SVG contains paths rather than an embedded raster image.', 'Outline or supply fonts when the production vendor requests it.', 'Review colors and transparency in the vendor’s preferred software.'],
      },
      {
        heading: 'When PNG is still the better file',
        paragraphs: ['Photographs and complex painted effects can require thousands of vector shapes. In those cases a high-resolution PNG may look better, remain smaller and be easier for the print workflow to process. The required pixel dimensions depend on the physical size and the printer’s specifications.'],
      },
      {
        heading: 'Prepare files for a production handoff',
        paragraphs: ['Export the SVG at the intended proportions, inspect small details and keep a reference PNG alongside it. Always ask the production vendor which color mode, bleed, fonts and file format they require; SVG support varies between print and machine workflows.'],
      },
    ],
    tools: [
      { name: 'Photo paper', reason: 'Proof a photograph as a PNG when tracing it would create thousands of shapes.', href: amazonIndiaSearch('photo paper') },
      { name: 'Printable vinyl sheets', reason: 'Check a sign or label at the real print size, where a vector stays sharp.', href: amazonIndiaSearch('printable vinyl sheets') },
      { name: 'Heat transfer vinyl', reason: 'Apparel and similar jobs need cuttable paths, not a PNG stretched to fit.', href: amazonIndiaSearch('heat transfer vinyl') },
      { name: 'Print-ready SVG bundle', reason: 'Use a simple vector illustration when you do not have artwork that should be traced.', href: CREATIVE_FABRICA_URL },
    ],
  },
  {
    path: '/guides/prepare-svg-for-cricut-laser-cutting',
    title: 'How to Prepare an SVG for Cricut and Laser Cutting | Vectraa',
    description: 'Prepare SVG artwork for Cricut, vinyl and laser cutting by cleaning paths, removing tiny details, checking closed shapes and testing machine-specific settings.',
    eyebrow: 'CUTTING WORKFLOW GUIDE',
    heading: 'How to prepare an SVG for Cricut and laser cutting',
    lead: 'Turn traced artwork into a practical cutting file by controlling complexity, overlaps, small gaps and production tolerances.',
    updated: 'December 1, 2026',
    readingTime: '6 min read',
    lastmod: '2026-12-01',
    relatedConverters: [
      { path: '/png-to-svg-for-cricut', label: 'PNG to SVG for Cricut' },
      { path: '/line-art-vectorizer', label: 'Vectorize line art free' },
    ],
    faqs: [
      { question: 'What artwork traces well for Cricut?', answer: 'Solid silhouettes, clear outlines and limited colors. Photographs, soft shadows and textured artwork make poor cutting files.' },
      { question: 'Does Vectraa set blade or laser power?', answer: 'No. Blade, speed, power and material settings belong in the machine software. Import the SVG, check the physical size, and test on scrap.' },
      { question: 'How do I avoid a messy cut?', answer: 'Delete specks left by image noise, watch the path count, and leave enough space between cut lines for the material.' },
    ],
    sections: [
      {
        heading: 'Begin with simple, high-contrast artwork',
        paragraphs: ['Cutting machines follow geometry, not visual appearance. Solid silhouettes, clear outlines and limited colors are easier to prepare than photographs, soft shadows or textured artwork. Use the line-art preset for monochrome drawings and the logo preset for flat-color designs.'],
      },
      {
        heading: 'Reduce unnecessary complexity',
        paragraphs: ['Thousands of tiny paths and nodes can slow design software and create rough motion. Inspect the vector health report, remove specks and simplify details that are smaller than the material or machine can reproduce.'],
        tips: ['Delete isolated paths caused by image noise.', 'Merge touching shapes when the workflow requires a single cut.', 'Keep enough space between adjacent cut lines.'],
      },
      {
        heading: 'Check shapes, layers and overlaps',
        paragraphs: ['Closed shapes are important for many fill and cutting operations. Look for doubled outlines, open ends and stacked shapes that could make the machine repeat a cut. Separate colors into deliberate layers when producing multi-color vinyl or engraving passes.'],
      },
      {
        heading: 'Test before final production',
        paragraphs: ['Machine, blade, power, speed and material settings are not stored reliably as universal SVG instructions. Import the SVG into the machine’s software, check its physical dimensions and run a small test using the exact material. Follow the manufacturer’s safety guidance and never leave a laser unattended.'],
      },
    ],
    tools: [
      { name: 'Cricut Joy', reason: 'A small cutter for importing the SVG and testing a decal before a larger job.', href: amazonIndiaSearch('cricut joy') },
      { name: 'Silhouette Cameo', reason: 'Another hobby cutter that follows SVG paths, so you can check the file in a second app.', href: amazonIndiaSearch('silhouette cameo') },
      { name: 'Adhesive vinyl sheets', reason: 'Spare vinyl for a scrap test, so specks and tight gaps show up before the final cut.', href: amazonIndiaSearch('adhesive vinyl sheets') },
      { name: 'Cut-file SVG bundle', reason: 'Start from a simple cut file when a photo is too detailed for the machine.', href: CREATIVE_FABRICA_URL },
    ],
  },
  {
    path: '/guides/reduce-svg-nodes',
    title: 'How to Reduce SVG Nodes and File Size After Tracing | Vectraa',
    description: 'Learn why traced SVG files contain too many nodes, how to simplify paths without ruining shapes, and how to balance visual accuracy with editability.',
    eyebrow: 'SVG CLEANUP GUIDE',
    heading: 'How to reduce SVG nodes and file size after tracing',
    lead: 'Make automatically traced vectors easier to edit, share and manufacture without flattening the details that matter.',
    updated: 'December 1, 2026',
    readingTime: '5 min read',
    lastmod: '2026-12-01',
    relatedConverters: [
      { path: '/image-to-svg', label: 'Create a cleaner SVG' },
      { path: '/image-to-vector', label: 'Convert image to vector art' },
    ],
    faqs: [
      { question: 'Why do traced SVGs have so many nodes?', answer: 'A tracer follows pixel edges. Compression noise, gradients, shadows and texture become extra paths and nodes. More nodes are not automatically a better vector.' },
      { question: 'Does fewer nodes always look better?', answer: 'No. Simplify until the silhouette and important gaps still match the original, then stop. If a reduction closes a counter in a letter, keep the detail.' },
      { question: 'How should I read Vectraa’s quality report?', answer: 'Paths, approximate nodes, file size and visual fidelity are warnings, not a universal pass or fail. A simple logo should stay compact. A detailed illustration can legitimately be complex.' },
    ],
    sections: [
      {
        heading: 'Why traced SVGs become complex',
        paragraphs: ['A tracer follows visible pixel boundaries. Compression noise, gradients, shadows and textured backgrounds create many small color regions, which can become separate paths with large numbers of nodes. More nodes do not automatically mean a more accurate or useful vector.'],
      },
      {
        heading: 'Clean the raster before tracing',
        paragraphs: ['Cropping, denoising and reducing unimportant colors can prevent complexity instead of repairing it later. For poor logo files, Vectraa’s Logo Rescue performs local cleanup before tracing. For photographs, accept that high visual fidelity often requires more geometry.'],
        tips: ['Remove an unwanted background.', 'Increase useful contrast without clipping thin details.', 'Use the preset that matches the artwork type.'],
      },
      {
        heading: 'Balance fidelity and editability',
        paragraphs: ['Compare the result at the size where it will actually be used. Simplify smooth curves carefully, then check corners, lettering and small gaps. If a reduction changes the silhouette or closes an important gap, undo it and keep more detail in that region.'],
      },
      {
        heading: 'Use the quality report as a warning system',
        paragraphs: ['Vectraa reports paths, approximate nodes, SVG size and visual fidelity. Treat these as diagnostic signals rather than a universal pass or fail score. A detailed illustration can legitimately be complex, while a simple logo should usually remain compact.'],
      },
    ],
    tools: [
      { name: 'Drawing tablet', reason: 'Clean edges and remove texture before you trace, which keeps the node count down.', href: amazonIndiaSearch('drawing tablet') },
      { name: 'Tracing lightbox', reason: 'Hold a printout over the original and see where extra nodes changed the shape.', href: amazonIndiaSearch('tracing lightbox') },
      { name: 'Vector design book', reason: 'See which points to delete without closing a gap in a letter.', href: amazonIndiaSearch('vector graphic design book') },
      { name: 'Simple SVG and font library', reason: 'Pick a simple icon or font instead of tracing a noisy photograph.', href: CREATIVE_FABRICA_URL },
    ],
  },
];

export function currentGuidePage(pathname = window.location.pathname): GuidePage | null {
  const normalized = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;
  return GUIDE_PAGES.find((page) => page.path === normalized) ?? null;
}
