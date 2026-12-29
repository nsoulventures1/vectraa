export type HowToStep = { name: string; text: string };

type HowTo = { heading: string; steps: HowToStep[]; note: string };

const VECTORIZE: HowTo = {
  heading: 'How to convert an image to SVG',
  steps: [
    { name: 'Open your image', text: 'Drop a JPG, PNG or WebP onto the converter, or choose a file. The image stays in your browser and is never uploaded.' },
    { name: 'Let Vectraa trace it', text: 'Vectraa checks the colours, edges and transparency, tries more than one tracing workflow, and keeps the cleanest SVG paths.' },
    { name: 'Inspect the result', text: 'Compare the original with the SVG, zoom in on edges, and read the vector health score to see how clean the paths are.' },
    { name: 'Download the SVG', text: 'Download the SVG and open it in a browser, design app, cutter or sign software. There is no account and no watermark.' },
  ],
  note: 'Logos, stamps, signatures, line art and flat illustrations trace best. A detailed photograph usually becomes thousands of shapes, so it is often better left as a JPG.',
};

const HOW_TO: Record<string, HowTo> = {
  '/svg-to-png': {
    heading: 'How to convert SVG to PNG',
    steps: [
      { name: 'Open the SVG', text: 'Drop an SVG onto the page, open a file, or paste the SVG markup.' },
      { name: 'Choose the PNG size', text: 'Keep the SVG size, pick 2×, 3× or 4× for sharp screens, or type a custom width and height in pixels.' },
      { name: 'Pick a background', text: 'Keep transparency, or fill the background with white, black or another colour if the next app turns transparency black.' },
      { name: 'Download the PNG', text: 'Check the preview, then download the PNG. The SVG is painted on your device and is not uploaded.' },
    ],
    note: 'Text in the SVG is drawn with fonts installed on your device. If a named font is missing, the browser uses a substitute.',
  },
  '/svg-to-pdf': {
    heading: 'How to convert SVG to PDF',
    steps: [
      { name: 'Open the SVG', text: 'Drop an SVG onto the page, open a file, or paste the SVG markup.' },
      { name: 'Set the page size', text: 'Use the suggested size or type the width and height you need for the one-page PDF.' },
      { name: 'Pick a background', text: 'Keep the background white for printing, or choose another colour.' },
      { name: 'Download the PDF', text: 'Check the preview and download the PDF. The SVG stays in your browser.' },
    ],
    note: 'The PDF is one page that holds a picture of the SVG. If a printer needs editable vector paths in the PDF, open the SVG in a design app and export PDF there.',
  },
  '/svg-editor': {
    heading: 'How to view and edit an SVG',
    steps: [
      { name: 'Open the SVG', text: 'Drop an SVG onto the page, open a file, or paste the SVG markup.' },
      { name: 'Edit the code or colours', text: 'Change the markup, fill colours, width and height, and watch the live preview update.' },
      { name: 'Check the preview', text: 'Look at the preview to confirm the shapes, colours and size are right.' },
      { name: 'Download the SVG', text: 'Download the edited SVG. Scripts and remote links are removed before the preview is drawn.' },
    ],
    note: 'Keep a copy of the original file before you edit, so you can go back if a change breaks the drawing.',
  },
  '/svg-compressor': {
    heading: 'How to compress an SVG',
    steps: [
      { name: 'Open the SVG', text: 'Drop an SVG onto the page, open a file, or paste the SVG markup.' },
      { name: 'Compress it', text: 'Vectraa removes editor metadata, comments and extra whitespace, and shortens long numbers in the paths.' },
      { name: 'Compare the sizes', text: 'Check the before and after file size and look at the preview to confirm the drawing looks the same.' },
      { name: 'Download the smaller SVG', text: 'Download the optimized SVG. The file is processed on your device.' },
    ],
    note: 'Compression does not redraw the artwork. If the SVG has too many nodes because of a noisy trace, simplify the trace first.',
  },
  '/svg-to-dxf': {
    heading: 'How to convert SVG to DXF',
    steps: [
      { name: 'Open the SVG', text: 'Drop an SVG onto the page or open a file.' },
      { name: 'Set the units and size', text: 'Choose millimetres or inches and set the output size your cutter expects.' },
      { name: 'Check the curves', text: 'Curves are flattened into short lines. Look at the preview for gaps or shapes that should be closed.' },
      { name: 'Download the DXF', text: 'Download the R12 DXF and import it into your laser, CNC or cutting software.' },
    ],
    note: 'Convert text to paths in your design app before export, because DXF from this tool follows shapes, not live text.',
  },
  '/png-to-dxf': {
    heading: 'How to convert PNG to DXF',
    steps: [
      { name: 'Open the image', text: 'Drop a PNG, JPG or WebP onto the page. Simple, high-contrast artwork works best.' },
      { name: 'Trace it to paths', text: 'Vectraa traces the image into SVG paths in your browser.' },
      { name: 'Set the units and size', text: 'Choose millimetres or inches and set the output size for your machine.' },
      { name: 'Download the DXF', text: 'Download the R12 DXF and check it in your cutting software before you cut.' },
    ],
    note: 'Photos with many colours make messy cut lines. Use a clean logo, outline or silhouette.',
  },
  '/heic-to-jpg': {
    heading: 'How to convert HEIC to JPG',
    steps: [
      { name: 'Add your HEIC photos', text: 'Drop one iPhone HEIC photo or a batch onto the page.' },
      { name: 'Choose the JPG quality', text: 'Pick a JPEG quality. Higher quality keeps more detail and makes a larger file.' },
      { name: 'Convert', text: 'Vectraa decodes each HEIC photo on your device and saves it as JPG.' },
      { name: 'Download', text: 'Download one JPG, or a ZIP when you converted several photos.' },
    ],
    note: 'The original HEIC files stay on your device unchanged.',
  },
  '/heic-to-png': {
    heading: 'How to convert HEIC to PNG',
    steps: [
      { name: 'Add your HEIC photos', text: 'Drop one iPhone HEIC photo or a batch onto the page.' },
      { name: 'Convert', text: 'Vectraa decodes each HEIC photo on your device and saves it as PNG.' },
      { name: 'Check the result', text: 'PNG keeps sharp edges and text, which helps with screenshots.' },
      { name: 'Download', text: 'Download one PNG, or a ZIP when you converted several photos.' },
    ],
    note: 'PNG files are often larger than JPG. Choose HEIC to JPG if a form has a file size limit.',
  },
  '/image-to-pdf': {
    heading: 'How to convert images to PDF',
    steps: [
      { name: 'Add your images', text: 'Drop JPG or PNG images onto the page. You can add several at once.' },
      { name: 'Put them in order', text: 'Drag the rows so the pages appear in the order you want.' },
      { name: 'Choose the page setup', text: 'Pick A4, Letter or fit to the image, then set margins and orientation.' },
      { name: 'Download the PDF', text: 'Download one PDF that holds all the images, one per page.' },
    ],
    note: 'A transparent PNG is placed on a white page. Images keep their proportions and are not stretched.',
  },
  '/passport-photo-maker': {
    heading: 'How to make a passport photo',
    steps: [
      { name: 'Add a portrait photo', text: 'Drop a JPG, PNG or WebP portrait onto the page.' },
      { name: 'Choose the size', text: 'Pick the size for your country, such as India 35×45 mm or US 2×2 inches.' },
      { name: 'Place the face', text: 'Drag and zoom the photo until the face sits inside the frame guides.' },
      { name: 'Download or print', text: 'Download the photo, or download a 4×6 inch sheet with several copies for printing.' },
    ],
    note: 'Check the official photo rules for your application. Some countries do not accept digitally altered photos.',
  },
  '/image-resizer-kb': {
    heading: 'How to resize an image in KB',
    steps: [
      { name: 'Add the photo or signature', text: 'Drop a JPG, PNG or WebP photo or signature onto the page.' },
      { name: 'Set the KB target', text: 'Type the maximum KB size the form allows, or pick a preset.' },
      { name: 'Set pixels if needed', text: 'If the form also asks for a pixel or centimetre size, enter it. Otherwise leave it blank.' },
      { name: 'Download the JPG', text: 'Vectraa lowers quality and size until the file is at or just under the target. Download the JPG.' },
    ],
    note: 'Always check the latest notice for your form, because KB and pixel limits can change.',
  },
};

