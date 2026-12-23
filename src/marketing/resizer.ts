import type { Faq } from './faq';

export type ResizerPage = {
  path: string;
  title: string;
  description: string;
  eyebrow: string;
  heading: string;
  lead: string;
  intro: string;
  lastmod: string;
  defaultMinKb: number;
  defaultMaxKb: number;
  signature: boolean;
  benefits: Array<{ title: string; body: string }>;
  sections: Array<{ heading: string; paragraphs: string[]; tips?: string[] }>;
  faqs: Faq[];
  related: Array<{ path: string; label: string }>;
};

export const RESIZER_LASTMOD = '2026-12-23';

const sharedRelated = [
  { path: '/image-resizer-kb', label: 'Resize image in KB' },
  { path: '/resize-image-to-20kb', label: 'Resize image to 20KB' },
  { path: '/resize-image-to-50kb', label: 'Resize image to 50KB' },
  { path: '/resize-image-to-100kb', label: 'Resize image to 100KB' },
  { path: '/resize-signature-20kb', label: 'Signature 10KB to 20KB' },
  { path: '/signature-to-svg', label: 'Signature to SVG' },
  { path: '/jpg-to-svg', label: 'JPG to SVG' },
  { path: '/passport-photo-maker', label: 'Passport photo maker' },
];

