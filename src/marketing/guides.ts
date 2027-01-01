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

  {
    path: '/guides/png-to-svg',
    title: 'PNG to SVG: How to Convert a PNG to a Clean Vector | Vectraa',
    description: 'Convert a PNG to SVG step by step: choose the right source, handle transparency and soft edges, check the traced paths and avoid common tracing mistakes.',
    eyebrow: 'PNG TO SVG GUIDE',
    heading: 'PNG to SVG: how to convert a PNG to a clean vector',
    lead: 'A step-by-step method for turning a PNG into real SVG paths, with the transparency, edge and background problems that make PNG traces go wrong.',
    updated: 'January 1, 2027',
    readingTime: '7 min read',
    lastmod: '2027-01-01',
    relatedConverters: [
      { path: '/png-to-svg', label: 'Convert PNG to SVG free' },
      { path: '/png-to-svg-no-upload', label: 'PNG to SVG without upload' },
      { path: '/image-to-svg', label: 'Image to SVG converter' },
    ],
    faqs: [
      { question: 'Can any PNG be converted to SVG?', answer: 'Any PNG can be traced, but flat artwork such as logos, icons, line art and lettering converts well. Photographs, soft gradients and heavy textures turn into thousands of shapes and usually look worse as vectors.' },
      { question: 'Will a transparent PNG stay transparent in the SVG?', answer: 'It can. A good trace treats transparent pixels as empty space instead of filling them with white. Open the SVG on a coloured background to confirm that the empty areas are really transparent.' },
      { question: 'Why does my PNG to SVG result have jagged or fuzzy edges?', answer: 'Small PNGs and anti-aliased edges give the tracer in-between pixels to interpret. Start from a larger PNG, avoid screenshots of small images, and check the result zoomed in.' },
      { question: 'Is renaming a PNG to .svg the same as converting it?', answer: 'No. Renaming only changes the file extension. The file still contains pixels. A real conversion creates paths that describe the shapes.' },
    ],
    sections: [
      {
        heading: 'Know what a real PNG to SVG conversion does',
        paragraphs: [
          'A PNG stores a grid of coloured pixels. An SVG stores shapes: paths with curves, fills and strokes. Converting a PNG to SVG means tracing the boundaries between colours and writing them as paths, so the artwork can be scaled, recoloured and edited without becoming blocky.',
          'Some tools skip the tracing and simply place the PNG inside an SVG file. That file has an .svg extension, but it behaves like the original PNG and blurs when enlarged. Open the file in a text editor or an SVG editor: a real vector contains path elements, while a wrapped image contains an image element.',
        ],
      },
      {
        heading: 'Start with the best PNG you have',
        paragraphs: [
          'Tracing quality depends mostly on the source. A large PNG with crisp edges gives the tracer clear boundaries. A small PNG downloaded from a website, or a screenshot of a logo, has soft edges and missing detail that no setting can fully recover.',
        ],
        tips: [
          'Use the largest version of the PNG you can find, ideally at least 500 pixels on the long side.',
          'Prefer a PNG exported from the original design over a screenshot or a photo of a screen.',
          'Crop empty margins so the artwork fills most of the canvas.',
          'If you only have a JPG, convert that instead of saving it as PNG first; saving as PNG does not remove JPG artefacts.',
        ],
      },
      {
        heading: 'Handle transparency and backgrounds',
        paragraphs: [
          'PNG supports transparency, which is useful because the background is already separated from the artwork. If your PNG has a white or coloured background instead, the tracer may include that background as a large shape behind the design. Remove it before tracing, or delete the background shape afterwards in an SVG editor.',
          'Watch for semi-transparent pixels along edges. They are normal anti-aliasing, but on a coloured background they carry that colour, which can create a faint halo around the traced shape. A transparent PNG avoids most of this.',
        ],
      },
      {
        heading: 'Choose settings that match the artwork',
        paragraphs: [
          'Flat-colour logos and icons need few colours and smooth outlines. Line art and signatures need thin strokes to stay connected. Vectraa analyses the PNG locally and recommends a workflow, and you can compare the result with the original before downloading.',
          'More colours and more detail produce more paths. That is fine for an illustration, but a logo with hundreds of tiny shapes is harder to edit and slower to cut. Aim for the simplest result that still looks right at the size you will use.',
        ],
        tips: [
          'Use a logo-style trace for flat brand artwork.',
          'Use a line-art trace for drawings, signatures and outlines.',
          'Remove specks that come from noise rather than from the design.',
        ],
      },
      {
        heading: 'Check the SVG before you use it',
        paragraphs: [
          'Zoom in to 400 percent or more and look at curves, corners, thin gaps and the holes inside letters such as a, e and o. Compare colours with the original PNG. Then check the path and node counts: a simple icon should not need thousands of nodes.',
          'Finally, test the SVG where it will be used. Place it on a dark background to confirm transparency, scale it up to the final print or cut size, and open it in the software your printer, cutter or developer uses.',
        ],
      },
      {
        heading: 'Common PNG to SVG mistakes',
        paragraphs: [
          'Most disappointing results come from the source or from skipping the check, not from the conversion itself.',
        ],
        tips: [
          'Tracing a photograph and expecting a clean illustration.',
          'Keeping a white background rectangle that shows up on coloured pages or vinyl.',
          'Using a tiny PNG and blaming the tracer for jagged edges.',
          'Sending an SVG that only wraps the PNG to a printer or cutter that needs paths.',
        ],
      },
    ],
    tools: [
      { name: 'Graphics tablet', reason: 'Redraw a small or damaged PNG by hand when automatic tracing cannot recover the edges.', href: amazonIndiaSearch('graphics tablet') },
      { name: 'Monitor calibrator', reason: 'Check traced colours against the original PNG on a screen that shows colour accurately.', href: amazonIndiaSearch('monitor calibrator') },
      { name: 'Image editing book', reason: 'Learn how transparency, anti-aliasing and resolution affect the images you trace.', href: amazonIndiaSearch('image editing book') },
      { name: 'Icon and logo SVG library', reason: 'Use a ready-made vector icon when the PNG is too small or too noisy to trace well.', href: CREATIVE_FABRICA_URL },
    ],
  },
  {
    path: '/guides/convert-image-to-svg-free',
    title: 'How to Convert an Image to SVG Free, Without Uploading It | Vectraa',
    description: 'Convert an image to SVG free and see what free converters really cost: uploads, watermarks, sign-ups and limits. Includes checks for a clean vector.',
    eyebrow: 'FREE CONVERSION GUIDE',
    heading: 'How to convert an image to SVG free',
    lead: 'What to look for in a free image to SVG converter, how to get a clean result from a JPG, PNG or WebP, and how to check that the file you download is a real vector.',
    updated: 'January 1, 2027',
    readingTime: '6 min read',
    lastmod: '2027-01-01',
    relatedConverters: [
      { path: '/image-to-svg', label: 'Image to SVG converter' },
      { path: '/image-to-vector', label: 'Image to vector converter' },
      { path: '/png-to-svg-no-upload', label: 'Convert without upload' },
    ],
    faqs: [
      { question: 'Can I convert an image to SVG for free?', answer: 'Yes. Vectraa converts JPG, PNG and WebP images to SVG for free, with no account and no watermark. The conversion runs in your browser.' },
      { question: 'Why do some free converters ask me to upload my image?', answer: 'Many online converters process files on their servers, so the image has to be uploaded. A browser-based converter does the tracing on your own device instead.' },
      { question: 'Which images convert best to SVG?', answer: 'Logos, icons, signatures, stamps, line art and other flat artwork with clear edges. Photographs and complex gradients produce very large, messy vectors.' },
      { question: 'How do I know the SVG is a real vector?', answer: 'Zoom in: real paths stay sharp at any size. You can also open the file in a text editor and look for path elements instead of an embedded image.' },
    ],
    sections: [
      {
        heading: 'What free usually means with online converters',
        paragraphs: [
          'Free image to SVG converters differ a lot. Some are free with no limits. Others are free only for low-resolution downloads, add a watermark, ask you to create an account, limit how many files you can convert per day, or keep the SVG download behind a paid plan.',
          'Before you spend time on a conversion, check four things: whether the download is full quality, whether it has a watermark, whether you need an account, and whether your image is uploaded to a server. For a client logo, a signature or a company stamp, the last point matters most.',
        ],
        tips: [
          'Check the download before relying on it for print or cutting.',
          'Read the privacy page to see whether uploaded images are stored.',
          'Avoid tools that ask for payment details for a free conversion.',
        ],
      },
      {
        heading: 'Pick the right image to convert',
        paragraphs: [
          'SVG works best for artwork made of solid shapes. A logo with a few flat colours, a black signature on white paper, or a simple icon will trace into clean paths. A photo of a person or a landscape has millions of colour changes, so tracing it creates a huge file that looks like a posterised photo.',
          'JPG, PNG and WebP can all be traced. PNG is often the cleanest because it does not add compression artefacts. JPG files saved at low quality have blocky edges and stray colours around shapes, which the tracer may pick up as extra paths.',
        ],
      },
      {
        heading: 'Convert the image step by step',
        paragraphs: [
          'Open the converter, choose your image and let it analyse the file. Vectraa looks at detail, colours, transparency and edges, then recommends a tracing workflow. Review the preview next to the original, adjust the workflow if the result is too noisy or too simple, and download the SVG.',
          'Because the tracing runs in your browser, the image itself is not sent anywhere. To check, open the developer tools in your browser, look at the Network tab, and convert an image: no request should carry the file.',
        ],
        tips: [
          'Crop the image so the artwork is the main subject.',
          'Increase contrast if faint lines disappear in the preview.',
          'Try the logo workflow for flat brand marks and the line-art workflow for drawings.',
        ],
      },
      {
        heading: 'Clean up the result',
        paragraphs: [
          'Look for specks from paper texture, dust or compression noise. These small shapes are easy to miss on screen but show up when the SVG is cut, engraved or printed large. Check that thin lines are continuous and that gaps between shapes are still open.',
          'If the file has far more nodes than the design needs, simplify it. Fewer nodes make the SVG smaller and easier to edit. Stop simplifying when corners round off or small details disappear.',
        ],
      },
      {
        heading: 'Use the SVG for its final purpose',
        paragraphs: [
          'For websites, an SVG is usually small and stays sharp on high-resolution screens. For printing and signage, confirm that the file contains paths and that colours match your reference. For cutting machines, check closed shapes and remove tiny details the blade cannot follow.',
          'Keep the original image as a reference. If a vendor asks for another vector format such as PDF, EPS or DXF, convert from the cleaned SVG rather than tracing the image again.',
        ],
      },
    ],
    tools: [
      { name: 'Document scanner', reason: 'Scan drawings, signatures and stamps flat and evenly lit before you convert them.', href: amazonIndiaSearch('document scanner') },
      { name: 'Drawing tablet', reason: 'Redraw artwork by hand when a free trace cannot recover fine detail.', href: amazonIndiaSearch('drawing tablet') },
      { name: 'Vector graphics book', reason: 'Understand paths, nodes and fills so you can judge whether a free SVG is usable.', href: amazonIndiaSearch('vector graphics book') },
      { name: 'Simple SVG design bundle', reason: 'Start from a clean vector design when the image you have is too poor to trace.', href: CREATIVE_FABRICA_URL },
    ],
  },
  {
    path: '/guides/logo-to-vector',
    title: 'Logo to Vector: How to Turn a Logo Image into a Vector File | Vectraa',
    description: 'Turn a logo to vector without losing quality: which source to use, how to trace a JPG or PNG logo, which vector format printers ask for and how to check it.',
    eyebrow: 'LOGO TO VECTOR GUIDE',
    heading: 'Logo to vector: how to turn a logo image into a vector file',
    lead: 'A practical guide for businesses that only have a logo as a JPG, PNG or phone photo and need a vector file for printing, signage, embroidery or a website.',
    updated: 'January 1, 2027',
    readingTime: '7 min read',
    lastmod: '2027-01-01',
    relatedConverters: [
      { path: '/logo-vectorizer', label: 'Logo vectorizer' },
      { path: '/convert-logo-to-svg', label: 'Convert a logo to SVG' },
      { path: '/photo-of-logo-to-svg', label: 'Photo of a logo to SVG' },
    ],
    faqs: [
      { question: 'What is a vector logo?', answer: 'A vector logo is built from paths and shapes instead of pixels, so it can be scaled to any size without blurring. SVG, PDF, EPS and AI are common vector formats.' },
      { question: 'Can I turn a JPG logo into a vector?', answer: 'Yes, if the logo is reasonably large and has clear edges. Low-quality JPGs add fuzzy edges and stray colours, so use the best copy you can find.' },
      { question: 'Which vector format should I send to a printer?', answer: 'Ask the printer. Many accept SVG or PDF; some sign and embroidery shops prefer EPS, AI or DXF. You can convert a clean SVG to those formats.' },
      { question: 'Is automatic tracing good enough for a brand logo?', answer: 'Often yes for flat logos with clear shapes. Very small text, gradients, shadows and damaged artwork may need manual cleanup or a redraw.' },
    ],
    sections: [
      {
        heading: 'Why printers and sign makers ask for a vector logo',
        paragraphs: [
          'A logo saved from a website or a social profile is usually a small raster image. It looks fine on screen but becomes blurry or pixelated on a banner, a shop sign, a vehicle wrap or an embroidered shirt. A vector logo keeps sharp edges at any size, and each colour can be separated for printing, cutting or stitching.',
          'If the original design files were lost, tracing the best existing image is often the fastest way to get a usable vector again.',
        ],
      },
      {
        heading: 'Find the best copy of your logo',
        paragraphs: [
          'Before tracing, look for the largest and cleanest version. Check email attachments from the designer, old invoices or letterheads, packaging artwork, the website header file and social media profile images. A PDF brochure sometimes contains the logo as vector data already, which is better than tracing.',
        ],
        tips: [
          'Prefer PNG over JPG when both exist.',
          'Avoid screenshots and photos of screens.',
          'If the only copy is a phone photo of a printed logo, photograph it straight on in even light.',
          'Crop out backgrounds, shadows and other text.',
        ],
      },
      {
        heading: 'Trace the logo',
        paragraphs: [
          'Upload the logo to Vectraa and use the logo workflow. It simplifies compression artefacts, can remove a near-white background and compares trace candidates before choosing a result. Compare the preview with the original and look closely at letterforms, thin lines and small symbols.',
          'Keep the colour count close to the real number of brand colours. A two-colour logo traced with many colours will contain extra shades along edges that are hard to edit later.',
        ],
      },
      {
        heading: 'Fix the details that matter for a brand',
        paragraphs: [
          'Logos are judged on small details. Check that letters are not merged, that the counters inside letters are open, and that circles and curves are smooth rather than lumpy. Look for specks from the background and remove them.',
          'Compare the colours in the SVG with an approved brand reference. Tracing can shift colours slightly, especially from JPG sources. If brand colours are specified, set the fills to the exact values in an SVG editor.',
        ],
        tips: [
          'Check the logo at small sizes, such as a favicon or a stamp.',
          'Check it at large sizes, such as a banner.',
          'Keep a copy of the cleaned SVG as the new master file.',
        ],
      },
      {
        heading: 'Export the vector format you were asked for',
        paragraphs: [
          'SVG is a good master format because it is open and widely supported. If a vendor asks for PDF, Vectraa can convert an SVG to PDF in the browser. For cutting and engraving machines that need DXF, convert the SVG to DXF. For EPS or AI, open the SVG in a vector editor such as Inkscape or Illustrator and export.',
          'Send the vendor a preview image alongside the vector so they can confirm it matches what you approved.',
        ],
      },
      {
        heading: 'When to redraw instead of tracing',
        paragraphs: [
          'Tracing follows the pixels it is given. If the only logo is tiny, blurry or heavily damaged, the traced result will carry those flaws. In that case, a manual redraw by you or a designer, using the old logo as a reference, gives a cleaner master. Keep the traced version for reference while redrawing.',
        ],
      },
    ],
    tools: [
      { name: 'Color swatch book', reason: 'Match traced logo colours to the approved brand colours before sending files to print.', href: amazonIndiaSearch('color swatch book') },
      { name: 'Drawing tablet', reason: 'Redraw small lettering or damaged parts of a logo when tracing is not clean enough.', href: amazonIndiaSearch('drawing tablet') },
      { name: 'Brand identity book', reason: 'Plan logo versions, clear space and colour rules for the new vector master.', href: amazonIndiaSearch('brand identity design book') },
      { name: 'Font and logo SVG library', reason: 'Find a matching font or simple mark when part of a logo needs to be rebuilt.', href: CREATIVE_FABRICA_URL },
    ],
  },
  {
    path: '/guides/cricut-svg-from-image',
    title: 'Cricut SVG from an Image: Make a Cut-Ready SVG from a PNG or JPG | Vectraa',
    description: 'Make a Cricut SVG from an image: choose artwork that cuts well, trace a PNG or JPG into clean paths, upload the SVG to Design Space and fix common cut problems.',
    eyebrow: 'CRICUT SVG GUIDE',
    heading: 'Cricut SVG from an image: make a cut-ready SVG from a PNG or JPG',
    lead: 'How to turn a picture, drawing or logo into an SVG that Cricut Design Space can cut cleanly, and how to fix the problems that show up on the mat.',
    updated: 'January 1, 2027',
    readingTime: '7 min read',
    lastmod: '2027-01-01',
    relatedConverters: [
      { path: '/png-to-svg-for-cricut', label: 'PNG to SVG for Cricut' },
      { path: '/line-art-vectorizer', label: 'Line art vectorizer' },
      { path: '/png-to-svg', label: 'PNG to SVG converter' },
    ],
    faqs: [
      { question: 'Can Cricut cut a PNG?', answer: 'Design Space can upload a PNG, but for a clean cut it needs shapes to follow. Converting the PNG to an SVG with real paths gives you editable cut lines instead of a traced image you cannot easily adjust.' },
      { question: 'What images make good Cricut SVGs?', answer: 'High-contrast artwork with solid shapes or clear outlines: silhouettes, simple logos, hand lettering, line drawings and colouring-page style art. Photos and shaded images make poor cut files.' },
      { question: 'Why does my uploaded SVG look like one solid shape?', answer: 'Often the background was traced as a shape, or overlapping pieces were combined. Remove the background shape and check how the pieces are grouped or welded before cutting.' },
      { question: 'Can I sell crafts made with a traced image?', answer: 'Only if you have the rights to the artwork. Tracing someone else’s design does not give you permission to use it commercially.' },
    ],
    sections: [
      {
        heading: 'Start with artwork a blade can follow',
        paragraphs: [
          'A Cricut cuts along lines. It cannot cut shading, soft edges or tiny texture, so the best source images are simple and high contrast. A black silhouette on white, a bold logo, a child’s drawing in marker or a clean line illustration will become a good cut file. A photo of a pet or a watercolour painting will become hundreds of small pieces that are hard to weed.',
          'If the image is a photo, consider simplifying it first: increase contrast, turn it into black and white, or trace only the outline. A simpler design usually cuts better and looks better on vinyl or cardstock.',
        ],
        tips: [
          'Use a large, sharp image with a plain background.',
          'Avoid shadows, gradients and textured paper.',
          'Thicken very thin lines in the source if they disappear in the preview.',
        ],
      },
      {
        heading: 'Trace the image into SVG paths',
        paragraphs: [
          'Open the image in Vectraa and choose a workflow that suits it. Line art works well for drawings and outlines; the logo workflow suits flat-colour designs. Compare the preview with the original and check that the shapes you want to cut are solid and separate from the background.',
          'The tracing runs in your browser, so personal drawings, family designs and client artwork are not uploaded.',
        ],
      },
      {
        heading: 'Clean the SVG for cutting',
        paragraphs: [
          'Cutting files should be simpler than screen graphics. Delete specks left by noise, remove the background rectangle if one was traced, and look for tiny holes or islands that would be impossible to weed. Check that shapes meant to be cut out, such as the inside of an O, are separate cut lines.',
          'Watch the node count. Very complex paths can make Design Space slow and produce jagged cuts. Simplify until the design still looks right at the size you plan to cut.',
        ],
        tips: [
          'Keep small gaps wider than the blade can reliably cut.',
          'Merge pieces that should stay together, such as dots on letters if your design needs them attached.',
          'Separate colours into layers for multi-colour vinyl projects.',
        ],
      },
      {
        heading: 'Upload the SVG to Cricut Design Space',
        paragraphs: [
          'In Design Space, create a new project, choose Upload, and select the SVG file. Design Space shows a preview; check that the design appears as cut shapes rather than a single image. Save it to your library and add it to the canvas.',
          'Resize the design to the final size and check the dimensions on screen. Ungroup or use contour tools if you need to hide parts of the design. Choose the operation, such as Basic Cut, and the material setting that matches your vinyl, iron-on or cardstock.',
        ],
      },
      {
        heading: 'Test, then cut the final piece',
        paragraphs: [
          'Cut a small test on scrap material first. Look for pieces that did not cut through, details that tore, and small bits that are hard to weed. If the test fails, simplify the SVG or increase the size rather than forcing the machine.',
          'For iron-on, remember to mirror the design before cutting. For layered projects, cut each colour separately and use alignment marks or careful placement.',
        ],
      },
      {
        heading: 'Fix common Cricut SVG problems',
        paragraphs: [
          'Most problems come from the source image or from extra shapes in the SVG.',
        ],
        tips: [
          'Lots of tiny pieces: the image had noise or texture. Clean the source or remove specks after tracing.',
          'Design Space is slow: the SVG has too many nodes. Simplify it.',
          'A box cuts around the design: a background shape was traced. Delete it.',
          'Thin lines do not cut well: make the design larger or use bolder artwork.',
        ],
      },
    ],
    tools: [
      { name: 'Cricut cutting mats', reason: 'Keep spare mats for test cuts so you can check a traced SVG before the final project.', href: amazonIndiaSearch('cricut cutting mat') },
      { name: 'Weeding tools', reason: 'Remove small pieces of vinyl and spot details that are too tiny to weed cleanly.', href: amazonIndiaSearch('vinyl weeding tools') },
      { name: 'Adhesive vinyl rolls', reason: 'Use scrap vinyl for test cuts of new SVG files before cutting the final design.', href: amazonIndiaSearch('adhesive vinyl roll') },
      { name: 'Cricut SVG cut file bundle', reason: 'Start from simple ready-made cut files when an image is too detailed to trace for cutting.', href: CREATIVE_FABRICA_URL },
    ],
  },
  {
    path: '/guides/jpg-to-vector',
    title: 'JPG to Vector: How to Convert a JPG to a Vector File | Vectraa',
    description: 'Convert a JPG to vector step by step: how JPG compression affects tracing, how to prepare the image, which vector format to export and how to check the result.',
    eyebrow: 'JPG TO VECTOR GUIDE',
    heading: 'JPG to vector: how to convert a JPG to a vector file',
    lead: 'How to turn a JPG logo, drawing or stamp into a clean vector, and how to deal with the compression artefacts that make JPG tracing harder than PNG tracing.',
    updated: 'January 1, 2027',
    readingTime: '6 min read',
    lastmod: '2027-01-01',
    relatedConverters: [
      { path: '/jpg-to-vector', label: 'JPG to vector converter' },
      { path: '/jpg-to-svg', label: 'JPG to SVG converter' },
      { path: '/image-to-vector', label: 'Image to vector converter' },
    ],
    faqs: [
      { question: 'Can a JPG be converted to a vector?', answer: 'Yes. A tracer finds the edges between colours in the JPG and turns them into paths. Flat artwork such as logos, signatures and line drawings converts best.' },
      { question: 'Why does my JPG to vector result have speckles?', answer: 'JPG compression creates small colour variations around edges and in flat areas. The tracer can turn these into tiny shapes. Use a higher-quality JPG or remove the specks after tracing.' },
      { question: 'Should I convert the JPG to PNG before tracing?', answer: 'It does not help. Saving a JPG as PNG keeps the compression artefacts. Trace the JPG directly, or find a cleaner original.' },
      { question: 'What vector format do I get?', answer: 'Vectraa exports SVG. You can convert the SVG to PDF or DXF with the other Vectraa tools, or export EPS or AI from a vector editor.' },
    ],
    sections: [
      {
        heading: 'What happens when a JPG becomes a vector',
        paragraphs: [
          'A JPG stores pixels, and it compresses them by throwing away some colour detail. A vector file stores shapes. Converting a JPG to vector means tracing the outlines of the shapes in the image and saving them as paths that stay sharp at any size.',
          'The result is only as good as the edges in the JPG. A clean, large JPG of a logo traces well. A small JPG that has been saved and resent many times, such as an image forwarded through messaging apps, has blurry edges and blocky patches that become bumps and speckles in the vector.',
        ],
      },
      {
        heading: 'Prepare the JPG',
        paragraphs: [
          'Spend a minute on the source before tracing. It usually saves more time than fixing the vector afterwards.',
        ],
        tips: [
          'Find the original JPG or a larger copy instead of a forwarded one.',
          'Crop to the artwork and straighten anything photographed at an angle.',
          'If the background is uneven, such as a photo of paper, use a workflow that removes background texture.',
          'Increase contrast for faint pencil drawings or light stamps.',
        ],
      },
      {
        heading: 'Trace and compare',
        paragraphs: [
          'Open the JPG in Vectraa. It analyses the image and recommends a workflow, then shows the vector next to the original. Look at edges first: they should be smooth where the original is smooth, and sharp where the original has corners.',
          'If the vector contains many tiny shapes that are not part of the design, the JPG probably has compression noise. Try a logo-style workflow that simplifies artefacts, or clean the specks afterwards.',
        ],
      },
      {
        heading: 'Clean up speckles and rough edges',
        paragraphs: [
          'Zoom in and look for isolated dots around the design and along edges. Delete them in an SVG editor. Check thin gaps and the holes inside letters, which can close up when edges are fuzzy.',
          'If curves look wobbly, the source may be too small. A larger JPG, or a PNG export from the original design, will usually give smoother curves than heavy smoothing of a poor trace.',
        ],
      },
      {
        heading: 'Choose the vector format',
        paragraphs: [
          'SVG is the most convenient vector format for websites, editing and most print workflows. Some printers, sign makers, embroidery shops and laser cutters ask for PDF, EPS, AI or DXF. Convert from the cleaned SVG so you only clean the artwork once.',
          'Before sending the file, open it in the program the recipient uses, or ask them to confirm it opens correctly.',
        ],
      },
    ],
    tools: [
      { name: 'Photo scanner', reason: 'Scan printed logos and drawings as clean images instead of photographing them.', href: amazonIndiaSearch('photo scanner') },
      { name: 'Drawing tablet', reason: 'Redraw rough edges by hand when a low-quality JPG cannot be traced cleanly.', href: amazonIndiaSearch('drawing tablet') },
      { name: 'Graphic design book', reason: 'Learn how raster compression and vector paths differ before preparing files for print.', href: amazonIndiaSearch('graphic design book') },
      { name: 'Vector illustration bundle', reason: 'Use a clean vector illustration when the JPG you have is too compressed to trace.', href: CREATIVE_FABRICA_URL },
    ],
  },
  {
    path: '/guides/signature-to-vector',
    title: 'Signature to Vector: Turn a Handwritten Signature into SVG | Vectraa',
    description: 'Convert a handwritten signature to a vector SVG: scan it cleanly, trace the strokes, remove paper texture and use it in documents without blurring.',
    eyebrow: 'SIGNATURE VECTOR GUIDE',
    heading: 'Signature to vector: turn a handwritten signature into SVG',
    lead: 'How to capture a signature cleanly, trace it into smooth vector strokes, and use the SVG in documents, stamps and designs while keeping control of where it is used.',
    updated: 'January 1, 2027',
    readingTime: '6 min read',
    lastmod: '2027-01-01',
    relatedConverters: [
      { path: '/signature-to-svg', label: 'Signature to SVG converter' },
      { path: '/line-art-vectorizer', label: 'Line art vectorizer' },
      { path: '/image-to-svg', label: 'Image to SVG converter' },
    ],
    faqs: [
      { question: 'How do I turn my signature into a vector?', answer: 'Sign on plain white paper with a dark pen, scan or photograph it straight on, then trace it into SVG paths. Clean up paper texture and stray dots before using it.' },
      { question: 'Is a vector signature better than a PNG?', answer: 'A vector stays sharp at any size, so it works for small document fields and large prints. A PNG is fine if it is high resolution and only used at one size.' },
      { question: 'Is a vector signature a digital signature?', answer: 'No. A vector signature is an image of a handwritten signature. A cryptographic digital signature uses certificates to verify a document and is a different thing.' },
      { question: 'Does Vectraa upload my signature?', answer: 'No. The image is traced in your browser and is never uploaded.' },
    ],
    sections: [
      {
        heading: 'Why make a signature into a vector',
        paragraphs: [
          'A signature image is often reused in letters, invoices, certificates and forms. A small PNG or JPG of a signature becomes blurry when enlarged, and a photo of a signature often includes grey paper, shadows and ruled lines. A vector signature keeps smooth strokes at any size and has a transparent background, so it sits cleanly on any document.',
        ],
      },
      {
        heading: 'Capture the signature cleanly',
        paragraphs: [
          'The capture matters more than any setting. Use plain, unlined white paper and a dark pen with a consistent stroke, such as a fine or medium felt tip. Sign at a comfortable size.',
        ],
        tips: [
          'Scan at 300 dpi or higher if you have a scanner.',
          'If you use a phone, photograph straight from above in even daylight and avoid shadows from your hand.',
          'Crop close to the signature.',
          'Avoid pencil, which is faint and textured.',
        ],
      },
      {
        heading: 'Trace the signature',
        paragraphs: [
          'Open the image in Vectraa and use a line-art style workflow, which is designed for thin dark strokes on a light background. Compare the preview with the original. The strokes should stay connected, including thin joins, and the loops in letters should stay open.',
          'Because tracing happens on your device, the signature image is not uploaded to a server. That matters because a signature is personal.',
        ],
      },
      {
        heading: 'Clean up the strokes',
        paragraphs: [
          'Look for dots from paper texture or dust, and for fragments of ruled lines if the paper was lined. Delete them. Check that the ends of strokes taper naturally and that no stroke is broken.',
          'If the signature looks heavier than the original, the source may have been too dark or blurry. Capturing it again with better light is usually better than editing every stroke.',
        ],
      },
      {
        heading: 'Use and protect the signature',
        paragraphs: [
          'Place the SVG in documents that support it, or convert it to PNG at the size you need. For online forms that limit file size in kilobytes, resize the exported image to the required limit.',
          'Treat a signature file like the signature itself. Share it only with people you trust, and remember that an image of a signature does not prove who signed a document. For legally significant documents, check which type of electronic or digital signature is accepted.',
        ],
      },
    ],
    tools: [
      { name: 'Fine tip black pens', reason: 'Write a signature with solid, even strokes that trace into clean vector lines.', href: amazonIndiaSearch('fine tip black pen') },
      { name: 'Portable document scanner', reason: 'Scan a signature flat and evenly lit instead of photographing it at an angle.', href: amazonIndiaSearch('portable document scanner') },
      { name: 'Plain white printer paper', reason: 'Sign on unlined paper so ruled lines do not appear in the traced SVG.', href: amazonIndiaSearch('plain white printer paper') },
      { name: 'Signature font bundle', reason: 'Use a signature-style font for decorative designs that do not need your real signature.', href: CREATIVE_FABRICA_URL },
    ],
  },
  {
    path: '/guides/image-to-dxf-for-laser-and-cnc',
    title: 'Image to DXF: Convert a PNG, JPG or SVG to DXF for Laser and CNC | Vectraa',
    description: 'Convert an image to DXF for laser cutting, engraving or CNC: trace the image to SVG, export DXF, check units, closed shapes and scale, and test before cutting.',
    eyebrow: 'DXF CONVERSION GUIDE',
    heading: 'Image to DXF: convert a PNG, JPG or SVG to DXF for laser and CNC',
    lead: 'A step-by-step workflow for turning artwork into a DXF file that laser cutters, engravers and CNC machines can read, with the checks that prevent scale and cut-path mistakes.',
    updated: 'January 1, 2027',
    readingTime: '7 min read',
    lastmod: '2027-01-01',
    relatedConverters: [
      { path: '/png-to-svg', label: 'PNG to SVG converter' },
      { path: '/image-to-vector', label: 'Image to vector converter' },
      { path: '/line-art-vectorizer', label: 'Line art vectorizer' },
    ],
    faqs: [
      { question: 'Can I convert a PNG or JPG directly to DXF?', answer: 'Yes. Vectraa can trace a PNG or JPG and write a DXF in the browser. For more control, trace the image to SVG first, clean it, and then convert the SVG to DXF.' },
      { question: 'What is a DXF file?', answer: 'DXF is a CAD exchange format. It stores lines, arcs and curves that CAD, laser and CNC software can read, which is why many machine workflows ask for it.' },
      { question: 'Why is my DXF the wrong size?', answer: 'DXF files do not always carry units in a way every program reads the same. Check the size after importing and set the units in the machine software.' },
      { question: 'Does a DXF include colours for engraving?', answer: 'DXF can store layers and colours, but programs interpret them differently. Check how your laser software maps layers to cut and engrave settings.' },
    ],
    sections: [
      {
        heading: 'When you need DXF instead of SVG',
        paragraphs: [
          'SVG is common in design and craft software, but many laser cutters, engravers, plasma tables and CNC routers work with CAD formats, and DXF is one of the most widely accepted. If a workshop or machine asks for DXF, you can create it from artwork you already have as a PNG, JPG or SVG.',
        ],
      },
      {
        heading: 'Trace the image into clean vector paths',
        paragraphs: [
          'A DXF made from an image is only as good as the traced paths. Start with high-contrast artwork and trace it to SVG. For cutting, solid shapes and closed outlines work best. For engraving, line art and filled shapes can both work, depending on the machine software.',
          'Clean the SVG before converting: remove specks, delete background shapes, and simplify paths with too many nodes. Fixing problems in the SVG is easier than fixing them in the DXF.',
        ],
        tips: [
          'Use line art for drawings and outlines.',
          'Avoid photos and gradients for cut files.',
          'Make sure shapes that should be cut out are closed.',
        ],
      },
      {
        heading: 'Convert to DXF',
        paragraphs: [
          'If the SVG is clean, use the SVG to DXF converter. If you want a quick result from a PNG, use PNG to DXF, which traces and writes the DXF in one step. Both run in your browser, so the artwork stays on your device.',
          'Open the DXF in your CAD or machine software and check that all paths arrived, that there are no stray lines, and that holes and inner shapes are present.',
        ],
      },
      {
        heading: 'Check units, scale and position',
        paragraphs: [
          'Scale mistakes are common with DXF. After importing, measure a known part of the design and compare it with the intended size. If it is off by a factor of about 25.4, the file was probably read in the wrong units, inches instead of millimetres or the reverse.',
          'Check the position on the work area too. Some programs place imported artwork far from the origin, which can be confusing. Move it to where you want to cut.',
        ],
      },
      {
        heading: 'Prepare for the machine and test',
        paragraphs: [
          'Assign cut and engrave operations in the machine software, and set power and speed for the material. Look for overlapping or duplicate lines, which can make a laser cut the same path twice and burn the edge.',
          'Run a small test on scrap material. Follow the machine manufacturer’s safety guidance, use ventilation, and never leave a laser unattended.',
        ],
        tips: [
          'Check for duplicate or overlapping paths.',
          'Confirm the kerf or tool allowance your workflow needs.',
          'Keep small details larger than the machine can reliably produce.',
        ],
      },
    ],
    tools: [
      { name: 'Digital calipers', reason: 'Measure a test cut and confirm the DXF imported at the intended size.', href: amazonIndiaSearch('digital calipers') },
      { name: 'Laser safety glasses', reason: 'Protect your eyes with glasses rated for your laser while testing DXF files.', href: amazonIndiaSearch('laser safety glasses') },
      { name: 'Plywood sheets for laser cutting', reason: 'Keep inexpensive sheet material for test cuts before the final piece.', href: amazonIndiaSearch('plywood sheets for laser cutting') },
      { name: 'Laser cut SVG bundle', reason: 'Start from simple cut-ready designs when an image is too detailed for a clean DXF.', href: CREATIVE_FABRICA_URL },
    ],
  },
];

export function currentGuidePage(pathname = window.location.pathname): GuidePage | null {
  const normalized = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;
  return GUIDE_PAGES.find((page) => page.path === normalized) ?? null;
}
