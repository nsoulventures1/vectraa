import { howToForPath } from './howTo';
import type { ReactNode } from 'react';
import type { Faq } from './faq';
import type { LandingPage } from './landing';
import { DXF_PAGES } from './dxf';
import { HEIC_PAGES } from './heic';
import { IMAGE_PDF_PAGES } from './imagePdf';
import { PASSPORT_PAGES } from './passport';
import { RESIZER_PAGES } from './resizer';
import { SVG_TOOL_PAGES } from './tools';

export function FaqList({ items }: { items: Faq[] }) {
  return <div className="faqList">{items.map((item) => <details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}</div>;
}

export function RelatedConverters({ page }: { page: LandingPage }) {
  return <section className="contentSection converterDirectory relatedConverters">
    <span className="sectionKicker">RELATED CONVERTERS</span>
    <h2>Related converters</h2>
    <nav>{page.related.map((link) => <a key={link.path} href={link.path}>{link.label}</a>)}</nav>
    <p className="sectionLead"><a href={page.guide.path}>{page.guide.label}</a></p>
  </section>;
}

export function LandingStory({ page }: { page: LandingPage }) {
  if (!page.sections?.length && !page.limits?.length && !page.example) return null;
  return <div className="guideBody landingArticle">
    {page.sections?.map((section) => <section key={section.heading}><h2>{section.heading}</h2>{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}{section.tips && <ul>{section.tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>}</section>)}
    {page.example && <figure className="beforeAfter"><img src={page.example.beforeSrc} alt={page.example.beforeAlt} width={page.example.width} height={page.example.height} /><img src={page.example.afterSrc} alt={page.example.afterAlt} width={page.example.width} height={page.example.height} /><figcaption>{page.example.caption}</figcaption></figure>}
    {page.limits && page.limits.length > 0 && <section><h2>Honest limits</h2><ul>{page.limits.map((limit) => <li key={limit}>{limit}</li>)}</ul></section>}
  </div>;
}

export function GuideCtas({ links }: { links: Array<{ path: string; label: string }> }) {
  return <div className="guideCtas">{links.map((link, index) => <a key={link.path} className={index === 0 ? 'guideCta' : 'guideCta guideCtaSecondary'} href={link.path}>{link.label} <span aria-hidden="true">→</span></a>)}</div>;
}

export function ToolkitDirectory() {
  return <section className="contentSection converterDirectory"><span className="sectionKicker">SVG TOOLKIT</span><h2>Convert, view and compress SVG files in the browser.</h2><nav>{SVG_TOOL_PAGES.map((page) => <a key={page.path} href={page.path}>{page.heading}</a>)}{DXF_PAGES.map((page) => <a key={page.path} href={page.path}>{page.heading}</a>)}</nav></section>;
}

export function HeicDirectory() {
  return <section className="contentSection converterDirectory"><span className="sectionKicker">HEIC CONVERTER</span><h2>Convert iPhone HEIC photos to JPG or PNG.</h2><nav>{HEIC_PAGES.map((page) => <a key={page.path} href={page.path}>{page.heading}</a>)}</nav></section>;
}

export function ImagePdfDirectory() {
  return <section className="contentSection converterDirectory"><span className="sectionKicker">IMAGE TO PDF</span><h2>Combine JPG and PNG images into one PDF.</h2><nav>{IMAGE_PDF_PAGES.map((page) => <a key={page.path} href={page.path}>{page.heading}</a>)}</nav></section>;
}

export function PassportDirectory() {
  return <section className="contentSection converterDirectory"><span className="sectionKicker">PASSPORT PHOTO</span><h2>Crop a portrait to a passport photo size.</h2><nav>{PASSPORT_PAGES.map((page) => <a key={page.path} href={page.path}>{page.heading}</a>)}</nav></section>;
}

export function ResizerDirectory() {
  return <section className="contentSection converterDirectory"><span className="sectionKicker">KB RESIZER</span><h2>Resize a photo or signature to a form’s KB limit.</h2><nav>{RESIZER_PAGES.map((page) => <a key={page.path} href={page.path}>{page.heading}</a>)}</nav></section>;
}

export function SiteFooter({ extra }: { extra?: ReactNode }) {
  return <footer className="footer"><div><a className="brand" href="/">Vectraa<span>.</span></a><p>Private, browser-based image vectorization and SVG tools. No account and no watermark.</p></div><nav><a href="/passport-photo-maker">Passport photo</a><a href="/image-to-pdf">Image to PDF</a><a href="/heic-to-jpg">HEIC to JPG</a><a href="/svg-to-dxf">SVG to DXF</a><a href="/image-resizer-kb">Resize in KB</a><a href="/svg-to-png">SVG to PNG</a><a href="/svg-to-pdf">SVG to PDF</a><a href="/svg-editor">SVG editor</a><a href="/svg-compressor">SVG compressor</a><a href="/about">About</a><a href="/privacy">Privacy</a><a href="/#faq">FAQ</a><a href="/sitemap.xml">Sitemap</a>{extra}</nav></footer>;
}

const ALL_TOOL_LINKS: Array<{ path: string; label: string }> = [
  { path: '/', label: 'Image to SVG converter' },
  { path: '/image-to-svg', label: 'Image to SVG' },
  { path: '/image-to-vector', label: 'Image to vector' },
  { path: '/jpg-to-svg', label: 'JPG to SVG' },
  { path: '/jpg-to-vector', label: 'JPG to vector' },
  { path: '/png-to-svg', label: 'PNG to SVG' },
  { path: '/webp-to-svg', label: 'WebP to SVG' },
  { path: '/logo-vectorizer', label: 'Logo vectorizer' },
  { path: '/svg-to-png', label: 'SVG to PNG' },
  { path: '/svg-to-pdf', label: 'SVG to PDF' },
  { path: '/svg-editor', label: 'SVG editor' },
  { path: '/svg-compressor', label: 'SVG compressor' },
  { path: '/svg-to-dxf', label: 'SVG to DXF' },
  { path: '/png-to-dxf', label: 'PNG to DXF' },
  { path: '/image-to-pdf', label: 'Image to PDF' },
  { path: '/jpg-to-pdf', label: 'JPG to PDF' },
  { path: '/png-to-pdf', label: 'PNG to PDF' },
  { path: '/image-resizer-kb', label: 'Resize image in KB' },
  { path: '/resize-image-to-20kb', label: 'Resize image to 20KB' },
  { path: '/resize-signature-20kb', label: 'Resize signature to 20KB' },
  { path: '/passport-photo-maker', label: 'Passport photo maker' },
  { path: '/heic-to-jpg', label: 'HEIC to JPG' },
  { path: '/heic-to-png', label: 'HEIC to PNG' },
];

export function AllToolsDirectory({ currentPath }: { currentPath: string }) {
  return <section className="contentSection converterDirectory allTools">
    <span className="sectionKicker">ALL FREE TOOLS</span>
    <h2>More free Vectraa tools</h2>
    <nav>{ALL_TOOL_LINKS.filter((link) => link.path !== currentPath).map((link) => <a key={link.path} href={link.path}>{link.label}</a>)}</nav>
  </section>;
}

export function HowToBlock({ path }: { path: string }) {
  const howTo = howToForPath(path);
  if (!howTo) return null;
  return <section className="contentSection howToSection">
    <span className="sectionKicker">STEP BY STEP</span>
    <h2>{howTo.heading}</h2>
    <ol className="howToSteps">{howTo.steps.map((step, index) => <li key={step.name}><b>{index + 1}</b><h3>{step.name}</h3><p>{step.text}</p></li>)}</ol>
    <p className="sectionLead">{howTo.note}</p>
  </section>;
}
