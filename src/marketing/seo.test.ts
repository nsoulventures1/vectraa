import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { AFFILIATE_DISCLOSURE, GUIDE_PAGES } from './guides';
import { INFO_PAGES } from './info';
import { HOME_DESCRIPTION } from './metadata';
import { indexableRoutes, sitemapXml } from './routes';
import { buildPageSchema } from './schema';
import { NOT_FOUND_DOCUMENT, escapeHtml, renderedDocuments } from './staticDocument';

const ICON_LINKS = [
  '<link rel="icon" href="/favicon.ico" sizes="48x48" />',
  '<link rel="icon" href="/icon.svg" type="image/svg+xml" />',
  '<link rel="icon" type="image/png" sizes="96x96" href="/favicon-96x96.png" />',
  '<link rel="icon" type="image/png" sizes="192x192" href="/favicon-192x192.png" />',
];

function graphNode(graph: object[], type: string): Record<string, unknown> {
  const node = graph.find((entry) => {
    const kind = (entry as { '@type'?: string | string[] })['@type'];
    return kind === type || (Array.isArray(kind) && kind.includes(type));
  });
  expect(node, type).toBeTruthy();
  return node as Record<string, unknown>;
}

describe('indexable routes', () => {
  it('lists privacy, about and the new converters once each', () => {
    const paths = indexableRoutes().map((route) => route.path);
    expect(new Set(paths).size).toBe(paths.length);
    for (const path of ['/', '/privacy', '/about', '/signature-to-svg', '/png-to-svg-for-cricut', '/image-to-vector', '/png-to-svg-no-upload', '/convert-logo-to-svg', '/stamp-to-svg', '/photo-of-logo-to-svg', '/jpg-to-vector', '/whatsapp-logo-to-svg', '/company-stamp-vector-for-invoices', '/vs/vectorizer-ai-alternative', '/vs/convertio-svg-alternative', '/vs/svgconverter-alternative', '/svg-to-png', '/svg-to-pdf', '/svg-editor', '/svg-compressor', '/image-resizer-kb', '/resize-image-to-20kb', '/resize-image-to-50kb', '/resize-image-to-100kb', '/resize-signature-20kb', '/svg-to-dxf', '/png-to-dxf', '/heic-to-jpg', '/heic-to-png', '/image-to-pdf', '/jpg-to-pdf', '/png-to-pdf', '/passport-photo-maker', '/india-passport-photo', '/us-passport-photo']) {
      expect(paths).toContain(path);
    }
    expect(paths).not.toContain('/404');
  });

  it('uses each page’s own lastmod instead of one site-wide date', () => {
    const xml = sitemapXml();
    const routes = indexableRoutes();
    expect(xml).toContain('<lastmod>2026-12-01</lastmod>');
    expect(xml).toContain('<lastmod>2026-12-14</lastmod>');
    expect(xml).toContain('<lastmod>2026-12-29</lastmod>');
    expect(xml).toContain('<lastmod>2027-01-01</lastmod>');
    expect(xml).toContain('https://vectraa.com/jpg-to-vector');
    expect(xml).toContain('https://vectraa.com/whatsapp-logo-to-svg');
    expect(xml).toContain('https://vectraa.com/company-stamp-vector-for-invoices');
    expect(xml).toContain('https://vectraa.com/vs/vectorizer-ai-alternative');
    expect(xml).toContain('https://vectraa.com/stamp-to-svg');
    expect(xml).toContain('https://vectraa.com/photo-of-logo-to-svg');
    expect(xml).toContain('https://vectraa.com/privacy');
    expect(xml).toContain('https://vectraa.com/about');
    expect(xml).toContain('https://vectraa.com/svg-to-png');
    expect(xml).toContain('https://vectraa.com/svg-to-pdf');
    expect(xml).toContain('https://vectraa.com/svg-editor');
    expect(xml).toContain('https://vectraa.com/svg-compressor');
    expect(xml).toContain('https://vectraa.com/image-resizer-kb');
    expect(xml).toContain('https://vectraa.com/resize-signature-20kb');
    expect(xml).toContain('https://vectraa.com/svg-to-dxf');
    expect(xml).toContain('https://vectraa.com/png-to-dxf');
    expect(xml).toContain('https://vectraa.com/heic-to-jpg');
    expect(xml).toContain('https://vectraa.com/heic-to-png');
    expect(xml).toContain('https://vectraa.com/image-to-pdf');
    expect(xml).toContain('https://vectraa.com/jpg-to-pdf');
    expect(xml).toContain('https://vectraa.com/png-to-pdf');
    expect(xml).toContain('https://vectraa.com/passport-photo-maker');
    expect(xml).toContain('https://vectraa.com/india-passport-photo');
    expect(xml).toContain('https://vectraa.com/us-passport-photo');
    expect(xml).not.toContain('2026-10-05');
    expect(new Set(routes.map((route) => route.lastmod)).size).toBeGreaterThan(1);
    for (const route of routes) {
      expect(route.lastmod).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(xml).toContain(`<loc>https://vectraa.com${route.path === '/' ? '/' : route.path}</loc><lastmod>${route.lastmod}</lastmod>`);
    }
  });
});

