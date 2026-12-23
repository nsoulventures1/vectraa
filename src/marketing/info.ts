export type InfoPage = {
  path: '/privacy' | '/about';
  title: string;
  description: string;
  eyebrow: string;
  heading: string;
  lead: string;
  lastmod: string;
  sections: Array<{ heading: string; paragraphs: string[] }>;
};

export const INFO_PAGES: InfoPage[] = [
  {
    path: '/privacy',
    title: 'Privacy Policy | Vectraa',
    description: 'Uploaded images never leave your browser. Simple letter marks, symbols, common objects, animals, and simple scenes are drawn on your device. Other descriptions are sent only to draw an image, and Vectraa does not store them.',
    eyebrow: 'PRIVACY POLICY',
    heading: 'Your images never leave the browser.',
    lead: 'Vectraa traces pictures into SVG on your device. An image you upload is never sent. Simple letter marks, symbols, common objects, animals, and simple scenes are drawn on your device. Other descriptions are sent only to draw an image, and they are not stored.',
    lastmod: '2026-12-14',
    sections: [
      {
        heading: 'What stays on your device',
        paragraphs: [
          'The JPG, PNG or WebP you open is decoded and traced in your browser. Vectraa does not receive that image, and it does not receive the SVG. Closing the tab discards the picture from the converter.',
          'SVG to PNG, SVG to PDF, the SVG viewer and editor, and the SVG compressor also run in your browser. An SVG you open for those tools is not uploaded.',
          'The photo and signature KB resizer also runs in your browser. A photo you open there is not uploaded.',
          'SVG to DXF and PNG to DXF also run in your browser. An SVG or image you open for those tools is not uploaded.',
          'HEIC to JPG and HEIC to PNG also run in your browser. A photo you open there is not uploaded. The HEIC decoder is served from Vectraa as a separate LGPL-3.0 file.',
          'Image to PDF, JPG to PDF and PNG to PDF also run in your browser. An image you open there is not uploaded.',
          'The passport photo maker also runs in your browser. A photo you open there is not uploaded.',
          'Conversion does not require an account, and the downloaded SVG has no watermark.',
        ],
      },
      {
        heading: 'When you describe a picture',
        paragraphs: [
          'Simple letter marks, symbols, common objects, animals, and simple scenes, such as a letter inside a circle, are drawn on your device and are not sent. Other Describe what you want requests send the words you type to Vectraa. Those words are used to draw an image, then the image comes back to your browser and is traced on your device. Vectraa does not store the description, the drawing, or the SVG, and it does not write the description to a log.',
          'This is separate from uploading a picture. An image you upload is never sent. The network address of a describe request is used only to apply a short limit on how many drawings that network can ask for.',
        ],
      },
      {
        heading: 'What a page view can still include',
        paragraphs: [
          'Like most websites, the network that hosts Vectraa can see that your browser requested a page. Cloudflare Web Analytics, when it is turned on for vectraa.com, records a page view. That measurement does not include your image, your description, or your SVG.',
        ],
      },
      {
        heading: 'History stored in this browser',
        paragraphs: [
          'After a successful conversion, Vectraa can save a short note on this device: the file name, the time, the preset, and quality figures. That note does not include the image or the SVG.',
          'Clear it from the workspace on the converter, or clear this site’s data in your browser. The note stays on that device until you do.',
        ],
      },
      {
        heading: 'Accounts and cookies',
        paragraphs: [
          'The public converter does not ask you to sign in and does not set an advertising cookie. If an optional account is added later, this page will describe it before it is turned on.',
        ],
      },
    ],
  },
  {
    path: '/about',
    title: 'About Vectraa — Private Image to SVG Converter',
    description: 'Vectraa is a free, private, in-browser converter that turns JPG, PNG and WebP artwork into genuine SVG paths. Your image is never uploaded.',
    eyebrow: 'ABOUT VECTRAA',
    heading: 'Vectraa converts images to vectors, privately.',
    lead: 'Vectraa (vectraa.com) turns JPG, PNG and WebP artwork — including a photo of a logo, stamp or signature — into real SVG paths, free, in your browser.',
    lastmod: '2026-12-14',
    sections: [
      {
        heading: 'What you can convert',
        paragraphs: [
          'Logos, icons, line art, signatures and other simple artwork are the strongest fits. Vectraa compares the original with the vector so you can inspect edges before you download.',
          'The file you download is SVG geometry. It is not your photo wrapped inside an SVG.',
        ],
      },
      {
        heading: 'Why it stays in the browser',
        paragraphs: [
          'Tracing runs on your device. Your image is never uploaded. Vectraa does not require an account and does not add a watermark.',
          'If you describe a picture instead of uploading one, simple letter marks, symbols, common objects, animals, and simple scenes are drawn on your device. Other descriptions are sent only to draw the image. The trace still runs on your device.',
          'You can read the plain-language version of that promise on the privacy policy.',
        ],
      },
      {
        heading: 'Where to start',
        paragraphs: [
          'Open the converter and drop in a PNG, JPG or WebP. After you have an SVG, you can convert it to PNG or PDF, view and edit the markup, or compress the file. Guides cover converting a logo, choosing PNG or SVG for print, preparing a file for Cricut or laser cutting, and reducing SVG nodes after a trace.',
        ],
      },
    ],
  },
];

export function currentInfoPage(pathname: string): InfoPage | null {
  const normalized = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;
  return INFO_PAGES.find((page) => page.path === normalized) ?? null;
}
