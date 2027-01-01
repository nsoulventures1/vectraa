import { describe, expect, it } from 'vitest';
import { INFO_PAGES } from './info';
import { LANDING_PAGES, currentLandingPage, inlineLinkSegments } from './landing';
import { AFFILIATE_DISCLOSURE, AMAZON_ASSOCIATE_TAG, CREATIVE_FABRICA_URL, GUIDE_PAGES, currentGuidePage } from './guides';
import { currentSvgToolPage, SVG_TOOL_PAGES } from './tools';

describe('SEO landing pages', () => {
  it('defines unique paths, titles and descriptions', () => {
    expect(new Set(LANDING_PAGES.map((page) => page.path)).size).toBe(LANDING_PAGES.length);
    expect(new Set(LANDING_PAGES.map((page) => page.title)).size).toBe(LANDING_PAGES.length);
    for (const page of LANDING_PAGES) {
      expect(page.title).toContain('Vectraa');
      expect(page.description.length).toBeGreaterThan(80);
      expect(page.benefits).toHaveLength(3);
    }
    for (const path of ['/signature-to-svg', '/png-to-svg-for-cricut', '/image-to-vector', '/png-to-svg-no-upload', '/convert-logo-to-svg', '/stamp-to-svg', '/photo-of-logo-to-svg', '/jpg-to-vector', '/whatsapp-logo-to-svg', '/company-stamp-vector-for-invoices', '/vs/vectorizer-ai-alternative']) {
      expect(LANDING_PAGES.some((page) => page.path === path)).toBe(true);
    }
  });

  it('normalizes trailing slashes', () => {
    expect(currentLandingPage('/png-to-svg/')?.path).toBe('/png-to-svg');
    expect(currentLandingPage('/unknown')).toBeNull();
  });

  it('uses the requested titles, descriptions, headings and leads on the format landers', () => {
    const allowed = new Set([
      '/',
      ...LANDING_PAGES.map((page) => page.path),
      ...GUIDE_PAGES.map((page) => page.path),
      ...INFO_PAGES.map((page) => page.path),
      ...SVG_TOOL_PAGES.map((page) => page.path),
      '/image-resizer-kb',
      '/resize-image-to-20kb',
      '/resize-image-to-50kb',
      '/resize-image-to-100kb',
      '/resize-signature-20kb',
      '/svg-to-dxf',
      '/png-to-dxf',
      '/heic-to-jpg',
      '/heic-to-png',
      '/image-to-pdf',
      '/jpg-to-pdf',
      '/png-to-pdf',
      '/passport-photo-maker',
      '/india-passport-photo',
      '/us-passport-photo',
    ]);
    const expected = [
      {
        path: '/image-to-svg',
        title: 'Image to SVG Converter — Free Picture to SVG, No Upload | Vectraa',
        description: 'Free image to SVG and vector image converter that runs in your browser. Vectraa traces JPG, PNG and WebP into real SVG paths — no upload, no account and no watermark.',
        eyebrow: 'FREE IMAGE TO SVG CONVERTER',
        heading: 'Image to SVG — a free vector image converter.',
        lead: 'Convert an image to SVG or a vector in your browser, for free. Vectraa is an image-to-vector converter that traces JPG, PNG and WebP into genuine SVG paths. Your file is not uploaded, and the download has no watermark.',
        links: 'Need a specific format? Try the [JPG to SVG](/jpg-to-svg), [PNG to SVG](/png-to-svg) or [WebP to SVG](/webp-to-svg) converter, or read the guides on [converting a logo](/guides/convert-logo-to-svg) and [reducing SVG nodes](/guides/reduce-svg-nodes).',
      },
      {
        path: '/jpg-to-svg',
        title: 'JPG to SVG Converter — Free JPG to Vector Online | Vectraa',
        description: 'Free JPG to SVG converter. Vectraa traces JPEG images, including phone photos, into editable SVG vector paths with no upload, no account and no watermark.',
        eyebrow: 'FREE JPG TO VECTOR CONVERTER',
        heading: 'JPG to vector converter.',
        lead: 'Convert a JPG or JPEG to a vector SVG online, in your browser. This free JPG to vector converter never uploads your image and does not add a watermark.',
        links: 'For other formats, use the [image to SVG](/image-to-svg) or [PNG to SVG](/png-to-svg) converter. If the JPG is a logo, see [how to convert a logo to SVG](/guides/convert-logo-to-svg).',
      },
      {
        path: '/webp-to-svg',
        title: 'WebP to SVG Converter — Free WebP to Vector, No Upload | Vectraa',
        description: 'Convert WebP to SVG online, free in your browser. Vectraa traces WebP graphics into scalable SVG paths with no upload, no account and no watermark.',
        eyebrow: 'FREE WEBP TO SVG CONVERTER',
        heading: 'WebP to SVG converter.',
        lead: 'Convert WebP to SVG in your browser, for free. The image stays on your device — no upload and no watermark on the download.',
        links: 'You can also convert a [PNG](/png-to-svg), [JPG](/jpg-to-svg) or any [image to SVG](/image-to-svg). After tracing, [reduce SVG nodes](/guides/reduce-svg-nodes) if the file is too complex.',
      },
      {
        path: '/png-to-svg',
        title: 'PNG to SVG Converter — Free, No Upload | Vectraa',
        description: 'Convert PNG to SVG online, free in your browser. Vectraa traces transparent PNG artwork into genuine SVG paths with no upload, no account and no watermark.',
        eyebrow: 'FREE PNG TO SVG CONVERTER',
        heading: 'PNG to SVG converter.',
        lead: 'Convert a PNG to SVG in your browser, for free. Transparency is preserved, the file is not uploaded, and the download has no watermark.',
        links: 'Using the SVG for print or cutting? Read [PNG vs SVG for printing](/guides/png-vs-svg-for-printing) and [how to prepare an SVG for Cricut and laser cutting](/guides/prepare-svg-for-cricut-laser-cutting), or try [PNG to SVG for Cricut](/png-to-svg-for-cricut).',
      },
    ];
    for (const copy of expected) {
      const page = LANDING_PAGES.find((item) => item.path === copy.path);
      expect(page).toMatchObject(copy);
      const written = [...copy.links.matchAll(/\[([^[\]]+)\]\((\/[^)\s]*)\)/g)].map((match) => match[2]);
      const rendered = inlineLinkSegments(copy.links).filter((segment) => segment.href).map((segment) => segment.href);
      expect(rendered).toEqual(written);
      expect(inlineLinkSegments(copy.links).map((segment) => segment.text).join('')).toBe(copy.links.replace(/\[([^[\]]+)\]\((\/[^)\s]*)\)/g, '$1'));
      for (const href of written) expect(allowed.has(href), href).toBe(true);
    }
  });
});