describe('structured data', () => {
  it('describes the homepage as a web and software application with FAQs', () => {
    const home = renderedDocuments().find((page) => page.path === '/');
    const schema = buildPageSchema({
      kind: 'home',
      path: '/',
      title: home!.title,
      description: home!.description,
      heading: home!.heading,
      faqs: home!.faqs,
    });
    const serialized = JSON.stringify(schema);
    expect(serialized).toContain('SoftwareApplication');
    expect(serialized).toContain('WebApplication');
    expect(serialized).toContain('FAQPage');
    expect(serialized).toContain('Does my image leave my browser?');
    const parsed = JSON.parse(serialized) as { '@graph': object[] };
    expect(graphNode(parsed['@graph'], 'Organization')).toMatchObject({
      name: 'Vectraa',
      alternateName: ['vectraa.com', 'Vectraa SVG Converter'],
      url: 'https://vectraa.com/',
      logo: { '@type': 'ImageObject', url: 'https://vectraa.com/icon-512.png', width: 512, height: 512 },
    });
    expect(graphNode(parsed['@graph'], 'WebSite')).toMatchObject({
      name: 'Vectraa',
      alternateName: 'vectraa.com',
      url: 'https://vectraa.com/',
      publisher: { '@id': 'https://vectraa.com/#organization' },
    });
    expect(graphNode(parsed['@graph'], 'SoftwareApplication')).toMatchObject({
      publisher: { '@id': 'https://vectraa.com/#organization' },
    });
    expect(serialized).not.toContain('sameAs');
  });

  it('adds FAQPage structured data to guides', () => {
    const guide = renderedDocuments().find((page) => page.kind === 'guide');
    const schema = buildPageSchema({
      kind: 'guide',
      path: guide!.path,
      title: guide!.title,
      description: guide!.description,
      heading: guide!.heading,
      faqs: guide!.faqs,
      dateModified: '2026-11-22',
    });
    const serialized = JSON.stringify(schema);
    expect(serialized).toContain('FAQPage');
    expect(serialized).toContain('"@type":"Article"');
    expect(serialized).toContain('2026-11-22');
  });

  it('does not publish schema for a missing page', () => {
    expect(buildPageSchema({ kind: 'not-found', path: '/404', title: 'Missing', description: 'Missing' })).toBeNull();
  });
});

