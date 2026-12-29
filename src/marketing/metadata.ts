import type { GuidePage } from './guides';
import { HOME_FAQS } from './faq';
import type { InfoPage } from './info';
import type { LandingPage } from './landing';
import { howToForPath } from './howTo';
import { buildPageSchema, ogImageAlt, OG_IMAGE_URL, serializeJsonLd, type SchemaPage } from './schema';
import type { DxfPage } from './dxf';
import type { HeicPage } from './heic';
import type { ImagePdfPage } from './imagePdf';
import type { PassportPage } from './passport';
import type { ResizerPage } from './resizer';
import type { SvgToolPage } from './tools';

const DEFAULT_TITLE = 'Vectraa — Free Image to SVG & Vector Converter, No Upload';
export const HOME_DESCRIPTION = 'Free image to SVG converter that runs in your browser. Trace messy photos of logos, stamps and signatures. Your image is never uploaded.';

function setMeta(selector: string, attribute: string, value: string) {
  document.querySelector<HTMLMetaElement>(selector)?.setAttribute(attribute, value);
}

export type MetadataTarget = {
  landing?: LandingPage | null;
  guide?: GuidePage | null;
  info?: InfoPage | null;
  tool?: SvgToolPage | null;
  resizer?: ResizerPage | null;
  dxf?: DxfPage | null;
  heic?: HeicPage | null;
  imagePdf?: ImagePdfPage | null;
  passport?: PassportPage | null;
  notFound?: boolean;
};

export function pageModel(target: MetadataTarget): SchemaPage {
  if (target.notFound) {
    return {
      kind: 'not-found',
      path: '/404',
      title: 'Page not found | Vectraa',
      description: 'This Vectraa address does not exist. Open the free image-to-SVG converter or choose another page.',
      heading: 'This page is not on Vectraa.',
    };
  }
  if (target.guide) {
    return {
      kind: 'guide',
      path: target.guide.path,
      title: target.guide.title,
      description: target.guide.description,
      heading: target.guide.heading,
      faqs: target.guide.faqs,
      datePublished: '2026-10-05',
      dateModified: target.guide.lastmod,
    };
  }
  if (target.info) {
    return {
      kind: 'info',
      path: target.info.path,
      title: target.info.title,
      description: target.info.description,
      heading: target.info.heading,
    };
  }
  if (target.landing) {
    return {
      kind: 'landing',
      path: target.landing.path,
      title: target.landing.title,
      description: target.landing.description,
      heading: target.landing.heading,
      faqs: target.landing.faqs ?? HOME_FAQS,
    };
  }
  if (target.tool) {
    return {
      kind: 'tool',
      path: target.tool.path,
      title: target.tool.title,
      description: target.tool.description,
      heading: target.tool.heading,
      faqs: target.tool.faqs,
    };
  }
  if (target.passport) {
    return {
      kind: 'tool',
      path: target.passport.path,
      title: target.passport.title,
      description: target.passport.description,
      heading: target.passport.heading,
      faqs: target.passport.faqs,
    };
  }
  if (target.imagePdf) {
    return {
      kind: 'tool',
      path: target.imagePdf.path,
      title: target.imagePdf.title,
      description: target.imagePdf.description,
      heading: target.imagePdf.heading,
      faqs: target.imagePdf.faqs,
    };
  }
  if (target.heic) {
    return {
      kind: 'tool',
      path: target.heic.path,
      title: target.heic.title,
      description: target.heic.description,
      heading: target.heic.heading,
      faqs: target.heic.faqs,
    };
  }
  if (target.dxf) {
    return {
      kind: 'tool',
      path: target.dxf.path,
      title: target.dxf.title,
      description: target.dxf.description,
      heading: target.dxf.heading,
      faqs: target.dxf.faqs,
    };
  }
  if (target.resizer) {
    return {
      kind: 'tool',
      path: target.resizer.path,
      title: target.resizer.title,
      description: target.resizer.description,
      heading: target.resizer.heading,
      faqs: target.resizer.faqs,
    };
  }
  return {
    kind: 'home',
    path: '/',
    title: DEFAULT_TITLE,
    description: HOME_DESCRIPTION,
    heading: 'Anything → Vector.',
    faqs: HOME_FAQS,
  };
}

export function applyPageMetadata(target: MetadataTarget | LandingPage | GuidePage | null) {
  const model = pageModel(isMetadataTarget(target) ? target : { landing: target && 'benefits' in target ? target : null, guide: target && 'tools' in target ? target : null });
  document.title = model.title;
  setMeta('meta[name="description"]', 'content', model.description);
  setMeta('meta[property="og:title"]', 'content', model.title);
  setMeta('meta[property="og:description"]', 'content', model.description);
  setMeta('meta[property="og:image"]', 'content', OG_IMAGE_URL);
  setMeta('meta[property="og:image:alt"]', 'content', ogImageAlt(model.heading));
  setMeta('meta[name="twitter:title"]', 'content', model.title);
  setMeta('meta[name="twitter:description"]', 'content', model.description);
  setMeta('meta[name="twitter:image"]', 'content', OG_IMAGE_URL);
  setMeta('meta[name="twitter:image:alt"]', 'content', ogImageAlt(model.heading));
  setMeta('meta[property="og:type"]', 'content', model.kind === 'guide' ? 'article' : 'website');

  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (model.kind === 'not-found') {
    setMeta('meta[name="robots"]', 'content', 'noindex');
    canonical?.remove();
    setMeta('meta[property="og:url"]', 'content', 'https://vectraa.com/404');
  } else {
    const canonicalUrl = new URL(model.path, 'https://vectraa.com').toString();
    setMeta('meta[name="robots"]', 'content', 'index,follow,max-image-preview:large');
    setMeta('meta[property="og:url"]', 'content', canonicalUrl);
    if (canonical) canonical.href = canonicalUrl;
  }

  const schema = buildPageSchema({ ...model, steps: howToForPath(model.path)?.steps });
  let script = document.querySelector<HTMLScriptElement>('#vectraa-page-schema');
  if (!script) {
    script = document.createElement('script');
    script.id = 'vectraa-page-schema';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = schema ? serializeJsonLd(schema) : '';
}

function isMetadataTarget(value: MetadataTarget | LandingPage | GuidePage | null): value is MetadataTarget {
  if (!value) return false;
  return 'landing' in value || 'guide' in value || 'info' in value || 'tool' in value || 'resizer' in value || 'dxf' in value || 'heic' in value || 'imagePdf' in value || 'passport' in value || 'notFound' in value;
}
