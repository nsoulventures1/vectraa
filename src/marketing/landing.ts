import type { Faq } from './faq';
import { GUIDE_PAGES } from './guides';
import { INFO_PAGES } from './info';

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
    lastmod: '2026-11-29',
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
    title: 'JPG to Vector Converter — Free JPG to SVG Online | Vectraa',
    description: 'Free JPG to vector converter. Vectraa traces JPEG images, including phone photos, into editable SVG paths with no upload, no account and no watermark.',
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
    lastmod: '2026-12-01',
    related: [
      { path: '/image-to-vector', label: 'Convert image to vector art' },
      { path: '/photo-of-logo-to-svg', label: 'Photo or WhatsApp logo to SVG' },
      { path: '/image-to-svg', label: 'Image to SVG' },
      { path: '/png-to-svg', label: 'PNG to SVG' },
    ],
    guide: { path: '/guides/convert-logo-to-svg', label: 'How to convert a logo to SVG' },
  },
  {
    path: '/webp-to-svg',
    title: 'WebP to SVG Converter — Free, No Upload | Vectraa',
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
    lastmod: '2026-11-29',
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
    title: 'Free Logo Vectorizer — Convert Logo to SVG | Vectraa',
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
    lastmod: '2026-11-22',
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
    title: 'Image to SVG Converter — Free Image to Vector, No Upload | Vectraa',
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
    lastmod: '2026-12-01',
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
    lastmod: '2026-11-22',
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
    lastmod: '2026-11-22',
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
    lastmod: '2026-11-22',
    related: [
      { path: '/png-to-svg', label: 'PNG to SVG' },
      { path: '/line-art-vectorizer', label: 'Line art to SVG' },
      { path: '/image-to-svg', label: 'Image to SVG' },
    ],
    guide: { path: '/guides/prepare-svg-for-cricut-laser-cutting', label: 'How to prepare an SVG for cutting' },
  },
  {
    path: '/image-to-vector',
    title: 'Convert Image to Vector Art Online Free | Vectraa',
    description: 'Convert an image to vector art online for free. Vectraa traces JPG, PNG and WebP into SVG paths in your browser. Your image is never uploaded.',
    eyebrow: 'CONVERT IMAGE TO VECTOR ART',
    heading: 'Convert image to vector art.',
    lead: 'Convert an image to vector art online, for free. JPG, PNG and WebP — including a photo of a logo or stamp — become genuine SVG paths in your browser. No account, no watermark, and your image is never uploaded.',
    intro: 'Online does not have to mean uploaded. Vectraa opens in your browser and traces the artwork on your device. You get SVG paths you can zoom, compare and download. The vector health score tells you if that SVG is clean before you download. Soft photographs may stay simpler as a high-resolution image. Logos, stamps, icons and line art are the strongest candidates.',
    benefits: [
      { title: 'Free, with no account', body: 'Convert and download without signing up.' },
      { title: 'Real vectors', body: 'The SVG is paths, not your photo hidden inside an SVG file.' },
      { title: 'Stays on your device', body: 'Your image is never uploaded.' },
    ],
    lastmod: '2026-12-01',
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
    lastmod: '2026-12-01',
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
    lastmod: '2026-11-22',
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
    lastmod: '2026-12-01',
    related: [
      { path: '/signature-to-svg', label: 'Signature to SVG' },
      { path: '/photo-of-logo-to-svg', label: 'Photo or WhatsApp logo to SVG' },
      { path: '/line-art-vectorizer', label: 'Line art to SVG' },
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
    lastmod: '2026-12-01',
    related: [
      { path: '/convert-logo-to-svg', label: 'Convert logo to SVG' },
      { path: '/logo-vectorizer', label: 'Logo vectorizer' },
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
];

export function currentLandingPage(pathname = window.location.pathname): LandingPage | null {
  const normalized = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;
  return LANDING_PAGES.find((page) => page.path === normalized) ?? null;
}
