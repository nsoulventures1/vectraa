import { GUIDE_PAGES } from './guides';
import { INFO_PAGES } from './info';
import { LANDING_PAGES } from './landing';
import { RESIZER_PAGES } from './resizer';
import { DXF_PAGES } from './dxf';
import { HEIC_PAGES } from './heic';
import { IMAGE_PDF_PAGES } from './imagePdf';
import { PASSPORT_PAGES } from './passport';
import { SVG_TOOL_PAGES } from './tools';

/** Homepage copy last changed on this date. Other URLs carry their own lastmod. */
export const HOME_LASTMOD = '2026-12-14';

export type IndexableRoute = {
  path: string;
  lastmod: string;
};

export function indexableRoutes(): IndexableRoute[] {
  return [
    { path: '/', lastmod: HOME_LASTMOD },
    ...LANDING_PAGES.map((page) => ({ path: page.path, lastmod: page.lastmod })),
    ...SVG_TOOL_PAGES.map((page) => ({ path: page.path, lastmod: page.lastmod })),
    ...DXF_PAGES.map((page) => ({ path: page.path, lastmod: page.lastmod })),
    ...HEIC_PAGES.map((page) => ({ path: page.path, lastmod: page.lastmod })),
    ...IMAGE_PDF_PAGES.map((page) => ({ path: page.path, lastmod: page.lastmod })),
    ...PASSPORT_PAGES.map((page) => ({ path: page.path, lastmod: page.lastmod })),
    ...RESIZER_PAGES.map((page) => ({ path: page.path, lastmod: page.lastmod })),
    ...GUIDE_PAGES.map((page) => ({ path: page.path, lastmod: page.lastmod })),
    ...INFO_PAGES.map((page) => ({ path: page.path, lastmod: page.lastmod })),
  ];
}

export function sitemapXml(routes = indexableRoutes()): string {
  const urls = routes.map((route) => `  <url><loc>https://vectraa.com${route.path === '/' ? '/' : route.path}</loc><lastmod>${route.lastmod}</lastmod></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
