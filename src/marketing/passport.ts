import type { Faq } from './faq';

export type PassportPage = {
  path: '/passport-photo-maker' | '/india-passport-photo' | '/us-passport-photo';
  defaultSpec: string;
  title: string;
  description: string;
  eyebrow: string;
  heading: string;
  lead: string;
  intro: string;
  lastmod: string;
  benefits: Array<{ title: string; body: string }>;
  sections: Array<{ heading: string; paragraphs: string[] }>;
  faqs: Faq[];
  related: Array<{ path: string; label: string }>;
};

export const PASSPORT_LASTMOD = '2026-12-23';

export const PASSPORT_PAGES: PassportPage[] = [
  {
    path: '/passport-photo-maker',
    defaultSpec: 'india',
    title: 'Passport Photo Maker — Crop to 35×45 mm or 2×2 in | Vectraa',
    description: 'Make a passport photo in your browser. Crop to India 35×45 mm, US 2×2 in and other sizes, use a white background, and print a 4×6 sheet. No upload.',
    eyebrow: 'PASSPORT PHOTO',
    heading: 'Passport photo maker.',
    lead: 'Crop a portrait to a passport photo size on this device. Choose India 35 × 45 mm, US 2 × 2 inches, or another listed size, then download the photo or a 4 × 6 inch sheet.',
    intro: 'The tool sets the crop to the printed size. It does not check expression, glasses, or head height. Those rules stay with the passport office.',
    lastmod: PASSPORT_LASTMOD,
    benefits: [
      { title: 'Listed sizes', body: 'India, the UK and the typical Schengen size are 35 × 45 mm. The US size is 2 × 2 inches. Canada is 50 × 70 mm.' },
      { title: '4 × 6 inch sheet', body: 'Download a sheet with several copies and light cut lines, sized for a 4 × 6 inch print at 300 dpi.' },
      { title: 'KB limit afterwards', body: 'If a form also asks for a file size, open the KB resizer after you download the cropped photo.' },
    ],
    sections: [
      {
        heading: 'What this crop does and does not do',
        paragraphs: [
          'You drag the photo and zoom until the face sits in the frame. The download is a JPEG at 300 dpi for the size you chose.',
          'A white background option replaces a plain backdrop that touches the edges. A busy room will not become a clean studio background.',
          'Some countries, including the United States and Canada, say a submitted photo must not be digitally altered. Read the note under the size list before you use a cropped file for an application.',
        ],
      },
    ],
    faqs: [
      { question: 'Which sizes are official?', answer: 'India 35 × 45 mm, US 2 × 2 inches, UK 35 × 45 mm and Canada 50 × 70 mm are taken from the official pages named on this tool. The Schengen 35 × 45 mm size is marked as typical.' },
      { question: 'Can I print several photos?', answer: 'Yes. The 4 × 6 inch sheet repeats the cropped photo with cut lines.' },
      { question: 'Is the photo uploaded?', answer: 'No. Cropping and download run in your browser.' },
    ],
    related: [
      { path: '/india-passport-photo', label: 'India passport photo' },
      { path: '/us-passport-photo', label: 'US passport photo' },
      { path: '/image-resizer-kb', label: 'Resize image in KB' },
      { path: '/resize-image-to-50kb', label: 'Resize image to 50KB' },
    ],
  },
  {
    path: '/india-passport-photo',
    defaultSpec: 'india',
    title: 'India Passport Photo — Crop to 35×45 mm | Vectraa',
    description: 'Crop an India passport photo to 35×45 mm in your browser. Plain white background option and a 4×6 inch print sheet. The photo is not uploaded.',
    eyebrow: 'INDIA PASSPORT PHOTO',
    heading: 'India passport photo, 35 × 45 mm.',
    lead: 'Crop a portrait to the India passport photo size of 35 × 45 mm. Passport Seva asks for a colour photo of 4.5 cm by 3.5 cm on a plain white background.',
    intro: 'This page opens with the India size selected. Drag the photo so the full face is centred, then download the crop or a 4 × 6 inch sheet.',
    lastmod: PASSPORT_LASTMOD,
    benefits: [
      { title: '35 × 45 mm', body: 'Passport Seva instructions give the photograph size as 4.5 cm length by 3.5 cm width.' },
      { title: 'White background', body: 'The official note asks for a plain white background. The edge fill helps only when the backdrop is already plain.' },
      { title: 'Form file size', body: 'A cropped photo can still be too large for an upload. The KB resizer can bring it under a limit.' },
    ],
    sections: [
      {
        heading: 'Passport Seva size',
        paragraphs: [
          'The Passport Seva instruction booklet says to paste one colour photograph, 4.5 cm by 3.5 cm, with a plain white background, when a photo is required.',
          'Passport Seva also publishes ICAO guidance with a digital size of 630 × 810 pixels. Confirm the current upload rule on passportindia.gov.in before you submit.',
        ],
      },
    ],
    faqs: [
      { question: 'Is the India size 2 × 2 inches?', answer: 'The Passport Seva instructions checked for this page give 4.5 cm by 3.5 cm, which is 45 mm by 35 mm.' },
      { question: 'Does the tool guarantee acceptance?', answer: 'No. Face size, expression, shadows and background are checked by the passport office.' },
      { question: 'Can I resize the file in KB?', answer: 'Yes. Download the crop, then open the KB resizer.' },
    ],
    related: [
      { path: '/passport-photo-maker', label: 'Passport photo maker' },
      { path: '/us-passport-photo', label: 'US passport photo' },
      { path: '/image-resizer-kb', label: 'Resize image in KB' },
      { path: '/resize-image-to-20kb', label: 'Resize image to 20KB' },
    ],
  },
  {
    path: '/us-passport-photo',
    defaultSpec: 'us',
    title: 'US Passport Photo — Crop to 2×2 Inches | Vectraa',
    description: 'Crop a US passport photo to 2×2 inches in your browser. White or off-white background option and a 4×6 inch print sheet. The photo is not uploaded.',
    eyebrow: 'US PASSPORT PHOTO',
    heading: 'US passport photo, 2 × 2 inches.',
    lead: 'Crop a portrait to the US passport photo size of 2 × 2 inches, which is 51 × 51 mm. The State Department also sets head size, background and editing rules.',
    intro: 'This page opens with the US size selected. Use it to prepare a print layout, and read the State Department photo page before you submit.',
    lastmod: PASSPORT_LASTMOD,
    benefits: [
      { title: '2 × 2 inches', body: 'travel.state.gov says the printed passport photo is 2 × 2 inches (51 × 51 mm).' },
      { title: 'Head size is separate', body: 'The head must be 1 to 1⅜ inches from the bottom of the chin to the top of the head. This crop does not measure that for you.' },
      { title: 'Unedited photo rule', body: 'The State Department says to submit the original photo without digital changes. A crop or background change may not meet that rule.' },
    ],
    sections: [
      {
        heading: 'State Department photo rules',
        paragraphs: [
          'The official page asks for one colour photo taken in the last 6 months, a plain white or off-white background, and a head that fills the stated height.',
          'It also says not to change the photo with computer software, phone apps or filters. Use this tool only if that rule allows the change you need, and check the current page.',
        ],
      },
    ],
    faqs: [
      { question: 'What size is a US passport photo?', answer: '2 × 2 inches, or 51 × 51 mm, according to travel.state.gov.' },
      { question: 'Can I edit the background?', answer: 'The tool can replace a plain edge background with white. The State Department says submitted photos should be unedited, so check that rule before you use an edited file.' },
      { question: 'Is the photo uploaded?', answer: 'No. The crop runs in your browser.' },
    ],
    related: [
      { path: '/passport-photo-maker', label: 'Passport photo maker' },
      { path: '/india-passport-photo', label: 'India passport photo' },
      { path: '/image-resizer-kb', label: 'Resize image in KB' },
      { path: '/image-to-pdf', label: 'Image to PDF' },
    ],
  },
];

export function currentPassportPage(pathname: string): PassportPage | null {
  const path = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;
  return PASSPORT_PAGES.find((page) => page.path === path) ?? null;
}
