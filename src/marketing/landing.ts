import type { Faq } from './faq';
import { GUIDE_PAGES } from './guides';
import { INFO_PAGES } from './info';
import { DXF_PAGES } from './dxf';
import { HEIC_PAGES } from './heic';
import { IMAGE_PDF_PAGES } from './imagePdf';
import { PASSPORT_PAGES } from './passport';
import { RESIZER_PAGES } from './resizer';
import { SVG_TOOL_PAGES } from './tools';

export type PageLink = { path: string; label: string };

export type LandingSection = {
  heading: string;
  paragraphs: string[];
  tips?: string[];
};

export type LandingExample = {
  beforeSrc: string;
  afterSrc: string;
  beforeAlt: string;
  afterAlt: string;
  caption: string;
  width: number;
  height: number;
};

export type LandingPage = {
  path: string;
  title: string;
  description: string;
  eyebrow: string;
  heading: string;
  lead: string;
  links?: string;
  intro: string;
  benefits: Array<{ title: string; body: string }>;
  /** Date this page's own wording last changed. Not a site-wide stamp. */
  lastmod: string;
  related: PageLink[];
  guide: PageLink;
  sections?: LandingSection[];
  limits?: string[];
  faqs?: Faq[];
  example?: LandingExample;
};

export type InlineSegment = { text: string; href?: string };

const INLINE_LINK = /\[([^[\]]+)\]\((\/[^)\s]*)\)/g;

function knownContentPaths(): Set<string> {
  return new Set([
    '/',
    ...LANDING_PAGES.map((page) => page.path),
    ...GUIDE_PAGES.map((page) => page.path),
    ...INFO_PAGES.map((page) => page.path),
    ...SVG_TOOL_PAGES.map((page) => page.path),
    ...RESIZER_PAGES.map((page) => page.path),
    ...DXF_PAGES.map((page) => page.path),
    ...HEIC_PAGES.map((page) => page.path),
    ...IMAGE_PDF_PAGES.map((page) => page.path),
    ...PASSPORT_PAGES.map((page) => page.path),
  ]);
}

export function inlineLinkSegments(source: string): InlineSegment[] {
  const allowed = knownContentPaths();
  const segments: InlineSegment[] = [];
  let cursor = 0;
  for (const match of source.matchAll(INLINE_LINK)) {
    const index = match.index ?? 0;
    if (index > cursor) segments.push({ text: source.slice(cursor, index) });
    const href = match[2];
    if (allowed.has(href)) segments.push({ text: match[1], href });
    cursor = index + match[0].length;
  }
  if (cursor < source.length) segments.push({ text: source.slice(cursor) });
  return segments;
}