export const RESIZER_PAGES: ResizerPage[] = [
  {
    path: '/image-resizer-kb',
    title: 'Resize Image in KB — Photo and Signature Resizer | Vectraa',
    description: 'Resize a photo or signature to an exact KB size in your browser. Set pixels or cm, crop, rotate and download a JPG. The image is not uploaded.',
    eyebrow: 'RESIZE IMAGE IN KB',
    heading: 'Resize a photo or signature to a KB size.',
    lead: 'Upload a JPG, PNG or WebP, set a target in KB or a minimum and maximum, and download a file that lands at or just under that size. Processing stays on this device.',
    intro: 'Exam and job portals reject a photo that is a few kilobytes over the limit. This resizer searches JPEG quality and pixel scale until the file fits, then shows the final KB and dimensions.',
    lastmod: RESIZER_LASTMOD,
    defaultMinKb: 0,
    defaultMaxKb: 50,
    signature: false,
    benefits: [
      { title: 'Exact KB target', body: 'Choose one maximum, or a range such as 10 to 20 KB. The file stays at or under the maximum.' },
      { title: 'Form presets', body: 'SSC, IBPS, UPSC, NEET and passport presets use figures checked against the notices, and say when a notice gives no pixel size.' },
      { title: 'Private on the phone', body: 'The photo is resized in the browser. There is no upload and no daily cap.' },
    ],
    sections: [
      {
        heading: 'How the KB target is reached',
        paragraphs: [
          'Vectraa counts 1 KB as 1024 bytes, which is what most form checkers and phone file details use. The encoder tries a high JPEG quality first. If the file is still too large, it lowers quality, then reduces the pixel size, until the result is at or just under the target.',
          'You can also set width and height in pixels, or in centimetres or millimetres at a DPI. Leave the size blank to keep the photo’s own proportions.',
        ],
      },
      {
        heading: 'Presets follow the notice, not a guessed pixel size',
        paragraphs: [
          'IBPS CRP PO/MT-XVI asks for a 20–50 KB photo at a preferred 200 × 230 pixels, and a 10–20 KB signature at a preferred 140 × 60 pixels. NEET (UG) 2026 asks for a 10–200 KB photo and a 10–100 KB signature, and does not set pixels. SSC CGL 2026 captures the photograph live and asks for a JPEG signature of 10 to 20 KB.',
          'Always open the notice for the form you are filling. A later advertisement can change the limit.',
        ],
      },
    ],
    faqs: [
      { question: 'Does the photo get uploaded?', answer: 'No. The resize runs in your browser. Vectraa does not receive the image.' },
      { question: 'What does KB mean here?', answer: '1 KB is 1024 bytes. The result is shown in KB and in pixels so you can compare it with the form checker.' },
      { question: 'Can I set a minimum and a maximum?', answer: 'Yes. For a 10 to 20 KB signature, set both. The tool tries to land inside the range and never goes over the maximum.' },
      { question: 'Which formats can I upload?', answer: 'JPG, PNG and WebP. The default download is JPG, because most Indian form portals ask for JPEG.' },
    ],
    related: sharedRelated.filter((link) => link.path !== '/image-resizer-kb'),
  },
  {
    path: '/resize-image-to-20kb',
    title: 'Resize Image to 20KB Online — Free Photo Resizer | Vectraa',
    description: 'Resize a photo to 20KB in your browser. Useful when a form asks for a file under 20KB. JPG, PNG or WebP in, JPG out. The image is not uploaded.',
    eyebrow: 'RESIZE IMAGE TO 20KB',
    heading: 'Resize an image to 20KB.',
    lead: 'Make a photo land at or just under 20KB. Set optional pixel dimensions, then download the JPG. The file stays on this device.',
    intro: '20KB is a common ceiling on older application forms and on some signature fields. A phone photo is usually hundreds of kilobytes, so it has to be compressed without becoming unreadable.',
    lastmod: RESIZER_LASTMOD,
    defaultMinKb: 0,
    defaultMaxKb: 20,
    signature: false,
    benefits: [
      { title: 'Under 20KB', body: 'The search stops at or below 20 × 1024 bytes, so the form checker does not see a 21KB file.' },
      { title: 'Still a photo', body: 'Quality is lowered only as far as the byte budget needs. You see the final size before you download.' },
      { title: 'Works on a phone', body: 'The controls fit a small screen, and the resize does not need an app or an account.' },
    ],
    sections: [
      {
        heading: 'When a form says 20KB',
        paragraphs: [
          'Some portals want the file strictly under 20KB. Others want a range, such as IBPS photo 20–50 KB or UPSC photo 20–200 KB. If your notice gives a range, use the main KB resizer and set both ends. This page starts with a 20KB maximum.',
          'If the photo looks soft at 20KB, raise the maximum only when the form allows it, or crop away empty background before resizing.',
        ],
      },
    ],
    faqs: [
      { question: 'Will the file be exactly 20KB?', answer: 'It will be at or just under 20KB. JPEG size cannot be set to an exact byte count, so the tool keeps the sharpest result that still fits.' },
      { question: 'Can I resize to 20KB without changing pixels?', answer: 'Yes. Leave width and height empty. The tool changes quality first, and reduces pixels only if quality alone cannot reach 20KB.' },
      { question: 'Is 20KB enough for a passport photo?', answer: 'Often no. Passport and NEET photos usually allow a higher limit. Use 20KB only when the form asks for it.' },
    ],
    related: sharedRelated.filter((link) => link.path !== '/resize-image-to-20kb'),
  },
  {
    path: '/resize-image-to-50kb',
    title: 'Resize Image to 50KB — Photo for Forms | Vectraa',
    description: 'Resize a photo to 50KB in your browser. Fits forms that cap uploads at 50KB, including the IBPS photo maximum. The image is not uploaded.',
    eyebrow: 'RESIZE IMAGE TO 50KB',
    heading: 'Resize an image to 50KB.',
    lead: 'Bring a photo down to 50KB or just under it. This is the usual maximum for an IBPS photograph, which also asks for at least 20KB.',
    intro: '50KB leaves more detail than 20KB, which matters for a face on an admit card. The IBPS PO notice asks for a photo between 20KB and 50KB, at a preferred 200 × 230 pixels.',
    lastmod: RESIZER_LASTMOD,
    defaultMinKb: 20,
    defaultMaxKb: 50,
    signature: false,
    benefits: [
      { title: '20 to 50KB', body: 'The page starts in the IBPS photo range. You can clear the minimum if your form only sets a maximum.' },
      { title: 'Preferred IBPS pixels', body: 'The IBPS photo preset sets 200 × 230 pixels, the size the CRP PO/MT-XVI annexure calls preferred.' },
      { title: 'White background option', body: 'Flatten a transparent PNG onto white before the JPG is written.' },
    ],
    sections: [
      {
        heading: '50KB photos for bank and exam forms',
        paragraphs: [
          'IBPS CRP PO/MT-XVI, Annexure III, says the photograph file should be between 20kb and 50kb, with dimensions 200 × 230 pixels preferred. A file over 50KB is the failure that notice warns about.',
          'If your form only says “under 50KB”, set the minimum to 0. A very small or very plain image may not reach 20KB, and that is fine when the form has no minimum.',
        ],
      },
    ],
    faqs: [
      { question: 'Why does this page start at 20KB?', answer: 'The IBPS photo rule is a range, 20–50 KB. Starting inside that range avoids a photo that is sharp but rejected for being too small.' },
      { question: 'Should I force 200 × 230 pixels?', answer: 'Use those pixels when the IBPS notice you are filling asks for them. Other 50KB forms may not care about pixels.' },
      { question: 'Does the image leave my phone?', answer: 'No. Resize and download happen in the browser.' },
    ],
    related: sharedRelated.filter((link) => link.path !== '/resize-image-to-50kb'),
  },
  {
    path: '/resize-image-to-100kb',
    title: 'Resize Image to 100KB — Photo and Signature | Vectraa',
    description: 'Resize a photo or signature to 100KB in your browser. Fits forms that allow up to 100KB, such as a NEET or UPSC signature. The image is not uploaded.',
    eyebrow: 'RESIZE IMAGE TO 100KB',
    heading: 'Resize an image to 100KB.',
    lead: 'Keep a photo or signature at or under 100KB. Several current notices use 100KB as the top of a signature range.',
    intro: '100KB is large enough for a readable signature scan and still small enough for portals that reject bigger files. NEET (UG) 2026 allows a signature from 10KB to 100KB. The current UPSC signature instruction allows 20KB to 100KB.',
    lastmod: RESIZER_LASTMOD,
    defaultMinKb: 0,
    defaultMaxKb: 100,
    signature: false,
    benefits: [
      { title: '100KB ceiling', body: 'The download stays at or under 100KB, with the final size shown before you save it.' },
      { title: 'Photo or signature', body: 'Turn on signature cleanup when the scan has a grey paper background.' },
      { title: 'Optional dimensions', body: 'Set pixels only when the notice names them. NEET does not.' },
    ],
    sections: [
      {
        heading: '100KB is often a signature limit',
        paragraphs: [
          'The NEET (UG) 2026 bulletin says the signature file should be JPG/JPEG between 10 kb and 100 kb. The UPSC upload instructions say the signature should be 20 KB to 100 KB and 350 to 500 pixels.',
          'A photograph may allow more. NEET photos can be up to 200KB, and UPSC photos up to 200KB. Use 100KB for a photo only when that form asks for it.',
        ],
      },
    ],
    faqs: [
      { question: 'Is 100KB the NEET photo limit?', answer: 'No. The NEET (UG) 2026 bulletin allows a photograph from 10KB to 200KB. 100KB is the top of the signature range.' },
      { question: 'Can I keep more detail at 100KB?', answer: 'Yes. A higher KB budget lets the encoder keep a higher JPEG quality, so the face or signature stays clearer.' },
      { question: 'Do I need to upload the file here?', answer: 'No. Choose the file from your device. It is resized locally.' },
    ],
    related: sharedRelated.filter((link) => link.path !== '/resize-image-to-100kb'),
  },
  {
    path: '/resize-signature-20kb',
    title: 'Resize Signature to 20KB — 10KB to 20KB | Vectraa',
    description: 'Resize a signature to 10KB–20KB in your browser. Whiten the paper, boost contrast, and download a JPG for SSC or IBPS forms. The image is not uploaded.',
    eyebrow: 'SIGNATURE 10KB TO 20KB',
    heading: 'Resize a signature to 10–20KB.',
    lead: 'Prepare a signature scan for forms that ask for 10KB to 20KB. Whiten the paper, darken the ink, and download a JPG that stays inside the range.',
    intro: 'SSC CGL 2026 asks for a JPEG signature of 10 to 20 KB. IBPS CRP PO/MT-XVI asks for the same range, with 140 × 60 pixels preferred. A raw phone photo of a signature is usually far outside that window.',
    lastmod: RESIZER_LASTMOD,
    defaultMinKb: 10,
    defaultMaxKb: 20,
    signature: true,
    benefits: [
      { title: '10 to 20KB', body: 'The page starts with both ends of the range, so the file is not rejected for being under 10KB or over 20KB.' },
      { title: 'Signature cleanup', body: 'Near-white paper becomes white, and the strokes are darkened so a faint scan stays readable.' },
      { title: 'IBPS pixel preset', body: 'The IBPS signature preset sets 140 × 60 pixels. SSC gives centimetres, not pixels.' },
    ],
    sections: [
      {
        heading: 'What the SSC and IBPS notices actually say',
        paragraphs: [
          'SSC CGL 2026, paragraph 9.6, asks for a scanned signature in JPEG/JPG of 10 to 20 KB, about 6.0 cm wide and 2.0 cm high. The same notice’s annexure says about 4.0 cm by 2.0 cm. Neither line gives a pixel size. The photograph for that exam is captured live.',
          'IBPS CRP PO/MT-XVI asks for a signature of 10kb to 20kb, dimensions 140 × 60 pixels preferred, signed on white paper in black ink and not in capital letters.',
        ],
        tips: [
          'Sign on plain white paper with a dark pen.',
          'Crop close to the signature before resizing.',
          'Check the downloaded KB on the form before you submit.',
        ],
      },
    ],
    faqs: [
      { question: 'Why is my signature under 10KB?', answer: 'A small, clean signature can compress below 10KB. The tool raises quality and scale to try to enter the range. If it still cannot, use a slightly larger crop or a higher pixel size.' },
      { question: 'Should an SSC signature be 140 × 60?', answer: 'That pixel size is the IBPS preferred size, not an SSC rule. SSC describes the signature in centimetres and a 10 to 20 KB JPEG.' },
      { question: 'Does cleanup change my signature?', answer: 'It whitens the paper and darkens the ink. It does not redraw the strokes. Check the preview before you download.' },
    ],
    related: sharedRelated.filter((link) => link.path !== '/resize-signature-20kb'),
  },
];

export function currentResizerPage(pathname: string): ResizerPage | null {
  const path = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;
  return RESIZER_PAGES.find((page) => page.path === path) ?? null;
}