describe('prerendered HTML', () => {
  it('puts real copy in every public document', () => {
    for (const document of renderedDocuments()) {
      expect(document.title).toContain('Vectraa');
      expect(document.body).toContain('<h1>');
      expect(document.body).not.toContain('<div id="root"></div>');
    }
    const png = renderedDocuments().find((page) => page.path === '/png-to-svg');
    expect(png?.body).toContain('<h1>PNG to SVG converter.</h1>');
    expect(png?.body).toContain('href="/guides/png-vs-svg-for-printing"');
    expect(png?.body).toContain('href="/guides/prepare-svg-for-cricut-laser-cutting"');
    expect(png?.body).toContain('href="/png-to-svg-for-cricut"');
    expect(png?.body).toContain('Transparent artwork');
    const jpg = renderedDocuments().find((page) => page.path === '/jpg-to-svg');
    expect(jpg?.title).toBe('JPG to SVG Converter — Free JPG to Vector Online | Vectraa');
    expect(jpg?.body).toContain('<h1>JPG to vector converter.</h1>');
    expect(jpg?.body).toContain('href="/image-to-svg"');
    const webp = renderedDocuments().find((page) => page.path === '/webp-to-svg');
    expect(webp?.body).toContain('<h1>WebP to SVG converter.</h1>');
    expect(webp?.body).toContain('href="/guides/reduce-svg-nodes"');
    const image = renderedDocuments().find((page) => page.path === '/image-to-svg');
    expect(image?.body).toContain('<h1>Image to SVG — a free vector image converter.</h1>');
    expect(image?.description).toContain('no upload, no account and no watermark');
    const home = renderedDocuments().find((page) => page.path === '/');
    expect(home?.description).toBe(HOME_DESCRIPTION);
    expect(home?.description.startsWith('Free image to SVG converter that runs in your browser')).toBe(true);
    expect(home?.description.length).toBeLessThan(155);
    expect(home?.heading).toBe('Anything → Vector.');
    expect(home?.body).toContain('<h1>Anything <span>→</span> Vector.</h1>');
    expect(home?.body).not.toContain('class="heroLinks"');
    const guides = renderedDocuments().filter((page) => page.kind === 'guide');
    expect(guides).toHaveLength(11);
    for (const guide of guides) {
      const source = GUIDE_PAGES.find((page) => page.path === guide.path);
      const lastHeading = source!.sections[source!.sections.length - 1].heading;
      const toolsAt = guide.body.indexOf('class="guideTools"');
      const faqAt = guide.body.indexOf('class="guideFaq"');
      expect(guide.body.indexOf(lastHeading)).toBeLessThan(toolsAt);
      expect(toolsAt).toBeLessThan(faqAt);
      expect(guide.body).toContain(AFFILIATE_DISCLOSURE);
      expect(guide.body.indexOf(AFFILIATE_DISCLOSURE)).toBeLessThan(guide.body.indexOf('rel="sponsored nofollow noopener"'));
      expect(guide.body).toContain('target="_blank"');
      expect(guide.body).toContain('tag=vectraa-21');
      expect(guide.body).toContain('https://www.creativefabrica.com/ref/30517372/');
      expect(guide.body).not.toContain('/dp/');
      for (const converter of source!.relatedConverters) {
        expect(guide.body).toContain(`href="${converter.path}"`);
      }
    }
    for (const page of renderedDocuments()) {
      if (page.kind === 'guide') continue;
      expect(page.body).not.toContain('amazon.in');
      if (page.path === '/svg-to-dxf' || page.path === '/png-to-dxf') {
        expect(page.body).toContain('affiliateDisclosure');
        expect(page.body).toContain('https://www.creativefabrica.com/ref/30517372/');
        expect(page.body).toContain('rel="sponsored nofollow noopener"');
        continue;
      }
      expect(page.body).not.toContain('affiliateDisclosure');
      expect(page.body).not.toContain('creativefabrica.com');
    }
    const stamp = renderedDocuments().find((page) => page.path === '/stamp-to-svg');
    expect(stamp?.title).toContain('Vectraa');
    expect(stamp?.description.length).toBeGreaterThan(80);
    expect(stamp?.body).toContain('<h1>Company stamp and seal to SVG.</h1>');
    expect(stamp?.body).toContain('relatedConverters');
    expect(stamp?.body).toContain('src="/examples/nsoul-stamp.png"');
    expect(stamp?.body).toContain('src="/examples/nsoul-stamp.svg"');
    expect(stamp?.body).toContain('Honest limits');
    expect(stamp?.body).toContain('Drop your image here');
    const photo = renderedDocuments().find((page) => page.path === '/photo-of-logo-to-svg');
    expect(photo?.title).toBe('Convert a Photo or WhatsApp Logo to SVG | Vectraa');
    expect(photo?.description.length).toBeGreaterThan(80);
    expect(photo?.body).toContain('<h1>Convert a photo or WhatsApp image of a logo to SVG.</h1>');
    expect(photo?.body).toContain('vector health score');
    expect(photo?.body).toContain('href="/guides/convert-logo-to-svg"');
    expect(photo?.body).toContain('relatedConverters');
    const wave2 = [
      { path: '/jpg-to-vector', h1: 'From JPG to vector, free.', example: '/examples/jpg-logo.jpg' },
      { path: '/whatsapp-logo-to-svg', h1: 'WhatsApp logo to SVG.', example: '/examples/whatsapp-logo.jpg' },
      { path: '/company-stamp-vector-for-invoices', h1: 'Company stamp vector for invoices.', example: '/examples/nsoul-stamp.png' },
      { path: '/vs/vectorizer-ai-alternative', h1: 'A free Vectorizer.AI alternative.', example: '/examples/jpg-logo.svg' },
      { path: '/vs/convertio-svg-alternative', h1: 'A free Convertio alternative for SVG.', example: '/examples/jpg-logo.svg' },
      { path: '/vs/svgconverter-alternative', h1: 'A free SVGConverter alternative.', example: '/examples/jpg-logo.svg' },
    ];
    for (const expected of wave2) {
      const page = renderedDocuments().find((item) => item.path === expected.path);
      expect(page?.body).toContain(`<h1>${expected.h1}</h1>`);
      expect(page?.body.match(/<h1>/g)).toHaveLength(1);
      expect(page?.body).toContain('Related converters');
      expect(page?.body).toContain(expected.example);
      expect(page?.body).toContain('class="faqList"');
      const schema = buildPageSchema({
        kind: 'landing',
        path: page!.path,
        title: page!.title,
        description: page!.description,
        heading: page!.heading,
        faqs: page!.faqs,
      });
      const faq = (schema!['@graph'] as Array<{ '@type'?: string; mainEntity?: Array<{ name: string; acceptedAnswer: { text: string } }> }>).find((node) => node['@type'] === 'FAQPage');
      expect(faq?.mainEntity?.length).toBe(page!.faqs?.length);
      for (const item of faq?.mainEntity ?? []) {
        expect(page?.body).toContain(item.name);
        expect(page?.body).toContain(item.acceptedAnswer.text);
      }
    }
    for (const page of renderedDocuments()) {
      expect(page.body.toLowerCase()).not.toContain('basic conversion');
    }
    expect(home?.body).toContain('Your image is never uploaded.');
    const privacy = renderedDocuments().find((page) => page.path === '/privacy');
    expect(privacy?.body.toLowerCase()).toContain('never leave the browser');
    expect(INFO_PAGES).toHaveLength(2);
    for (const path of ['/svg-to-png', '/svg-to-pdf', '/svg-editor', '/svg-compressor']) {
      const tool = renderedDocuments().find((page) => page.path === path);
      expect(tool?.kind).toBe('tool');
      expect(tool?.body).toContain('<h1>');
      expect(tool?.body).toContain('class="faqList"');
      expect(tool?.body).toContain('href="/svg-to-png"');
      expect(tool?.body).toContain('Drop an SVG here');
      expect(tool?.description.length).toBeGreaterThan(80);
    }
    expect(home?.body).toContain('href="/svg-to-png"');
    expect(home?.body).toContain('SVG TOOLKIT');
  });

  it('renders a 404 document without treating it as the homepage', () => {
    expect(NOT_FOUND_DOCUMENT.robots).toBe('noindex');
    expect(NOT_FOUND_DOCUMENT.body).toContain('This page is not on Vectraa.');
    expect(NOT_FOUND_DOCUMENT.body).not.toContain('Anything');
  });

  it('escapes text that could break HTML', () => {
    expect(escapeHtml(`<script>"&"`)).toBe('&lt;script&gt;&quot;&amp;&quot;');
  });
});

