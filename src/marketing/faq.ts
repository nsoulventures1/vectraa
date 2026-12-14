export type Faq = {
  question: string;
  answer: string;
};

export const HOME_FAQS: Faq[] = [
  {
    question: 'Is the downloaded file a real vector?',
    answer: 'Yes. Vectraa exports SVG geometry made from vector paths rather than embedding your original raster image inside an SVG wrapper.',
  },
  {
    question: 'Does my image leave my browser?',
    answer: 'No. An image you upload is never sent. Vectraa traces JPG, PNG and WebP on your device, and the SVG stays there too. If you use Describe what you want, only the words you type are sent so Vectraa can draw an image. Those words are not stored, and the drawing is traced on your device as well.',
  },
  {
    question: 'What does Describe what you want send?',
    answer: 'Only the short description you type. Vectraa uses it to draw an image, then traces that image into SVG paths on your device. The description is not saved. An image you upload is never sent.',
  },
  {
    question: 'Can I use the SVG for printing or cutting?',
    answer: 'SVG is suitable for many print and cutting workflows. Always confirm final size, colors and machine settings with your printer, Cricut software or production vendor.',
  },
];
