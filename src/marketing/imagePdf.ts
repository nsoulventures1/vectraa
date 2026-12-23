import type { Faq } from './faq';

export type ImagePdfPage = {
  path: '/image-to-pdf' | '/jpg-to-pdf' | '/png-to-pdf';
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

export const IMAGE_PDF_LASTMOD = '2026-12-23';

const sharedFaqs: Faq[] = [
  { question: 'Can I put several images in one PDF?', answer: 'Yes. Add JPG or PNG files, drag them into order, and download one PDF.' },
  { question: 'Which page sizes are available?', answer: 'A4, US Letter, or Fit, which makes each page the size of that image. You can also choose portrait, landscape, or automatic orientation, and a margin.' },
  { question: 'Are the images uploaded?', answer: 'No. The PDF is built in your browser.' },
];

export const IMAGE_PDF_PAGES: ImagePdfPage[] = [
  {
    path: '/image-to-pdf',
    title: 'Image to PDF Converter — JPG and PNG to One PDF | Vectraa',
    description: 'Convert JPG and PNG images to one PDF in your browser. Reorder pages, choose A4, Letter or fit, set margins and orientation. Images are not uploaded.',
    eyebrow: 'IMAGE TO PDF',
    heading: 'Image to PDF converter.',
    lead: 'Turn JPG and PNG images into one PDF on this device. Reorder the pages, choose A4, Letter or fit, and set the margin and orientation. The images are not uploaded.',
    intro: 'Use this when a form, email or printer wants one PDF instead of a folder of photos. Each image becomes one page, in the order you set.',
    lastmod: IMAGE_PDF_LASTMOD,
    benefits: [
      { title: 'One PDF', body: 'Several images become one file. Drag a row, or use the move buttons, to change the page order.' },
      { title: 'Page size and margin', body: 'A4 and Letter fit the image inside the page. Fit makes the page match the image. Margins are in millimetres.' },
      { title: 'Stays on the device', body: 'The PDF is written in the browser. There is no upload and no daily cap.' },
    ],
    sections: [
      {
        heading: 'JPG and PNG on the same PDF',
        paragraphs: [
          'You can mix JPG and PNG files. A transparent PNG is placed on a white page, because a PDF page needs a solid background for this tool.',
          'The image keeps its proportions. On A4 and Letter it is centred inside the margin. It is not stretched to fill the page.',
        ],
      },
    ],
    faqs: sharedFaqs,
    related: [
      { path: '/jpg-to-pdf', label: 'JPG to PDF' },
      { path: '/png-to-pdf', label: 'PNG to PDF' },
      { path: '/svg-to-pdf', label: 'SVG to PDF' },
      { path: '/heic-to-jpg', label: 'HEIC to JPG' },
    ],
  },
  {
    path: '/jpg-to-pdf',
    title: 'JPG to PDF Converter — Combine Photos into One PDF | Vectraa',
    description: 'Convert JPG to PDF in your browser. Combine photos into one PDF, reorder them, and choose A4, Letter or fit, margins and orientation. No upload.',
    eyebrow: 'JPG TO PDF',
    heading: 'JPG to PDF converter.',
    lead: 'Convert JPG photos to a PDF on this device. Add one photo or several, put them in order, and download one PDF. The photos are not uploaded.',
    intro: 'A JPG is easy to view, but many uploads ask for a PDF. This page writes that PDF from the photos you choose, including a batch in one file.',
    lastmod: IMAGE_PDF_LASTMOD,
    benefits: [
      { title: 'Photos in order', body: 'Add several JPGs and arrange them before you download. Each photo is one page.' },
      { title: 'Print sizes', body: 'Choose A4 or Letter for printing, or Fit when the page should match the photo.' },
      { title: 'No account', body: 'The conversion runs in the browser. You can download the PDF without signing in.' },
    ],
    sections: [
      {
        heading: 'When a JPG should become a PDF',
        paragraphs: [
          'Use a PDF when the other side wants one document, a fixed page size, or a file that prints the same way on different computers.',
          'PNG files work here too. The PNG to PDF page is the same tool with copy written for PNG.',
        ],
      },
    ],
    faqs: [
      { question: 'Can I convert one JPG?', answer: 'Yes. One photo becomes a one-page PDF.' },
      ...sharedFaqs.slice(1),
    ],
    related: [
      { path: '/image-to-pdf', label: 'Image to PDF' },
      { path: '/png-to-pdf', label: 'PNG to PDF' },
      { path: '/jpg-to-svg', label: 'JPG to SVG' },
      { path: '/heic-to-jpg', label: 'HEIC to JPG' },
    ],
  },
  {
    path: '/png-to-pdf',
    title: 'PNG to PDF Converter — PNG Images to One PDF | Vectraa',
    description: 'Convert PNG to PDF in your browser. Combine PNG images into one PDF, reorder pages, and choose A4, Letter or fit, margins and orientation. No upload.',
    eyebrow: 'PNG TO PDF',
    heading: 'PNG to PDF converter.',
    lead: 'Convert PNG images to a PDF on this device. Add screenshots, logos or scans, set the page order, and download one PDF. The images are not uploaded.',
    intro: 'PNG keeps sharp edges, which helps for screenshots and logos. This page places those images on PDF pages you can print or upload as one file.',
    lastmod: IMAGE_PDF_LASTMOD,
    benefits: [
      { title: 'Screenshots and logos', body: 'PNG is common for screenshots. Each image becomes a PDF page, in the order you choose.' },
      { title: 'White page behind transparency', body: 'A transparent PNG is placed on white, so the PDF page has a solid background.' },
      { title: 'Private conversion', body: 'The PDF is built on this device. Vectraa does not receive the PNG.' },
    ],
    sections: [
      {
        heading: 'PNG pages in a PDF',
        paragraphs: [
          'Fit keeps the page the same size as the PNG. A4 and Letter centre the image inside the margin, which is the usual choice for printing.',
          'JPG photos can go in the same PDF. The image to PDF page accepts both.',
        ],
      },
    ],
    faqs: [
      { question: 'What happens to a transparent PNG?', answer: 'Transparent areas are placed on white. The PDF page is not transparent.' },
      ...sharedFaqs.slice(0, 2),
      sharedFaqs[2],
    ],
    related: [
      { path: '/image-to-pdf', label: 'Image to PDF' },
      { path: '/jpg-to-pdf', label: 'JPG to PDF' },
      { path: '/png-to-svg', label: 'PNG to SVG' },
      { path: '/svg-to-pdf', label: 'SVG to PDF' },
    ],
  },
];

export function currentImagePdfPage(pathname: string): ImagePdfPage | null {
  const path = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;
  return IMAGE_PDF_PAGES.find((page) => page.path === path) ?? null;
}