describe('messy-photo landing pages', () => {
  it('gives every converter a related block, a guide, and its own lastmod', () => {
    const guides = new Set(GUIDE_PAGES.map((page) => page.path));
    const landings = new Set(LANDING_PAGES.map((page) => page.path));
    for (const page of LANDING_PAGES) {
      expect(page.related.length, page.path).toBeGreaterThanOrEqual(3);
      expect(page.related.length, page.path).toBeLessThanOrEqual(4);
      expect(guides.has(page.guide.path), page.guide.path).toBe(true);
      expect(page.lastmod).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      for (const link of page.related) {
        expect(landings.has(link.path), link.path).toBe(true);
        expect(link.path).not.toBe(page.path);
      }
    }
  });

  it('publishes original stamp and photo-of-logo pages', () => {
    const stamp = LANDING_PAGES.find((page) => page.path === '/stamp-to-svg');
    const photo = LANDING_PAGES.find((page) => page.path === '/photo-of-logo-to-svg');
    expect(stamp?.heading).toBe('Company stamp and seal to SVG.');
    expect(stamp?.title).toContain('Vectraa');
    expect(stamp?.description.length).toBeGreaterThan(80);
    expect(stamp?.sections?.length).toBeGreaterThanOrEqual(3);
    expect(stamp?.faqs?.length).toBeGreaterThanOrEqual(3);
    expect(stamp?.limits?.some((limit) => /entitled/i.test(limit))).toBe(true);
    expect(stamp?.example).toMatchObject({ beforeSrc: '/examples/nsoul-stamp.png', afterSrc: '/examples/nsoul-stamp.svg' });
    expect(photo?.title).toBe('Convert a Photo or WhatsApp Logo to SVG | Vectraa');
    expect(photo?.heading).toBe('Convert a photo or WhatsApp image of a logo to SVG.');
    expect(photo?.description.length).toBeGreaterThan(80);
    expect(photo?.sections?.some((section) => section.paragraphs.join(' ').includes('vector health score'))).toBe(true);
    expect(photo?.faqs?.length).toBeGreaterThanOrEqual(3);
    expect(photo?.limits?.length).toBeGreaterThanOrEqual(3);
    const vector = LANDING_PAGES.find((page) => page.path === '/image-to-vector');
    expect(vector?.title).toBe('Image to Vector Converter — Free Vector Art Online | Vectraa');
    expect(vector?.heading).toBe('Convert image to vector art.');
  });
});