export const LANDING_PAGES: LandingPage[] = [
  {
    path: '/png-to-svg',
    title: 'PNG to SVG Converter — Free, No Upload | Vectraa',
    description: 'Convert PNG to SVG online, free in your browser. Vectraa traces transparent PNG artwork into genuine SVG paths with no upload, no account and no watermark.',
    eyebrow: 'FREE PNG TO SVG CONVERTER',
    heading: 'PNG to SVG converter.',
    lead: 'Convert a PNG to SVG in your browser, for free. Transparency is preserved, the file is not uploaded, and the download has no watermark.',
    links: 'Using the SVG for print or cutting? Read [PNG vs SVG for printing](/guides/png-vs-svg-for-printing) and [how to prepare an SVG for Cricut and laser cutting](/guides/prepare-svg-for-cricut-laser-cutting), or try [PNG to SVG for Cricut](/png-to-svg-for-cricut).',
    intro: 'PNG is excellent for finished raster artwork, but it becomes blurry when enlarged. Vectraa analyzes edges, colors and transparency before choosing a tracing workflow for a reusable SVG.',
    benefits: [
      { title: 'Preserve transparency', body: 'Transparent artwork is detected and routed through a suitable vector workflow.' },
      { title: 'Inspect before download', body: 'Compare the PNG and SVG side by side and zoom in to review edge quality.' },
      { title: 'Private by design', body: 'Core conversion runs locally in your browser without requiring an account.' },
    ],
    lastmod: '2026-12-29',
    related: [
      { path: '/jpg-to-svg', label: 'JPG to vector converter' },
      { path: '/png-to-svg-no-upload', label: 'PNG to SVG, no upload' },
      { path: '/png-to-svg-for-cricut', label: 'PNG to SVG for Cricut' },
      { path: '/webp-to-svg', label: 'WebP to SVG' },
    ],
    guide: { path: '/guides/png-vs-svg-for-printing', label: 'PNG vs SVG for printing' },
  },
  {
    path: '/jpg-to-svg',
    title: 'JPG to SVG Converter — Free JPG to Vector Online | Vectraa',
    description: 'Free JPG to SVG converter. Vectraa traces JPEG images, including phone photos, into editable SVG vector paths with no upload, no account and no watermark.',
    eyebrow: 'FREE JPG TO VECTOR CONVERTER',
    heading: 'JPG to vector converter.',
    lead: 'Convert a JPG or JPEG to a vector SVG online, in your browser. This free JPG to vector converter never uploads your image and does not add a watermark.',
    links: 'For other formats, use the [image to SVG](/image-to-svg) or [PNG to SVG](/png-to-svg) converter. If the JPG is a logo, see [how to convert a logo to SVG](/guides/convert-logo-to-svg).',
    intro: 'JPEG compression can introduce noise and blurred edges. Vectraa evaluates the source first, then applies a suitable preset or Logo Rescue workflow before tracing.',
    benefits: [
      { title: 'Clean compressed artwork', body: 'Logo Rescue can simplify colors, reduce noise and remove near-white backgrounds.' },
      { title: 'Choose the intended use', body: 'Review checks for web, print, branding, packaging, signage and cutting workflows.' },
      { title: 'Download real paths', body: 'The exported SVG contains vector geometry rather than a raster image hidden inside SVG.' },
    ],
    lastmod: '2026-12-29',
    related: [
      { path: '/image-to-vector', label: 'Convert image to vector art' },
      { path: '/photo-of-logo-to-svg', label: 'Photo or WhatsApp logo to SVG' },
      { path: '/jpg-to-vector', label: 'From JPG to vector, free' },
      { path: '/png-to-svg', label: 'PNG to SVG' },
    ],
    guide: { path: '/guides/convert-logo-to-svg', label: 'How to convert a logo to SVG' },
  },
  {
    path: '/webp-to-svg',
    title: 'WebP to SVG Converter — Free WebP to Vector, No Upload | Vectraa',
    description: 'Convert WebP to SVG online, free in your browser. Vectraa traces WebP graphics into scalable SVG paths with no upload, no account and no watermark.',
    eyebrow: 'FREE WEBP TO SVG CONVERTER',
    heading: 'WebP to SVG converter.',
    lead: 'Convert WebP to SVG in your browser, for free. The image stays on your device — no upload and no watermark on the download.',
    links: 'You can also convert a [PNG](/png-to-svg), [JPG](/jpg-to-svg) or any [image to SVG](/image-to-svg). After tracing, [reduce SVG nodes](/guides/reduce-svg-nodes) if the file is too complex.',
    intro: 'WebP reduces image size for the web, while SVG provides scalable geometry. Vectraa analyzes your WebP and selects an adaptive tracing workflow for its visual structure.',
    benefits: [
      { title: 'Browser-based', body: 'Convert on a current desktop browser without installing design software.' },
      { title: 'Adaptive tracing', body: 'Vectraa compares candidate traces and chooses the strongest result.' },
      { title: 'Production guidance', body: 'Purpose-aware checks flag common risks before you hand the SVG to a vendor.' },
    ],
    lastmod: '2026-12-29',
    related: [
      { path: '/png-to-svg', label: 'PNG to SVG' },
      { path: '/jpg-to-svg', label: 'JPG to vector converter' },
      { path: '/image-to-svg', label: 'Image to SVG' },
      { path: '/image-to-vector', label: 'Convert image to vector art' },
    ],
    guide: { path: '/guides/reduce-svg-nodes', label: 'How to reduce SVG nodes' },
  },
  {
    path: '/logo-vectorizer',
    title: 'Free Logo Vectorizer — Vectorize a Logo to SVG | Vectraa',
    description: 'Vectorize a JPG, PNG or WebP logo into clean SVG paths. Restore poor logo files with local Logo Rescue and smart color tracing.',
    eyebrow: 'FREE LOGO VECTORIZER',
    heading: 'Logo → Vector.',
    lead: 'Recover scalable brand artwork from JPG, PNG and WebP logo files with purpose-built tracing and Logo Rescue.',
    intro: 'Logos need clean edges, controlled colors and reusable geometry. Vectraa detects logo-like artwork and can apply local cleanup before generating genuine SVG paths.',
    benefits: [
      { title: 'Logo Rescue', body: 'Reduce JPEG noise, simplify colors and remove near-white backgrounds before tracing.' },
      { title: 'Brand-color focus', body: 'Logo workflows prioritize strong flat-color regions and recognizable geometry.' },
      { title: 'Ready for handoff', body: 'Download a branding-focused SVG and verify final production requirements with your vendor.' },
    ],
    lastmod: '2026-12-29',
    related: [
      { path: '/convert-logo-to-svg', label: 'Convert logo to SVG' },
      { path: '/photo-of-logo-to-svg', label: 'Photo or WhatsApp logo to SVG' },
      { path: '/jpg-to-svg', label: 'JPG to vector converter' },
      { path: '/stamp-to-svg', label: 'Stamp and seal to SVG' },
    ],
    guide: { path: '/guides/convert-logo-to-svg', label: 'How to convert a logo to SVG' },
  },
  {
    path: '/image-to-svg',
    title: 'Image to SVG Converter — Free Picture to SVG, No Upload | Vectraa',
    description: 'Free image to SVG and vector image converter that runs in your browser. Vectraa traces JPG, PNG and WebP into real SVG paths — no upload, no account and no watermark.',
    eyebrow: 'FREE IMAGE TO SVG CONVERTER',
    heading: 'Image to SVG — a free vector image converter.',
    lead: 'Convert an image to SVG or a vector in your browser, for free. Vectraa is an image-to-vector converter that traces JPG, PNG and WebP into genuine SVG paths. Your file is not uploaded, and the download has no watermark.',
    links: 'Need a specific format? Try the [JPG to SVG](/jpg-to-svg), [PNG to SVG](/png-to-svg) or [WebP to SVG](/webp-to-svg) converter, or read the guides on [converting a logo](/guides/convert-logo-to-svg) and [reducing SVG nodes](/guides/reduce-svg-nodes).',
    intro: 'Different artwork needs different treatment. Vectraa evaluates detail, colors, transparency and edge structure before recommending a vector workflow.',
    benefits: [
      { title: 'Automatic analysis', body: 'Artwork is classified as a logo, illustration, line art, signature or high-detail image.' },
      { title: 'Best-of-three tracing', body: 'Multiple candidates are compared instead of returning the first available trace.' },
      { title: 'Honest quality checks', body: 'The vector health score tells you if the SVG is clean before you download, next to fidelity, path count and file size.' },
    ],
    lastmod: '2026-12-29',
    related: [
      { path: '/jpg-to-svg', label: 'JPG to vector converter' },
      { path: '/png-to-svg', label: 'PNG to SVG' },
      { path: '/image-to-vector', label: 'Convert image to vector art' },
      { path: '/photo-of-logo-to-svg', label: 'Photo or WhatsApp logo to SVG' },
    ],
    guide: { path: '/guides/reduce-svg-nodes', label: 'How to reduce SVG nodes' },
  },
  {
    path: '/line-art-vectorizer',
    title: 'Line Art Vectorizer — Convert Drawing to SVG | Vectraa',
    description: 'Convert line drawings, signatures and monochrome artwork to scalable SVG paths with a dedicated browser-based tracing preset.',
    eyebrow: 'FREE LINE ART VECTORIZER',
    heading: 'Line art → Vector.',
    lead: 'Create scalable SVG paths from drawings, outlines, signatures and high-contrast monochrome artwork.',
    intro: 'Fine outlines need different tracing settings than colorful logos or photographs. Vectraa provides dedicated line-art and signature presets to preserve useful structure.',
    benefits: [
      { title: 'Fine-line preset', body: 'Use tracing tuned for outlines and high-contrast source artwork.' },
      { title: 'Zoom inspection', body: 'Inspect the vector at up to 4× before downloading it.' },
      { title: 'Cutting guidance', body: 'Check common complexity risks for Cricut and laser workflows before production.' },
    ],
    lastmod: '2026-12-29',
    related: [
      { path: '/signature-to-svg', label: 'Signature to SVG' },
      { path: '/stamp-to-svg', label: 'Stamp and seal to SVG' },
      { path: '/png-to-svg-for-cricut', label: 'PNG to SVG for Cricut' },
    ],
    guide: { path: '/guides/prepare-svg-for-cricut-laser-cutting', label: 'Prepare an SVG for Cricut and laser cutting' },
  },
  {
    path: '/signature-to-svg',
    title: 'Signature to SVG Converter — Free & Private | Vectraa',
    description: 'Turn a scanned or photographed signature into clean SVG paths with Vectraa. The signature preset runs in your browser, so the image is not uploaded.',
    eyebrow: 'FREE SIGNATURE TO SVG',
    heading: 'Signature → SVG.',
    lead: 'Convert a handwritten signature into scalable SVG paths without uploading the scan.',
    intro: 'A signature is a thin, high-contrast mark. Photographic tracing invents extra colors and nodes. Vectraa includes a signature preset for handwriting and initials, and the scan stays in your browser the whole time.',
    benefits: [
      { title: 'Signature preset', body: 'Tracing tuned for handwriting, initials and other monochrome marks.' },
      { title: 'Private by default', body: 'The scan is not uploaded to Vectraa. Conversion runs on your device.' },
      { title: 'Scales cleanly', body: 'Inspect the curves, then use the SVG in documents, email and print.' },
    ],
    lastmod: '2026-12-29',
    related: [
      { path: '/stamp-to-svg', label: 'Stamp and seal to SVG' },
      { path: '/line-art-vectorizer', label: 'Line art to SVG' },
      { path: '/photo-of-logo-to-svg', label: 'Photo or WhatsApp logo to SVG' },
    ],
    guide: { path: '/guides/reduce-svg-nodes', label: 'How to reduce SVG nodes after a thin trace' },
  },
  {
    path: '/png-to-svg-for-cricut',
    title: 'PNG to SVG for Cricut — Free Cutting Converter | Vectraa',
    description: 'Convert a PNG into an SVG you can prepare for Cricut, vinyl and laser cutting. Vectraa traces paths in your browser and shows what to check before you cut.',
    eyebrow: 'PNG TO SVG FOR CRICUT',
    heading: 'PNG → SVG for Cricut.',
    lead: 'Turn a high-contrast PNG into SVG paths you can import into Cricut Design Space and other cutting software.',
    intro: 'Cricut follows paths, not pixels. A photograph or a soft shadow becomes a messy cut. Start with a solid silhouette or a flat-color design, trace it in Vectraa, then remove specks and test on scrap. Vectraa does not set blade pressure or material. Your machine software does.',
    benefits: [
      { title: 'Paths, not a wrapped PNG', body: 'The download is SVG geometry a cutter can follow.' },
      { title: 'Complexity you can see', body: 'Check path count and tiny specks before you import the file.' },
      { title: 'No upload', body: 'The PNG is traced in your browser. It is not sent to a conversion server.' },
    ],
    lastmod: '2026-12-29',
    related: [
      { path: '/png-to-svg', label: 'PNG to SVG' },
      { path: '/line-art-vectorizer', label: 'Line art to SVG' },
      { path: '/image-to-svg', label: 'Image to SVG' },
    ],
    guide: { path: '/guides/prepare-svg-for-cricut-laser-cutting', label: 'How to prepare an SVG for cutting' },
  },
  {
    path: '/image-to-vector',
    title: 'Image to Vector Converter — Free Vector Art Online | Vectraa',
    description: 'Free image to vector converter online. Convert an image to vector art: Vectraa traces JPG, PNG and WebP into SVG paths in your browser. Never uploaded.',
    eyebrow: 'CONVERT IMAGE TO VECTOR ART',
    heading: 'Convert image to vector art.',
    lead: 'Convert an image to vector art online, for free. JPG, PNG and WebP — including a photo of a logo or stamp — become genuine SVG paths in your browser. No account, no watermark, and your image is never uploaded.',
    intro: 'Online does not have to mean uploaded. Vectraa opens in your browser and traces the artwork on your device. You get SVG paths you can zoom, compare and download. The vector health score tells you if that SVG is clean before you download. Soft photographs may stay simpler as a high-resolution image. Logos, stamps, icons and line art are the strongest candidates.',
    benefits: [
      { title: 'Free, with no account', body: 'Convert and download without signing up.' },
      { title: 'Real vectors', body: 'The SVG is paths, not your photo hidden inside an SVG file.' },
      { title: 'Stays on your device', body: 'Your image is never uploaded.' },
    ],
    lastmod: '2026-12-29',
    related: [
      { path: '/jpg-to-svg', label: 'JPG to vector converter' },
      { path: '/image-to-svg', label: 'Image to SVG' },
      { path: '/photo-of-logo-to-svg', label: 'Photo or WhatsApp logo to SVG' },
      { path: '/logo-vectorizer', label: 'Logo vectorizer' },
    ],
    guide: { path: '/guides/reduce-svg-nodes', label: 'How to reduce SVG nodes' },
  },
  {
    path: '/png-to-svg-no-upload',
    title: 'PNG to SVG No Upload — Private Converter | Vectraa',
    description: 'Convert PNG to SVG without uploading the file. Vectraa traces transparent artwork to vector paths locally in your browser.',
    eyebrow: 'PNG TO SVG WITH NO UPLOAD',
    heading: 'PNG to SVG, no upload.',
    lead: 'Trace a PNG to SVG without sending the file to a server. Vectraa keeps the image in your browser.',
    intro: 'Many free PNG to SVG sites ask you to upload a logo to their server. Vectraa does the opposite: the file is decoded and traced on your device, then you download the SVG. Transparent backgrounds are detected so logo artwork can keep a clear background.',
    benefits: [
      { title: 'Nothing to upload', body: 'Your image is never uploaded. The PNG is traced in the browser.' },
      { title: 'Transparency-aware', body: 'Clear backgrounds are detected before tracing.' },
      { title: 'Download and go', body: 'No account and no watermark on the SVG.' },
    ],
    lastmod: '2026-12-29',
    related: [
      { path: '/png-to-svg', label: 'PNG to SVG' },
      { path: '/jpg-to-svg', label: 'JPG to vector converter' },
      { path: '/signature-to-svg', label: 'Signature to SVG' },
      { path: '/photo-of-logo-to-svg', label: 'Photo or WhatsApp logo to SVG' },
    ],
    guide: { path: '/guides/png-vs-svg-for-printing', label: 'PNG vs SVG for printing' },
  },
  {
    path: '/convert-logo-to-svg',
    title: 'Convert Logo to SVG — Free & Private | Vectraa',
    description: 'Convert a logo to SVG with Vectraa. Trace a JPG, PNG or WebP logo into clean paths in your browser, then inspect edges before you download.',
    eyebrow: 'CONVERT LOGO TO SVG',
    heading: 'Convert your logo to SVG.',
    lead: 'Turn a raster logo into scalable SVG paths, free, without uploading the file.',
    intro: 'A logo needs smooth edges and a limited palette. Vectraa can treat logo-like artwork with a logo preset and optional Logo Rescue cleanup for noisy JPGs, then export genuine SVG paths. For a longer walkthrough, use the guide on converting a logo without losing quality.',
    benefits: [
      { title: 'Built for logos', body: 'Flat-color marks are traced for recognizable geometry, not photographic detail.' },
      { title: 'Logo Rescue', body: 'Optional local cleanup for compressed JPG logos before the trace.' },
      { title: 'Check the result', body: 'Zoom in and compare with the original before you replace a brand file.' },
    ],
    lastmod: '2026-12-29',
    related: [
      { path: '/logo-vectorizer', label: 'Logo vectorizer' },
      { path: '/photo-of-logo-to-svg', label: 'Photo or WhatsApp logo to SVG' },
      { path: '/jpg-to-svg', label: 'JPG to vector converter' },
      { path: '/stamp-to-svg', label: 'Stamp and seal to SVG' },
    ],
    guide: { path: '/guides/convert-logo-to-svg', label: 'How to convert a logo to SVG' },
  },
  {
    path: '/stamp-to-svg',
    title: 'Company Stamp and Seal to SVG — Free & Private | Vectraa',
    description: 'Turn a photo of a company stamp or seal into SVG. Vectraa keeps double rings, drops paper specks, and never uploads the image.',
    eyebrow: 'COMPANY STAMP AND SEAL TO SVG',
    heading: 'Company stamp and seal to SVG.',
    lead: 'Photograph a rubber stamp or a round seal and turn the ink into SVG paths. The photo stays in your browser. Your image is never uploaded.',
    intro: 'A stamp is a photo of ink on paper, not a clean logo file. Vectraa is for that kind of picture: a phone shot of a company stamp, a round seal, or a similar one-colour mark.',
    benefits: [
      { title: 'Double rings stay separate', body: 'When the gap between two rings is visible in the photo, the trace keeps two strokes instead of melting them into one band.' },
      { title: 'Paper specks come off', body: 'Dust and stray ink outside the mark are dropped. Specks inside a letter still need a look at 4×.' },
      { title: 'Check before you download', body: 'The vector health score tells you if the SVG is clean before you download. A low score means shoot again or redraw the broken letters.' },
    ],
    lastmod: '2026-12-29',
    related: [
      { path: '/signature-to-svg', label: 'Signature to SVG' },
      { path: '/photo-of-logo-to-svg', label: 'Photo or WhatsApp logo to SVG' },
      { path: '/company-stamp-vector-for-invoices', label: 'Stamp vector for invoices' },
      { path: '/logo-vectorizer', label: 'Logo vectorizer' },
    ],
    guide: { path: '/guides/reduce-svg-nodes', label: 'How to reduce SVG nodes after tracing' },
    sections: [
      {
        heading: 'How to photograph a stamp',
        paragraphs: [
          'Shoot straight down. A tilted phone turns a round seal into an ellipse, and the SVG will be that ellipse. If you can see the thickness of the paper, you are too low.',
          'Fill the frame with the stamp. A small circle in a photo of a whole page leaves the ink only a few pixels wide, and the letters break into dots.',
          'Use daylight from the side and leave the flash off. Flash puts a white disc on glossy ink. The tracer reads that disc as a hole in the middle of the seal.',
        ],
        tips: [
          'Stamp on plain paper. A wood desk, a patterned invoice, or a second stamp overlapping the first becomes extra paths.',
          'Wait until the ink is dry, then press a wrinkled sheet flat under a book.',
          'Crop to the stamp in your photo app before you drop the file here.',
        ],
      },
      {
        heading: 'What the trace keeps, and what it will not invent',
        paragraphs: [
          'A rubber stamp is usually one ink: two rings, lettering, a star or a monogram. Vectraa follows that ink and leaves the paper out. A paper gap only a few pixels wide, such as the channel between two rings, stays open. If the photo shows no gap at all, move closer, in softer light, and convert again.',
          'The letters come back as shapes, not as a font you can retype. A skipped spot in the ink stays skipped. Automatic tracing does not rebuild a letter the stamp failed to print.',
        ],
      },
      {
        heading: 'A real stamp, before and after',
        paragraphs: [
          'Below is a photographed NSoul Ventures stamp and the SVG from Vectraa’s logo preset. The two rings stay separate, with the paper gap between them, and the dust on the sheet is gone. Some letters are blockier than the ink. That is the point of the vector health score: it tells you whether this SVG is clean enough to download, or whether the photo needs another try. This mark belongs to NSoul. Convert only stamps you are entitled to use.',
        ],
      },
    ],
    example: {
      beforeSrc: '/examples/nsoul-stamp.png',
      afterSrc: '/examples/nsoul-stamp.svg',
      beforeAlt: 'Photograph of a blue NSoul Ventures rubber stamp on plain paper, with ink specks around the rings.',
      afterAlt: 'SVG trace of the NSoul Ventures stamp with two separate rings, the wordmark, a star and a wave, and the paper specks removed.',
      caption: 'First image: the phone-style photo, including paper dust. Second image: the SVG. Rings and the gap survive. Specks outside the ink do not. Letters are paths, and a few are rougher than the stamp.',
      width: 655,
      height: 663,
    },
    limits: [
      'Use only stamps and seals you are entitled to use. A company seal, a notary seal, or a government mark is not yours to redraw just because you photographed it.',
      'Embossing with no ink, a stamp photographed through plastic, and two stamps on top of each other usually will not become a usable mark.',
      'The SVG is artwork for documents and print. It is not a certified seal, and it does not replace the physical stamp.',
    ],
    faqs: [
      { question: 'Can I convert a photo of a rubber stamp?', answer: 'Yes, when the ink is dark, the paper is plain, and the photo is sharp and square-on. Crop to the stamp first.' },
      { question: 'Will the two rings stay separate?', answer: 'When the photo shows paper between the rings, even a gap only a few pixels wide, the trace keeps two strokes. If the ink actually touches all the way around, the trace follows that. Re-shoot closer rather than expecting the converter to invent a gap the photo does not have.' },
      { question: 'Does Vectraa upload the photo of the stamp?', answer: 'No. Your image is never uploaded. The trace runs in your browser.' },
      { question: 'Can I trace someone else’s company seal?', answer: 'Only if you are entitled to use that mark. Vectraa does not give you any right to a stamp you do not own.' },
    ],
  },
  {
    path: '/photo-of-logo-to-svg',
    title: 'Convert a Photo or WhatsApp Logo to SVG | Vectraa',
    description: 'Convert a photo or WhatsApp image of a logo to SVG in your browser. Crop, light the shot, and read the vector health score before you download.',
    eyebrow: 'PHOTO OR WHATSAPP LOGO TO SVG',
    heading: 'Convert a photo or WhatsApp image of a logo to SVG.',
    lead: 'A WhatsApp forward is a photo of a logo, not the logo file. Vectraa traces that photo in your browser. Your image is never uploaded.',
    intro: 'Clean PNGs trace well. Phone photos do not, until you crop them and light them. This page is for the messy version: a picture of a sign, a business card, or a logo someone sent on WhatsApp.',
    benefits: [
      { title: 'Built for a bad photo', body: 'JPEG blocks, a shadow, and a logo that is small in the frame are the usual WhatsApp file. Cropping and light fix more than any slider.' },
      { title: 'Specks are the failure mode', body: 'Compression turns one edge into a fringe of greys. Those greys become extra paths unless the photo is tighter and cleaner.' },
      { title: 'Know before you download', body: 'The vector health score tells you if the SVG is clean before you download. A low score means do not replace the brand file.' },
    ],
    lastmod: '2026-12-29',
    related: [
      { path: '/convert-logo-to-svg', label: 'Convert logo to SVG' },
      { path: '/whatsapp-logo-to-svg', label: 'WhatsApp logo to SVG' },
      { path: '/jpg-to-svg', label: 'JPG to vector converter' },
      { path: '/stamp-to-svg', label: 'Stamp and seal to SVG' },
    ],
    guide: { path: '/guides/convert-logo-to-svg', label: 'How to convert a logo to SVG without losing quality' },
    sections: [
      {
        heading: 'Why phone photos trace badly',
        paragraphs: [
          'A clean PNG is a flat drawing. A WhatsApp photo is a picture of a drawing. The app compresses it again, so edges that were one colour become a fringe of greys. A tracer follows those greys and builds a path around every fringe.',
          'Perspective is the other failure. If the card or the sign is tilted, the logo is skewed, and the SVG will be skewed too. Tracing does not straighten the photo.',
          'A photo of a screen is worse. You get the logo plus the pixel grid of the monitor. Ask for the file instead of photographing the display.',
        ],
      },
      {
        heading: 'Crop and light before you convert',
        paragraphs: [
          'Crop until the logo nearly touches the frame. The table, a finger, and the rest of the letterhead become shapes if you leave them in.',
          'Photograph in open shade or beside a window, with the flash off. A hotspot on glossy paper becomes a hole in the mark. Hold the phone parallel to the card. If you can see the edge of the card, you are too low.',
        ],
        tips: [
          'Ask the sender for the original if they still have it. A WhatsApp forward is the worst copy.',
          'Leave a little plain background so the converter can see what is not the logo, then crop the rest away.',
          'If the only copy is a photo of a monitor, export the file. Do not trace the moiré.',
        ],
      },
      {
        heading: 'Specks, Logo Rescue, and the vector health score',
        paragraphs: [
          'After the trace, Vectraa shows a vector health score beside the path count and the file size. That score is how you know the SVG is clean before you download. Specks from JPEG noise, a shadow, or the table lower the score and raise the path count.',
          'Logo Rescue can simplify a noisy JPG, drop a near-white background, and reduce the colour count before tracing. It runs on your device. It cannot invent a sharp edge the photo never had.',
          'Zoom to 4× and look at the gaps inside letters, such as the counter of an O or an A. If a gap has closed, do not replace the brand file with this SVG.',
        ],
      },
    ],
    limits: [
      'Tiny text in a forwarded photo will not become editable type. It becomes shapes, and often bad ones.',
      'Gradients, 3D mockups, and photos of products are the wrong job. Use this page for a flat logo on paper, a wall, or a simple sign.',
      'A traced SVG is a reconstruction. Check it against the original before it goes on a website, a sign, or packaging.',
      'Trace only logos you are entitled to use. A clearer file from the owner will also trace better than a photo from a search result.',
    ],
    faqs: [
      { question: 'Why does my WhatsApp logo look messy as an SVG?', answer: 'WhatsApp compressed it, and the photo was probably tilted or too wide. Crop tight, turn the flash off, and re-photograph the original if you can.' },
      { question: 'What does the vector health score mean?', answer: 'It is a 0–100 reading of how clean the paths are. Use it to decide whether to download or to try a better photo. It is not a promise that the logo matches a brand manual.' },
      { question: 'Does Vectraa upload the photo?', answer: 'No. Your image is never uploaded. Conversion runs in your browser.' },
      { question: 'Should I trace a logo from a search result?', answer: 'Only if you have the right to use it. A file from the owner is also a better source than a photograph of a screenshot.' },
    ],
  },
  {
    path: '/jpg-to-vector',
    title: 'JPG to Vector Converter — Free, No Upload | Vectraa',
    description: 'Free JPG to vector converter in your browser. Vectraa traces a JPEG to SVG with no upload, and explains when a printer still wants EPS or PDF instead.',
    eyebrow: 'FREE JPG TO VECTOR',
    heading: 'From JPG to vector, free.',
    lead: 'Convert a JPG to a vector in your browser, for free. Vectraa downloads SVG paths. SVG, EPS and PDF are different files, and only the SVG is what this converter makes.',
    links: 'If you already want SVG, use the [JPG to SVG converter](/jpg-to-svg). For a print handoff, read [PNG vs SVG for printing](/guides/png-vs-svg-for-printing).',
    intro: 'A JPG is a grid of pixels. A vector is shapes that can be enlarged. People use “vector” for SVG, EPS and PDF, but those are not interchangeable, and a PDF is not always a vector at all.',
    benefits: [
      { title: 'SVG is the download', body: 'Vectraa writes SVG paths. It does not wrap the JPG inside an SVG file.' },
      { title: 'EPS is a print request', body: 'Some sign software still asks for EPS. Vectraa does not export it. A shop that accepts SVG can use this file.' },
      { title: 'PDF is a document', body: 'A PDF can hold vector paths or the original JPG. Asking for a PDF does not mean the artwork is a vector.' },
    ],
    lastmod: '2026-12-29',
    related: [
      { path: '/jpg-to-svg', label: 'JPG to SVG' },
      { path: '/image-to-vector', label: 'Convert image to vector art' },
      { path: '/png-to-svg', label: 'PNG to SVG' },
      { path: '/whatsapp-logo-to-svg', label: 'WhatsApp logo to SVG' },
    ],
    guide: { path: '/guides/png-vs-svg-for-printing', label: 'PNG vs SVG for printing' },
    sections: [
      {
        heading: 'Three files people call a vector',
        paragraphs: [
          'SVG is a drawing a browser, a sign shop and many cutters can open. It is the file Vectraa downloads. EPS is an older print file. Some sign programs still request it. Vectraa does not make EPS. If the shop accepts SVG, send this download. If they only accept EPS, they can open the SVG in their design software and save EPS there.',
          'PDF is a page. It can contain vector paths, or it can contain the same JPG you started with. A portal that asks for a PDF invoice wants a document, not a traced logo. The converter downloads SVG; the separate SVG to PDF tool can then put that SVG on a one-page PDF.',
        ],
      },
      {
        heading: 'What the JPG becomes',
        paragraphs: [
          'The JPEG stays in your browser. Vectraa traces the pixels with the logo preset and gives you SVG paths. JPEG edges can add extra shapes, so read the vector health score before you replace a logo file. The score is a 0–100 reading of how clean these paths are. It is not a promise about another file format.',
          'The JPG to SVG page is the same converter, aimed at people who already know they want SVG. This page is for the format question: which vector file you were actually asked for.',
        ],
      },
      {
        heading: 'A JPEG of a sample mark, before and after',
        paragraphs: [
          'Below is a JPEG of a sample Vectraa mark and the SVG from the logo preset. The ring becomes a circle. The wordmark keeps the block lettering that was in the JPEG. Tracing did not invent a new font.',
        ],
      },
    ],
    example: {
      beforeSrc: '/examples/jpg-logo.jpg',
      afterSrc: '/examples/jpg-logo.svg',
      beforeAlt: 'JPEG of a sample Vectraa mark: a green ring and dot beside the block word VECTRAA.',
      afterAlt: 'SVG trace of the sample Vectraa mark, with the ring as a circle and the same block wordmark.',
      caption: 'First image: the JPEG. Second image: the SVG Vectraa downloaded from that JPEG. The ring is a circle. The letters stay the block shapes that were in the file.',
      width: 1080,
      height: 660,
    },
    limits: [
      'The converter downloads SVG. It does not export EPS, AI or CorelDRAW. For a PDF, PNG or DXF made from the SVG, use the SVG to PDF, SVG to PNG or SVG to DXF tools.',
      'A photograph of a place, a product or a face usually should stay a JPG. Tracing it makes thousands of shapes.',
      'Convert only artwork you are entitled to use.',
    ],
    faqs: [
      { question: 'Is a JPG to vector conversion free?', answer: 'Yes. Vectraa runs in your browser. There is no account, no watermark and no upload.' },
      { question: 'Does Vectraa export EPS or PDF?', answer: 'No. The download is SVG. Use EPS or PDF only when a printer or a portal asked for that file, and make it in software that exports it.' },
      { question: 'Is a PDF a vector?', answer: 'Not always. A PDF can contain vector paths or a JPG. The word PDF does not tell you which.' },
      { question: 'Does Vectraa upload the JPG?', answer: 'No. Your image is never uploaded. The trace runs on your device.' },
    ],
  },
  {
    path: '/whatsapp-logo-to-svg',
    title: 'WhatsApp Logo to SVG for Printers and Signboards | Vectraa',
    description: 'Convert a WhatsApp or phone-photo logo to SVG for a printer, signboard or portal. Vectraa traces the compression artefacts in your browser, for free.',
    eyebrow: 'WHATSAPP LOGO TO SVG',
    heading: 'WhatsApp logo to SVG.',
    lead: 'A logo that arrived on WhatsApp, or a photo from a phone, is a compressed picture. Vectraa traces it to SVG in your browser for a printer, a signboard maker or a portal upload. Your image is never uploaded.',
    links: 'How to shoot and crop the photo is on [photo or WhatsApp logo to SVG](/photo-of-logo-to-svg). For the logo workflow, read [how to convert a logo to SVG](/guides/convert-logo-to-svg).',
    intro: 'WhatsApp compresses the picture again. Edges that were one colour become blocks and a grey fringe. Those compression artefacts are what the tracer follows if you convert the forward as it arrived.',
    benefits: [
      { title: 'Made for a forwarded file', body: 'The usual source is a small JPEG from a chat, not the original logo.' },
      { title: 'Artefacts become paths', body: 'Blocks and grey fringes turn into extra specks and broken letters unless the photo is cleaner.' },
      { title: 'Ask before you print', body: 'Many sign shops accept SVG. If they want EPS or CorelDRAW, Vectraa does not export it.' },
    ],
    lastmod: '2026-12-29',
    related: [
      { path: '/photo-of-logo-to-svg', label: 'Photo or WhatsApp logo to SVG' },
      { path: '/jpg-to-svg', label: 'JPG to SVG' },
      { path: '/logo-vectorizer', label: 'Logo vectorizer' },
      { path: '/company-stamp-vector-for-invoices', label: 'Stamp vector for invoices' },
    ],
    guide: { path: '/guides/convert-logo-to-svg', label: 'How to convert a logo to SVG' },
    sections: [
      {
        heading: 'What compression artefacts do to a logo',
        paragraphs: [
          'A clean logo file has flat colours and sharp edges. A WhatsApp photo is a picture of that logo, saved small and compressed. The app adds blocks and a grey fringe around the ink. A tracer follows that fringe, so the SVG can pick up specks and gaps that were never in the logo.',
          'The example below is a sample Vectraa mark saved as a small, heavily compressed JPEG, then traced with the logo preset. It is not a screenshot from WhatsApp. It is the same kind of damage a forwarded photo gets. The specks around the ring and the gaps in the letters are the artefacts.',
        ],
      },
      {
        heading: 'Printers, signboards and portals',
        paragraphs: [
          'A signboard maker wants a file that stays sharp when it is enlarged. SVG paths do that when the trace is clean. A printer or a portal that asks for a logo often wants a PNG or a JPG at a set pixel size. An SVG does not fill in that template. If they accept SVG, this download is the file. If they ask for EPS or CorelDRAW, ask them whether they can import SVG. Vectraa does not make those other formats.',
        ],
        tips: [
          'Crop until the logo nearly fills the frame before you convert.',
          'Ask the sender for the original file if they still have it. A forward is the worst copy.',
          'Read the vector health score. A low score means do not send this SVG to the shop.',
        ],
      },
      {
        heading: 'Clean the photo before you trace',
        paragraphs: [
          'Hold the phone square to the card, leave the flash off, and crop tight. Those steps are on the photo-of-logo page. Logo Rescue can simplify a noisy JPG on your device and drop a near-white background. It cannot restore an edge the photo never had.',
          'Zoom to 4× and look at the gaps inside letters. If a gap has closed, or grey specks sit around the mark, do not put this SVG on a sign or a website.',
        ],
      },
    ],
    example: {
      beforeSrc: '/examples/whatsapp-logo.jpg',
      afterSrc: '/examples/whatsapp-logo.svg',
      beforeAlt: 'Heavily compressed JPEG of a sample Vectraa mark, with blocky edges around the ring and the word VECTRAA.',
      afterAlt: 'SVG trace of the compressed Vectraa mark, with grey specks around the ring and gaps in the block letters.',
      caption: 'First image: a sample mark saved as a small, heavily compressed JPEG. Second image: the SVG. Specks around the ring and broken letter shapes are compression artefacts the tracer followed.',
      width: 640,
      height: 392,
    },
    limits: [
      'Trace only logos you are entitled to use. A file from the owner will also trace better than a chat forward.',
      'Tiny text in a forwarded photo becomes shapes, and often bad ones. It does not become a font you can retype.',
      'Do not trace a photo of a monitor. You will trace the screen grid as well as the logo.',
    ],
    faqs: [
      { question: 'Can I convert a logo someone sent on WhatsApp?', answer: 'Yes, if you are entitled to use it. Crop it first, then trace it here. The photo-of-logo page covers how to shoot and light the picture.' },
      { question: 'What is a compression artefact?', answer: 'A block or a grey fringe that WhatsApp, or any heavy JPEG, added around the logo. The tracer can turn that fringe into extra paths.' },
      { question: 'Will a signboard maker accept the SVG?', answer: 'Many will. Ask them. If they require EPS or CorelDRAW, Vectraa does not export that file.' },
      { question: 'Does Vectraa upload the photo?', answer: 'No. Your image is never uploaded. Conversion runs in your browser.' },
    ],
  },
  {
    path: '/company-stamp-vector-for-invoices',
    title: 'Company Stamp Vector for GST Invoices and GeM | Vectraa',
    description: "Company stamp vector for GST invoices, signboards and GeM sellers. The SVG is a visual mark. Sellers must still follow each portal's own invoice rules.",
    eyebrow: 'STAMP VECTOR FOR INVOICES',
    heading: 'Company stamp vector for invoices.',
    lead: 'Photograph a company stamp and turn the ink into SVG paths for a signboard or for a mark you place beside a GST invoice. The SVG is a visual mark. It does not complete the invoice, and a GeM seller still has to follow that portal’s rules. Convert only a stamp you are entitled to use.',
    links: 'How to photograph the stamp is on [company stamp and seal to SVG](/stamp-to-svg). For a signboard file, read [PNG vs SVG for printing](/guides/png-vs-svg-for-printing).',
    intro: 'Indian small businesses often need a stamp on paper and a file a signboard maker can scale. Vectraa traces the photo of the ink. It does not write a GST invoice, and it does not file anything on GeM.',
    benefits: [
      { title: 'A visual mark only', body: 'The SVG is the shape of the ink. It is not an invoice, a tax return or a digital signature.' },
      { title: 'Portals keep their own rules', body: 'GeM and every other portal publish the invoice file they accept. An SVG of a stamp does not replace those instructions.' },
      { title: 'Your stamp, not someone else’s', body: 'Convert only a stamp you are entitled to use. The NSoul example below is NSoul’s mark.' },
    ],
    lastmod: '2026-12-29',
    related: [
      { path: '/stamp-to-svg', label: 'Stamp and seal to SVG' },
      { path: '/whatsapp-logo-to-svg', label: 'WhatsApp logo to SVG' },
      { path: '/signature-to-svg', label: 'Signature to SVG' },
      { path: '/jpg-to-vector', label: 'From JPG to vector, free' },
    ],
    guide: { path: '/guides/png-vs-svg-for-printing', label: 'PNG vs SVG for printing' },
    sections: [
      {
        heading: 'A stamp is not a GST invoice',
        paragraphs: [
          'A GST invoice is the document. The stamp is ink on that document, or a file of the same ink. Vectraa turns a photo of the ink into SVG paths. It does not fill in an invoice number, a tax table or any other field a return or a portal requires. Those rules change, and they are not something a tracer can complete. Read the current instructions for the invoice you are making.',
          'If you place the SVG next to a signature on a document you already prepared, it is still only a picture of the stamp. It is not a certified seal.',
        ],
      },
      {
        heading: 'Signboard makers and GeM sellers',
        paragraphs: [
          'A signboard maker can enlarge an SVG. If they ask for CDR, AI or EPS, send the SVG and ask which format they import. Vectraa does not export those files.',
          'GeM, the Government e-Marketplace, publishes its own invoice and listing rules. A GeM seller still follows those rules. An SVG of a company stamp is not a GeM invoice and it is not a substitute for a signature or a file the portal asked for.',
        ],
      },
      {
        heading: 'A real stamp, before and after',
        paragraphs: [
          'Below is the same photographed NSoul Ventures stamp used on the stamp page, and the SVG from Vectraa’s logo preset. The two rings stay separate and the dust on the sheet is gone. Some letters are blockier than the ink. This mark belongs to NSoul. Convert only stamps you are entitled to use.',
        ],
      },
    ],
    example: {
      beforeSrc: '/examples/nsoul-stamp.png',
      afterSrc: '/examples/nsoul-stamp.svg',
      beforeAlt: 'Photograph of a blue NSoul Ventures rubber stamp on plain paper, with ink specks around the rings.',
      afterAlt: 'SVG trace of the NSoul Ventures stamp with two separate rings, the wordmark, a star and a wave, and the paper specks removed.',
      caption: 'First image: the phone-style photo, including paper dust. Second image: the SVG. Rings and the gap survive. Specks outside the ink do not. This SVG is a visual mark for a document or a sign. It is not a GST invoice.',
      width: 655,
      height: 663,
    },
    limits: [
      'Use only stamps and seals you are entitled to use. A company seal, a notary seal or a government mark is not yours to redraw just because you photographed it.',
      'The SVG is a visual mark. Sellers must still follow each portal’s invoice rules, including GeM’s. Vectraa does not know those rules and does not file the invoice.',
      'Embossing with no ink, and two stamps overlapping, usually will not become a usable mark. Letters come back as shapes, not as a font.',
    ],
    faqs: [
      { question: 'Can I put this SVG on a GST invoice?', answer: 'Only as a visual mark, and only if you are entitled to use that stamp. You still complete the invoice the way the rules require. The SVG does not fill in the invoice.' },
      { question: 'Does this make a GeM invoice?', answer: 'No. A GeM seller follows GeM’s own invoice rules. An SVG of a stamp is not that invoice.' },
      { question: 'Can I copy the NSoul stamp in the example?', answer: 'No. It is an example of a stamp NSoul is entitled to use. Convert your own stamp.' },
      { question: 'Does Vectraa upload the photo of the stamp?', answer: 'No. Your image is never uploaded. The trace runs in your browser.' },
    ],
  },
  {
    path: '/vs/vectorizer-ai-alternative',
    title: 'Vectorizer.AI Alternative — Free, In Your Browser | Vectraa',
    description: 'Vectraa is a free Vectorizer.AI alternative that traces JPG, PNG and WebP to SVG in your browser. There is no upload, no API, and fewer export formats.',
    eyebrow: 'VECTORIZER.AI ALTERNATIVE',
    heading: 'A free Vectorizer.AI alternative.',
    lead: 'Vectraa traces JPG, PNG and WebP to SVG in your browser. It is free, it does not upload the image, and it has no conversion API. Vectorizer.AI publishes more export formats and a paid download. This page states what each site says, and what Vectraa does.',
    links: 'Try it on a [JPG](/jpg-to-vector), a [WhatsApp logo](/whatsapp-logo-to-svg) or a [stamp](/stamp-to-svg). The vector health score is explained in [how to reduce SVG nodes](/guides/reduce-svg-nodes).',
    intro: 'Choose on the job you have. Vectraa is the free, on-device SVG. Vectorizer.AI is the service that publishes EPS, PDF, DXF, a cleaned-up PNG and an API, and charges to download a production file.',
    benefits: [
      { title: 'On your device', body: 'Vectraa traces in the browser. Your image is never uploaded. There is no account and no watermark.' },
      { title: 'Messy photos and stamps', body: 'Phone photos of logos and rubber stamps are the files Vectraa is built to trace. A vector health score is shown before you download.' },
      { title: 'No API, SVG only', body: 'Vectraa has no conversion API. The download is SVG. Vectorizer.AI’s site lists more formats and an API.' },
    ],
    lastmod: '2026-12-29',
    related: [
      { path: '/jpg-to-vector', label: 'From JPG to vector, free' },
      { path: '/jpg-to-svg', label: 'JPG to SVG' },
      { path: '/photo-of-logo-to-svg', label: 'Photo or WhatsApp logo to SVG' },
      { path: '/stamp-to-svg', label: 'Stamp and seal to SVG' },
    ],
    guide: { path: '/guides/reduce-svg-nodes', label: 'How to reduce SVG nodes' },
    sections: [
      {
        heading: 'What Vectraa does',
        paragraphs: [
          'The converter runs on your device. You open a JPG, PNG or WebP, including a messy phone photo of a logo or a stamp, and Vectraa traces it to SVG paths. There is no account and no watermark. After the trace, a vector health score tells you whether those paths are clean enough to download. The score is a 0–100 reading of this SVG. It is not a score against another product.',
        ],
      },
      {
        heading: 'What Vectraa does not do',
        paragraphs: [
          'There is no public conversion API. Software cannot send Vectraa an image and receive a vector back. The converter download is SVG, and it does not export EPS. Separate Vectraa tools can turn that SVG into a PNG, a one-page PDF or a DXF for cutting, all in your browser.',
        ],
      },
      {
        heading: 'What Vectorizer.AI publishes',
        paragraphs: [
          'Checked on 13 December 2026. Vectorizer.AI’s homepage says they accept PNG, JPG, GIF, BMP and WebP, and that they produce SVG, EPS, DXF and PDF, plus a cleaned-up PNG. Their FAQ says uploading and previewing are free, and that downloading the result needs a subscription, except for their example images. The same FAQ says they retain uploaded images and results for 24 hours, and that this retention policy can change.',
          'Their pricing page lists an unlimited web app plan at $9.99 per month, and separate API plans. Their developer pages describe a REST API. Confirm the current price, formats and retention on vectorizer.ai before you pay or upload. Those pages can change after this date.',
        ],
      },
      {
        heading: 'How to choose, without a quality ranking',
        paragraphs: [
          'Use Vectraa when you want a free SVG and the image should stay on your device. Use Vectorizer.AI when you need EPS, DXF, PDF or an API, and you accept their upload and their price. This page does not rank quality. The picture below is Vectraa’s own trace of a JPEG. It is not a result from Vectorizer.AI.',
        ],
      },
    ],
    example: {
      beforeSrc: '/examples/jpg-logo.jpg',
      afterSrc: '/examples/jpg-logo.svg',
      beforeAlt: 'JPEG of a sample Vectraa mark: a green ring and dot beside the block word VECTRAA.',
      afterAlt: 'SVG from Vectraa’s logo preset of the sample mark. This is not a Vectorizer.AI result.',
      caption: 'First image: a JPEG of a sample Vectraa mark. Second image: the SVG Vectraa made from it. This pair is not a result from Vectorizer.AI, and it is not a quality comparison.',
      width: 1080,
      height: 660,
    },
    limits: [
      'The $9.99 price, the format list and the 24-hour retention note are from Vectorizer.AI’s own site on 13 December 2026. They can change. Check vectorizer.ai/pricing and their FAQ.',
      'Vectraa does not claim a cleaner, sharper or more accurate trace than Vectorizer.AI. Judge the SVG on your own file with the vector health score.',
      'The sample mark in the picture belongs to Vectraa. Convert only artwork you are entitled to use.',
    ],
    faqs: [
      { question: 'Is Vectraa free?', answer: 'Yes. You can trace and download the SVG with no account and no watermark. The conversion runs in your browser.' },
      { question: 'Does Vectraa have an API?', answer: 'No. There is no conversion API. Vectorizer.AI’s developer pages describe a REST API, with plans listed separately from the web app.' },
      { question: 'Which formats can I download?', answer: 'The image converter downloads SVG. After that, Vectraa can also paint a PNG or a one-page PDF from the SVG in your browser. Vectorizer.AI’s homepage lists SVG, EPS, DXF and PDF, plus a cleaned-up PNG.' },
      { question: 'Does my image get uploaded?', answer: 'On Vectraa, no. Your image is never uploaded. Vectorizer.AI’s FAQ says they retain uploaded images and results for 24 hours, and that the policy can change.' },
      { question: 'Does Vectraa claim a better trace than Vectorizer.AI?', answer: 'No. This page does not rank quality. Use the vector health score on your own file.' },
    ],
  },
  {
    path: '/vs/convertio-svg-alternative',
    title: 'Convertio PNG to SVG Alternative — Free, No Upload | Vectraa',
    description: 'Vectraa is a free Convertio alternative for PNG and JPG to SVG. Tracing stays in your browser, colour is kept, and the image is never uploaded.',
    eyebrow: 'CONVERTIO ALTERNATIVE',
    heading: 'A free Convertio alternative for SVG.',
    lead: 'Convertio can convert many file types, including a batch. Vectraa traces JPG, PNG and WebP to colour SVG in your browser. The image is never uploaded.',
    links: 'Try a [PNG](/png-to-svg), a [JPG](/jpg-to-svg) or the [Vectorizer.AI alternative](/vs/vectorizer-ai-alternative).',
    intro: 'Choose on the job. Convertio is a general file converter that uploads the image. Vectraa is a private SVG tracer for logos, line art, signatures, illustrations and photos.',
    benefits: [
      { title: 'No upload', body: 'Vectraa traces on your device. Convertio’s PNG to SVG page says files are uploaded and later deleted.' },
      { title: 'Colour SVG', body: 'A 1 January 2027 check of Convertio’s free PNG to SVG download returned a one-colour trace. Vectraa keeps the source colours.' },
      { title: 'Still free', body: 'Vectraa downloads the SVG with no account and no watermark.' },
    ],
    lastmod: '2027-01-01',
    related: [
      { path: '/png-to-svg', label: 'PNG to SVG' },
      { path: '/jpg-to-svg', label: 'JPG to SVG' },
      { path: '/vs/vectorizer-ai-alternative', label: 'Vectorizer.AI alternative' },
      { path: '/vs/svgconverter-alternative', label: 'SVGConverter alternative' },
    ],
    guide: { path: '/guides/png-to-svg', label: 'PNG to SVG: how to convert a PNG to a clean vector' },
    sections: [
      {
        heading: 'What the 1 January 2027 check found',
        paragraphs: [
          'Five test images were converted on Convertio’s free PNG to SVG page: a colour logo, line art, a colour illustration, a photo and a scanned signature. Line art and the signature came back as usable one-colour traces. The logo lost its colours. The illustration became a black silhouette. The photo became a nearly blank page.',
          'The same files on Vectraa kept colour on the logo and illustration, and kept the photo as a posterized scene. That is a check of those five files on that date, not a permanent ranking.',
        ],
      },
      {
        heading: 'What Convertio publishes',
        paragraphs: [
          'Checked on 1 January 2027. Convertio’s PNG to SVG page says you can drop files up to 1 GB, convert in the browser through their service, and that uploaded files are removed after processing. Converted results are auto-deleted within 24 hours. Standard conversions are listed as free. Larger batches and priority processing are listed as premium.',
        ],
      },
    ],
    example: {
      beforeSrc: '/examples/jpg-logo.jpg',
      afterSrc: '/examples/jpg-logo.svg',
      beforeAlt: 'JPEG of a sample Vectraa mark: a green ring and dot beside the block word VECTRAA.',
      afterAlt: 'SVG from Vectraa’s logo preset of the sample mark. This is not a Convertio result.',
      caption: 'First image: a JPEG of a sample Vectraa mark. Second image: the SVG Vectraa made from it. This pair is not a Convertio result.',
      width: 1080,
      height: 660,
    },
    faqs: [
      { question: 'Does Vectraa upload the image?', answer: 'No. JPG, PNG and WebP tracing runs in your browser. Convertio’s page says the file is uploaded for conversion.' },
      { question: 'Can Vectraa convert a batch?', answer: 'Yes. You can drop more than one image and download the SVGs as a ZIP. Convertio also offers batch conversion, including paid priority for larger batches.' },
      { question: 'Is Vectraa free?', answer: 'Yes. You can trace and download the SVG with no account and no watermark.' },
    ],
  },
  {
    path: '/vs/svgconverter-alternative',
    title: 'SVGConverter Alternative — Free Private Image to SVG | Vectraa',
    description: 'Vectraa is a free SVGConverter alternative that traces images to SVG in your browser. There is no upload, and the download stays free.',
    eyebrow: 'SVGCONVERTER ALTERNATIVE',
    heading: 'A free SVGConverter alternative.',
    lead: 'SVGConverter traces images in the browser after an upload to their service. Vectraa traces JPG, PNG and WebP on your device and never uploads the image.',
    links: 'Open the [image to SVG converter](/image-to-svg) or read the [Convertio alternative](/vs/convertio-svg-alternative).',
    intro: 'SVGConverter publishes colour control, smoothness settings and SVG, AI, EPS and PDF export. Vectraa publishes a free on-device SVG, with PNG, PDF and DXF from separate browser tools.',
    benefits: [
      { title: 'Image stays here', body: 'Vectraa does not send the uploaded picture to a server. SVGConverter’s online app says uploaded images are stored temporarily for processing.' },
      { title: 'Free download', body: 'Vectraa downloads the SVG with no account. SVGConverter’s site also offers a paid Pro licence for the fuller app.' },
      { title: 'Presets for the artwork', body: 'Vectraa recommends logo, illustration, line art, signature or high-detail tracing from the image itself.' },
    ],
    lastmod: '2027-01-01',
    related: [
      { path: '/image-to-svg', label: 'Image to SVG' },
      { path: '/png-to-svg', label: 'PNG to SVG' },
      { path: '/vs/convertio-svg-alternative', label: 'Convertio SVG alternative' },
      { path: '/vs/vectorizer-ai-alternative', label: 'Vectorizer.AI alternative' },
    ],
    guide: { path: '/guides/convert-image-to-svg-free', label: 'Convert an image to SVG free' },
    sections: [
      {
        heading: 'What the 1 January 2027 check found',
        paragraphs: [
          'The same five test images were converted on svgconverter.app. The free download kept colour and produced a close illustration. The photo was posterized and smoother than Vectraa’s first high-detail trace. Vectraa’s later photo cleanup brought that photo closer, while keeping the file on the device.',
          'SVGConverter still offers more export formats and a custom colour count up to hundreds of colours. Vectraa’s advantage on this check is privacy and a free SVG download, not a claim that every trace is cleaner.',
        ],
      },
      {
        heading: 'What SVGConverter publishes',
        paragraphs: [
          'Checked on 1 January 2027. The homepage says the online converter accepts PNG, JPG, BMP, TIFF, WEBP, AVIF and PDF, and exports SVG, AI, EPS and PDF. It lists colour count, smoothness and a Pro licence. The EULA says the online app stores uploaded images temporarily for processing and deletes them afterwards.',
        ],
      },
    ],
    example: {
      beforeSrc: '/examples/jpg-logo.jpg',
      afterSrc: '/examples/jpg-logo.svg',
      beforeAlt: 'JPEG of a sample Vectraa mark: a green ring and dot beside the block word VECTRAA.',
      afterAlt: 'SVG from Vectraa’s logo preset of the sample mark. This is not an SVGConverter result.',
      caption: 'First image: a JPEG of a sample Vectraa mark. Second image: the SVG Vectraa made from it. This pair is not an SVGConverter result.',
      width: 1080,
      height: 660,
    },
    faqs: [
      { question: 'Does Vectraa upload the image?', answer: 'No. Tracing runs in your browser. SVGConverter’s online app says uploaded images are stored temporarily for processing.' },
      { question: 'Which formats can I download?', answer: 'The Vectraa converter downloads SVG. Separate tools can make PNG, PDF or DXF from that SVG. SVGConverter’s homepage lists SVG, AI, EPS and PDF.' },
      { question: 'Is Vectraa free?', answer: 'Yes. You can trace and download the SVG with no account and no watermark.' },
    ],
  },
];

export function currentLandingPage(pathname = window.location.pathname): LandingPage | null {
  const normalized = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;
  return LANDING_PAGES.find((page) => page.path === normalized) ?? null;
}