HOW_TO['/jpg-to-pdf'] = { ...HOW_TO['/image-to-pdf'], heading: 'How to convert JPG to PDF' };
HOW_TO['/png-to-pdf'] = { ...HOW_TO['/image-to-pdf'], heading: 'How to convert PNG to PDF' };
HOW_TO['/india-passport-photo'] = { ...HOW_TO['/passport-photo-maker'], heading: 'How to make an India passport photo' };
HOW_TO['/us-passport-photo'] = { ...HOW_TO['/passport-photo-maker'], heading: 'How to make a US passport photo' };
for (const path of ['/resize-image-to-20kb', '/resize-image-to-50kb', '/resize-image-to-100kb', '/resize-signature-20kb']) {
  HOW_TO[path] = HOW_TO['/image-resizer-kb'];
}

const VECTOR_PATHS = ['/', '/png-to-svg', '/jpg-to-svg', '/webp-to-svg', '/logo-vectorizer', '/image-to-svg', '/line-art-vectorizer', '/signature-to-svg', '/png-to-svg-for-cricut', '/image-to-vector', '/png-to-svg-no-upload', '/convert-logo-to-svg', '/stamp-to-svg', '/photo-of-logo-to-svg', '/jpg-to-vector', '/whatsapp-logo-to-svg', '/company-stamp-vector-for-invoices'];
for (const path of VECTOR_PATHS) HOW_TO[path] = VECTORIZE;

export function howToForPath(path: string): HowTo | undefined {
  return HOW_TO[path];
}