describe('wave 2 landing pages', () => {
  const paths = ['/jpg-to-vector', '/whatsapp-logo-to-svg', '/company-stamp-vector-for-invoices', '/vs/vectorizer-ai-alternative'];

  it('gives each page its own intent, a short description, a real example and answered FAQs', () => {
    const guides = new Set(GUIDE_PAGES.map((page) => page.path));
    const headings = LANDING_PAGES.map((page) => page.heading);
    expect(new Set(headings).size).toBe(headings.length);
    for (const path of paths) {
      const page = LANDING_PAGES.find((item) => item.path === path);
      expect(page, path).toBeTruthy();
      expect(page!.description.length).toBeGreaterThanOrEqual(140);
      expect(page!.description.length).toBeLessThanOrEqual(160);
      expect(page!.lastmod).toBe('2026-12-29');
      expect(guides.has(page!.guide.path)).toBe(true);
      expect(page!.example?.beforeSrc).toMatch(/^\/examples\//);
      expect(page!.example?.afterSrc.endsWith('.svg')).toBe(true);
      expect(page!.faqs?.length).toBeGreaterThanOrEqual(4);
      expect(page!.sections?.length).toBeGreaterThanOrEqual(3);
      const visible = [
        page!.heading,
        page!.lead,
        page!.intro,
        ...page!.benefits.map((benefit) => `${benefit.title} ${benefit.body}`),
        ...(page!.sections ?? []).flatMap((section) => [section.heading, ...section.paragraphs, ...(section.tips ?? [])]),
        page!.example?.caption ?? '',
        ...(page!.limits ?? []),
        ...(page!.faqs ?? []).flatMap((faq) => [faq.question, faq.answer]),
      ].join('\n');
      for (const faq of page!.faqs ?? []) {
        expect(visible).toContain(faq.question);
        expect(visible).toContain(faq.answer);
      }
    }

    const jpg = LANDING_PAGES.find((page) => page.path === '/jpg-to-vector');
    const jpgSvg = LANDING_PAGES.find((page) => page.path === '/jpg-to-svg');
    expect(jpg?.heading).toBe('From JPG to vector, free.');
    expect(jpg?.heading).not.toBe(jpgSvg?.heading);
    expect(jpg?.example).toMatchObject({ beforeSrc: '/examples/jpg-logo.jpg', afterSrc: '/examples/jpg-logo.svg', width: 1080, height: 660 });
    expect(`${jpg?.lead} ${jpg?.sections?.map((section) => section.paragraphs.join(' ')).join(' ')}`).toMatch(/EPS/);
    expect(`${jpg?.lead} ${jpg?.sections?.map((section) => section.paragraphs.join(' ')).join(' ')}`).toMatch(/PDF/);
    expect(jpg?.limits?.join(' ')).toMatch(/does not export EPS/);

    const whatsapp = LANDING_PAGES.find((page) => page.path === '/whatsapp-logo-to-svg');
    expect(whatsapp?.heading).toBe('WhatsApp logo to SVG.');
    expect(whatsapp?.links).toContain('](/photo-of-logo-to-svg)');
    expect(whatsapp?.example).toMatchObject({ beforeSrc: '/examples/whatsapp-logo.jpg', afterSrc: '/examples/whatsapp-logo.svg' });
    expect(`${whatsapp?.intro} ${whatsapp?.sections?.map((section) => section.paragraphs.join(' ')).join(' ')}`).toMatch(/compression artefacts/i);

    const invoice = LANDING_PAGES.find((page) => page.path === '/company-stamp-vector-for-invoices');
    expect(invoice?.heading).toBe('Company stamp vector for invoices.');
    expect(invoice?.example).toMatchObject({ beforeSrc: '/examples/nsoul-stamp.png', afterSrc: '/examples/nsoul-stamp.svg' });
    const invoiceCopy = `${invoice?.lead} ${(invoice?.limits ?? []).join(' ')} ${(invoice?.faqs ?? []).map((faq) => faq.answer).join(' ')}`;
    expect(invoiceCopy).toMatch(/visual mark/);
    expect(invoiceCopy).toMatch(/GeM/);
    expect(invoiceCopy).toMatch(/GST/);
    expect(invoiceCopy).toMatch(/entitled to use/);

    const comparison = LANDING_PAGES.find((page) => page.path === '/vs/vectorizer-ai-alternative');
    const comparisonCopy = `${comparison?.lead} ${(comparison?.sections ?? []).map((section) => section.paragraphs.join(' ')).join(' ')} ${(comparison?.limits ?? []).join(' ')}`;
    expect(comparisonCopy).toMatch(/\$9\.99/);
    expect(comparisonCopy).toMatch(/13 December 2026/);
    expect(comparisonCopy).toMatch(/no conversion API/i);
    expect(comparisonCopy).toMatch(/does not rank quality/);
    expect(comparisonCopy).not.toMatch(/better quality|higher quality|more accurate than Vectorizer/i);
    expect(comparison?.example?.caption).toMatch(/not a result from Vectorizer\.AI/);
  });
});

describe('search-focused guides', () => {
  it('defines unique, substantial pages with relevant converter links', () => {
    expect(new Set(GUIDE_PAGES.map((page) => page.path)).size).toBe(GUIDE_PAGES.length);
    expect(GUIDE_PAGES).toHaveLength(11);
    for (const page of GUIDE_PAGES) {
      expect(page.path.startsWith('/guides/')).toBe(true);
      expect(page.description.length).toBeGreaterThan(100);
      expect(page.title).toContain('Vectraa');
      expect(page.sections.length).toBeGreaterThanOrEqual(4);
      expect(page.faqs.length).toBeGreaterThanOrEqual(3);
      expect(page.relatedConverters.length).toBeGreaterThanOrEqual(2);
      expect(page.relatedConverters.length).toBeLessThanOrEqual(3);
      for (const converter of page.relatedConverters) {
        expect(LANDING_PAGES.some((landing) => landing.path === converter.path), converter.path).toBe(true);
      }
      expect(page.tools.length).toBeGreaterThanOrEqual(3);
      expect(page.tools.length).toBeLessThanOrEqual(4);
      const fabrica = page.tools.filter((tool) => tool.href.startsWith('https://www.creativefabrica.com/'));
      expect(fabrica.length).toBeLessThanOrEqual(2);
      for (const tool of page.tools) {
        expect(tool.name.length).toBeGreaterThan(2);
        expect(tool.reason.length).toBeGreaterThan(20);
        expect(tool.reason.length).toBeLessThan(180);
        const url = new URL(tool.href);
        expect(url.protocol).toBe('https:');
        expect(tool.href).not.toMatch(/\/dp\/|\/gp\/product\//);
        if (url.hostname === 'www.amazon.in') {
          expect(url.pathname).toBe('/s');
          expect(url.searchParams.get('tag')).toBe(AMAZON_ASSOCIATE_TAG);
          expect(url.searchParams.get('k')?.length).toBeGreaterThan(0);
        } else {
          expect(tool.href).toBe(CREATIVE_FABRICA_URL);
        }
      }
    }
  });

  it('uses the required affiliate disclosure and one Creative Fabrica link per guide', () => {
    expect(AFFILIATE_DISCLOSURE).toBe('Some links here are affiliate links. If you buy through them, Vectraa may earn a small commission at no extra cost to you. As an Amazon Associate I earn from qualifying purchases.');
    expect(GUIDE_PAGES.every((page) => page.tools.filter((tool) => tool.href === CREATIVE_FABRICA_URL).length === 1)).toBe(true);
  });

  it('normalizes guide trailing slashes', () => {
    expect(currentGuidePage('/guides/convert-logo-to-svg/')?.path).toBe('/guides/convert-logo-to-svg');
    expect(currentGuidePage('/guides/unknown')).toBeNull();
  });
});

describe('SVG toolkit pages', () => {
  it('gives each tool a unique crawlable page with FAQs', () => {
    expect(SVG_TOOL_PAGES).toHaveLength(4);
    expect(new Set(SVG_TOOL_PAGES.map((page) => page.path)).size).toBe(4);
    expect(new Set(SVG_TOOL_PAGES.map((page) => page.title)).size).toBe(4);
    for (const page of SVG_TOOL_PAGES) {
      expect(page.title).toContain('Vectraa');
      expect(page.description.length).toBeGreaterThan(80);
      expect(page.faqs.length).toBeGreaterThanOrEqual(4);
      expect(page.lastmod).toBe('2026-12-29');
    }
    expect(currentSvgToolPage('/svg-to-png/')?.path).toBe('/svg-to-png');
    expect(currentSvgToolPage('/unknown')).toBeNull();
  });
});