describe('homepage head', () => {
  const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');

  it('names Vectraa in the title and site name', () => {
    expect(html).toMatch(/<title>[^<]*Vectraa[^<]*<\/title>/);
    expect(html).toContain('<meta property="og:site_name" content="Vectraa" />');
    expect(html).toContain(`<meta name="description" content="${HOME_DESCRIPTION}" />`);
    expect(HOME_DESCRIPTION.length).toBeLessThan(155);
  });

  it('parses brand JSON-LD and keeps the application linked to the organization', () => {
    const json = html.match(/<script id="vectraa-page-schema" type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    expect(json).toBeTruthy();
    const schema = JSON.parse(json!) as { '@context': string; '@graph': object[] };
    expect(schema['@context']).toBe('https://schema.org');
    expect(graphNode(schema['@graph'], 'Organization')).toMatchObject({
      '@id': 'https://vectraa.com/#organization',
      name: 'Vectraa',
      alternateName: ['vectraa.com', 'Vectraa SVG Converter'],
      url: 'https://vectraa.com/',
      logo: { '@type': 'ImageObject', url: 'https://vectraa.com/icon-512.png', width: 512, height: 512 },
    });
    expect(graphNode(schema['@graph'], 'WebSite')).toMatchObject({
      name: 'Vectraa',
      alternateName: 'vectraa.com',
      url: 'https://vectraa.com/',
      publisher: { '@id': 'https://vectraa.com/#organization' },
    });
    expect(graphNode(schema['@graph'], 'WebApplication')).toMatchObject({
      publisher: { '@id': 'https://vectraa.com/#organization' },
    });
    expect(json).not.toContain('sameAs');
  });

  it('links the existing icons and the square PNG favicons', () => {
    for (const link of ICON_LINKS) expect(html).toContain(link);
  });

  it('keeps the SVG icon on a white canvas with a viewBox', () => {
    const svg = readFileSync(new URL('../../public/icon.svg', import.meta.url), 'utf8');
    expect(svg).toContain('viewBox="0 0 32 32"');
    expect(svg).toContain('width="32"');
    expect(svg).toContain('height="32"');
    expect(svg).toContain('fill="#ffffff"');
    expect(svg).toContain('fill="#1f5536"');
    expect(svg).toContain('fill="#f7f8f5"');
  });
});
