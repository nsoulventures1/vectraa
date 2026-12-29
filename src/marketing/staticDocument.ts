import { HOME_PRIVACY_LEAD, UPLOADED_IMAGES_STAY } from '../describe/copy';
import { HOME_FAQS } from './faq';
import { AFFILIATE_DISCLOSURE, CREATIVE_FABRICA_URL, GUIDE_PAGES, type GuidePage } from './guides';
import { INFO_PAGES, type InfoPage } from './info';
import { inlineLinkSegments, LANDING_PAGES, type LandingPage } from './landing';
import { HOME_DESCRIPTION } from './metadata';
import { howToForPath } from './howTo';
import { DXF_PAGES, type DxfPage } from './dxf';
import { HEIC_PAGES, type HeicPage } from './heic';
import { IMAGE_PDF_PAGES, type ImagePdfPage } from './imagePdf';
import { PASSPORT_PAGES, type PassportPage } from './passport';
import { RESIZER_PAGES, type ResizerPage } from './resizer';
import { SVG_TOOL_PAGES, type SvgToolPage } from './tools';

const HOME_TITLE = 'Vectraa — Free Image to SVG & Vector Converter, No Upload';

export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function header(links: Array<{ href: string; label: string }>): string {
  const nav = links.map((link) => `<a href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a>`).join('');
  return `<header class="nav"><a class="brand" href="/">Vectraa<span>.</span></a><nav class="navLinks">${nav}</nav><div class="privacy">Private by design · processed on your device</div></header>`;
}

function footer(): string {
  return `<footer class="footer"><div><a class="brand" href="/">Vectraa<span>.</span></a><p>Private, browser-based image vectorization and SVG tools. No account and no watermark.</p></div><nav><a href="/passport-photo-maker">Passport photo</a><a href="/image-to-pdf">Image to PDF</a><a href="/heic-to-jpg">HEIC to JPG</a><a href="/svg-to-dxf">SVG to DXF</a><a href="/image-resizer-kb">Resize in KB</a><a href="/svg-to-png">SVG to PNG</a><a href="/svg-to-pdf">SVG to PDF</a><a href="/svg-editor">SVG editor</a><a href="/svg-compressor">SVG compressor</a><a href="/about">About</a><a href="/privacy">Privacy</a><a href="/#faq">FAQ</a><a href="/sitemap.xml">Sitemap</a></nav></footer>`;
}

function resizerDirectory(): string {
  const links = RESIZER_PAGES.map((page) => `<a href="${escapeHtml(page.path)}">${escapeHtml(page.heading)}</a>`).join('');
  return `<section class="contentSection converterDirectory"><span class="sectionKicker">KB RESIZER</span><h2>Resize a photo or signature to a form’s KB limit.</h2><nav>${links}</nav></section>`;
}

function passportDirectory(): string {
  const links = PASSPORT_PAGES.map((page) => `<a href="${escapeHtml(page.path)}">${escapeHtml(page.heading)}</a>`).join('');
  return `<section class="contentSection converterDirectory"><span class="sectionKicker">PASSPORT PHOTO</span><h2>Crop a portrait to a passport photo size.</h2><nav>${links}</nav></section>`;
}

function imagePdfDirectory(): string {
  const links = IMAGE_PDF_PAGES.map((page) => `<a href="${escapeHtml(page.path)}">${escapeHtml(page.heading)}</a>`).join('');
  return `<section class="contentSection converterDirectory"><span class="sectionKicker">IMAGE TO PDF</span><h2>Combine JPG and PNG images into one PDF.</h2><nav>${links}</nav></section>`;
}

function heicDirectory(): string {
  const links = HEIC_PAGES.map((page) => `<a href="${escapeHtml(page.path)}">${escapeHtml(page.heading)}</a>`).join('');
  return `<section class="contentSection converterDirectory"><span class="sectionKicker">HEIC CONVERTER</span><h2>Convert iPhone HEIC photos to JPG or PNG.</h2><nav>${links}</nav></section>`;
}

function toolkitDirectory(): string {
  const links = [...SVG_TOOL_PAGES, ...DXF_PAGES].map((page) => `<a href="${escapeHtml(page.path)}">${escapeHtml(page.heading)}</a>`).join('');
  return `<section class="contentSection converterDirectory"><span class="sectionKicker">SVG TOOLKIT</span><h2>Convert, view and compress SVG files in the browser.</h2><nav>${links}</nav></section>`;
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

/** Links every tool page to the rest of the toolkit, so newer pages are not isolated from the converter pages. */
function allToolsDirectory(currentPath: string): string {
  const links = ALL_TOOL_LINKS.filter((link) => link.path !== currentPath)
    .map((link) => `<a href="${escapeHtml(link.path)}">${escapeHtml(link.label)}</a>`).join('');
  return `<section class="contentSection converterDirectory allTools"><span class="sectionKicker">ALL FREE TOOLS</span><h2>More free Vectraa tools</h2><nav>${links}</nav></section>`;
}

function converterDirectory(): string {
  const links = LANDING_PAGES.map((page) => `<a href="${escapeHtml(page.path)}">${escapeHtml(page.heading)}</a>`).join('');
  return `<section class="contentSection converterDirectory"><span class="sectionKicker">EXPLORE CONVERTERS</span><h2>Start with the workflow that matches your artwork.</h2><nav>${links}</nav></section>`;
}

function guideDirectory(): string {
  const cards = GUIDE_PAGES.map((guide) => `<a href="${escapeHtml(guide.path)}"><span>${escapeHtml(guide.eyebrow)}</span><strong>${escapeHtml(guide.heading)}</strong><small>${escapeHtml(guide.readingTime)}</small></a>`).join('');
  return `<section class="contentSection guideDirectory"><span class="sectionKicker">VECTOR LEARNING CENTER</span><h2>Get a better result before you export.</h2><p class="sectionLead">Practical guidance for logo cleanup, printing, cutting machines and manageable SVG files.</p><div class="guideCards">${cards}</div></section>`;
}

function howToBlock(path: string): string {
  const howTo = howToForPath(path);
  if (!howTo) return '';
  const steps = howTo.steps.map((step, index) => `<li><b>${index + 1}</b><h3>${escapeHtml(step.name)}</h3><p>${escapeHtml(step.text)}</p></li>`).join('');
  return `<section class="contentSection howToSection"><span class="sectionKicker">STEP BY STEP</span><h2>${escapeHtml(howTo.heading)}</h2><ol class="howToSteps">${steps}</ol><p class="sectionLead">${escapeHtml(howTo.note)}</p></section>`;
}

function faqBlock(items: Array<{ question: string; answer: string }>): string {
  const details = items.map((item) => `<details><summary>${escapeHtml(item.question)}</summary><p>${escapeHtml(item.answer)}</p></details>`).join('');
  return `<section id="faq" class="contentSection"><span class="sectionKicker">FAQ</span><h2>Useful answers before you export.</h2><div class="faqList">${details}</div></section>`;
}

function relatedConverters(page: LandingPage): string {
  const links = page.related.map((link) => `<a href="${escapeHtml(link.path)}">${escapeHtml(link.label)}</a>`).join('');
  return `<section class="contentSection converterDirectory relatedConverters"><span class="sectionKicker">RELATED CONVERTERS</span><h2>Related converters</h2><nav>${links}</nav><p class="sectionLead"><a href="${escapeHtml(page.guide.path)}">${escapeHtml(page.guide.label)}</a></p></section>`;
}

function landingArticle(page: LandingPage): string {
  if (!page.sections?.length && !page.limits?.length && !page.example) return '';
  const sections = (page.sections ?? []).map((section) => `<section><h2>${escapeHtml(section.heading)}</h2>${section.paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('')}${section.tips ? `<ul>${section.tips.map((tip) => `<li>${escapeHtml(tip)}</li>`).join('')}</ul>` : ''}</section>`).join('');
  const example = page.example ? `<figure class="beforeAfter"><img src="${escapeHtml(page.example.beforeSrc)}" alt="${escapeHtml(page.example.beforeAlt)}" width="${page.example.width}" height="${page.example.height}" /><img src="${escapeHtml(page.example.afterSrc)}" alt="${escapeHtml(page.example.afterAlt)}" width="${page.example.width}" height="${page.example.height}" /><figcaption>${escapeHtml(page.example.caption)}</figcaption></figure>` : '';
  const limits = page.limits?.length ? `<section><h2>Honest limits</h2><ul>${page.limits.map((limit) => `<li>${escapeHtml(limit)}</li>`).join('')}</ul></section>` : '';
  return `<div class="guideBody landingArticle">${sections}${example}${limits}</div>`;
}

function guideCtas(page: GuidePage): string {
  return `<div class="guideCtas">${page.relatedConverters.map((link, index) => `<a class="${index === 0 ? 'guideCta' : 'guideCta guideCtaSecondary'}" href="${escapeHtml(link.path)}">${escapeHtml(link.label)} <span aria-hidden="true">→</span></a>`).join('')}</div>`;
}

function inlineLinksHtml(source: string): string {
  return inlineLinkSegments(source).map((segment) => segment.href
    ? `<a href="${escapeHtml(segment.href)}">${escapeHtml(segment.text)}</a>`
    : escapeHtml(segment.text)).join('');
}

function studio(): string {
  return `<section class="studio" aria-label="Converter"><div class="source card"><div class="cardHead"><span>ORIGINAL</span></div><div class="drop"><span class="uploadIcon">↑</span><strong>Drop your image here</strong><small>The converter runs in your browser. JPG, PNG, WebP · up to 20 MB. Your image is never uploaded.</small></div></div><div class="result card"><div class="cardHead"><span>VECTOR</span></div><div class="empty"><span>◇</span><strong>Your vector will appear here</strong><small>Real SVG paths — not a raster image wrapped in an SVG file.</small></div></div></section>`;
}

function homeSections(page: LandingPage | null): string {
  const howToPath = page?.path ?? '/';
  const landing = page ? `<section class="contentSection landingContent"><span class="sectionKicker">BUILT FOR THIS WORKFLOW</span><h2>${escapeHtml(page.heading)}</h2><p class="sectionLead">${escapeHtml(page.intro)}</p><div class="contentGrid">${page.benefits.map((benefit, index) => `<article><b>0${index + 1}</b><h3>${escapeHtml(benefit.title)}</h3><p>${escapeHtml(benefit.body)}</p></article>`).join('')}</div>${landingArticle(page)}</section>${relatedConverters(page)}` : '';
  return `<section class="trust"><div><b>01</b><strong>Local processing</strong><p>Your image is never uploaded.</p></div><div><b>02</b><strong>Smart adaptive tracing</strong><p>Vectraa spends extra passes only when the quality data says they are useful.</p></div><div><b>03</b><strong>No account. No watermark.</strong><p>Convert and download without creating an account.</p></div></section><section id="how-it-works" class="contentSection"><span class="sectionKicker">HOW IT WORKS</span><h2>From raster image to genuine SVG paths.</h2><div class="contentGrid"><article><b>1</b><h3>Analyze</h3><p>Vectraa inspects the image locally and recommends a tracing workflow based on detail, colors, transparency and edge structure.</p></article><article><b>2</b><h3>Trace intelligently</h3><p>Adaptive passes balance visual similarity against clean, editable vector structure.</p></article><article><b>3</b><h3>Inspect and export</h3><p>Compare the original with the SVG. The vector health score tells you if the file is clean before you download.</p></article></div></section><section id="privacy" class="contentSection privacySection"><span class="sectionKicker">PRIVACY</span><h2>Your artwork stays in your browser.</h2><p class="sectionLead">${escapeHtml(HOME_PRIVACY_LEAD)} <a href="/privacy">Read the privacy policy</a>.</p><div class="privacyFacts"><span>No account required</span><span>No watermark</span><span>${escapeHtml(UPLOADED_IMAGES_STAY)}</span></div></section>${howToBlock(howToPath)}${faqBlock(page?.faqs ?? HOME_FAQS)}${landing}${guideDirectory()}${converterDirectory()}`;
}

export function renderHomeBody(): string {
  return `${header([{ href: '#workspace', label: 'Workspace' }, { href: '/svg-to-dxf', label: 'SVG to DXF' }, { href: '/image-resizer-kb', label: 'Resize in KB' }, { href: '/svg-to-png', label: 'SVG to PNG' }, { href: '#how-it-works', label: 'How it works' }, { href: '/about', label: 'About' }, { href: '/privacy', label: 'Privacy' }, { href: '#faq', label: 'FAQ' }])}<main><section class="hero"><p class="eyebrow">FREE PRIVATE VECTOR STUDIO</p><h1>Anything <span>→</span> Vector.</h1><p class="lead">Turn a phone photo of a logo, stamp or signature — or a clean PNG — into SVG paths in your browser. Your image is never uploaded.</p></section>${studio()}${homeSections(null)}${toolkitDirectory()}${heicDirectory()}${imagePdfDirectory()}${passportDirectory()}${resizerDirectory()}${footer()}</main>`;
}

export function renderLandingBody(page: LandingPage): string {
  const links = page.links ? `<p class="heroLinks">${inlineLinksHtml(page.links)}</p>` : '';
  return `${header([{ href: '/', label: 'Converter' }, { href: '/svg-to-dxf', label: 'SVG to DXF' }, { href: '/image-resizer-kb', label: 'Resize in KB' }, { href: '/svg-to-png', label: 'SVG to PNG' }, { href: '#how-it-works', label: 'How it works' }, { href: '/about', label: 'About' }, { href: '/privacy', label: 'Privacy' }, { href: '#faq', label: 'FAQ' }])}<main><section class="hero"><p class="eyebrow">${escapeHtml(page.eyebrow)}</p><h1>${escapeHtml(page.heading)}</h1><p class="lead">${escapeHtml(page.lead)}</p>${links}</section>${studio()}${homeSections(page)}${toolkitDirectory()}${heicDirectory()}${imagePdfDirectory()}${passportDirectory()}${resizerDirectory()}${footer()}</main>`;
}

function guideTools(page: GuidePage): string {
  const items = page.tools.map((tool) => `<li><a href="${escapeHtml(tool.href)}" rel="sponsored nofollow noopener" target="_blank">${escapeHtml(tool.name)}</a> ${escapeHtml(tool.reason)}</li>`).join('');
  return `<section class="guideTools"><h2>Tools I use</h2><p class="affiliateDisclosure">${escapeHtml(AFFILIATE_DISCLOSURE)}</p><ul>${items}</ul></section>`;
}

export function renderGuideBody(page: GuidePage): string {
  const sections = page.sections.map((section) => `<section><h2>${escapeHtml(section.heading)}</h2>${section.paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('')}${section.tips ? `<ul>${section.tips.map((tip) => `<li>${escapeHtml(tip)}</li>`).join('')}</ul>` : ''}</section>`).join('');
  const faqs = `<section class="guideFaq"><h2>Questions before you export</h2><div class="faqList">${page.faqs.map((faq) => `<details><summary>${escapeHtml(faq.question)}</summary><p>${escapeHtml(faq.answer)}</p></details>`).join('')}</div></section>`;
  return `${header([{ href: '/', label: 'Converter' }, { href: '/svg-to-png', label: 'SVG to PNG' }, { href: '/about', label: 'About' }, { href: '/privacy', label: 'Privacy' }])}<main><article id="guide" class="guidePage"><header class="guideHero"><p class="eyebrow">${escapeHtml(page.eyebrow)}</p><h1>${escapeHtml(page.heading)}</h1><p class="lead">${escapeHtml(page.lead)}</p><div class="guideMeta"><span>Updated ${escapeHtml(page.updated)}</span><span>${escapeHtml(page.readingTime)}</span></div>${guideCtas(page)}</header><div class="guideBody">${sections}${guideTools(page)}</div>${faqs}<aside class="guideConversion"><span class="sectionKicker">TRY IT ON YOUR ARTWORK</span><h2>Turn the advice into a cleaner vector.</h2><p>Vectraa analyzes the source on your device and lets you inspect the SVG before downloading.</p>${guideCtas(page)}</aside></article>${guideDirectory()}${toolkitDirectory()}${resizerDirectory()}${converterDirectory()}${footer()}</main>`;
}

function toolStudio(page: SvgToolPage): string {
  return `<section class="toolStudio" aria-label="${escapeHtml(page.heading)}"><div class="toolCard"><div class="cardHead"><span>SVG SOURCE</span></div><div class="drop"><span class="uploadIcon">↑</span><strong>Drop an SVG here</strong><small>Open a file, paste markup, or try a sample. Processing stays in your browser. There is no upload and no daily cap.</small></div></div><div class="toolCard"><div class="cardHead"><span>PREVIEW</span></div><div class="empty"><span>◇</span><strong>The preview will appear here</strong><small>Vectraa paints a cleaned copy of the SVG in your browser.</small></div></div></section>`;
}

export function renderToolBody(page: SvgToolPage): string {
  const sections = page.sections.map((section) => `<section><h2>${escapeHtml(section.heading)}</h2>${section.paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('')}${section.tips ? `<ul>${section.tips.map((tip) => `<li>${escapeHtml(tip)}</li>`).join('')}</ul>` : ''}</section>`).join('');
  const related = page.related.map((link) => `<a href="${escapeHtml(link.path)}">${escapeHtml(link.label)}</a>`).join('');
  return `${header([{ href: '/', label: 'Converter' }, { href: '/image-resizer-kb', label: 'Resize in KB' }, { href: '/svg-to-png', label: 'SVG to PNG' }, { href: '/svg-to-pdf', label: 'SVG to PDF' }, { href: '/svg-editor', label: 'SVG editor' }, { href: '/svg-compressor', label: 'Compressor' }])}<main><section class="hero toolHero"><p class="eyebrow">${escapeHtml(page.eyebrow)}</p><h1>${escapeHtml(page.heading)}</h1><p class="lead">${escapeHtml(page.lead)}</p></section>${toolStudio(page)}<section class="contentSection landingContent"><span class="sectionKicker">HOW THIS TOOL WORKS</span><h2>${escapeHtml(page.heading)}</h2><p class="sectionLead">${escapeHtml(page.intro)}</p><div class="contentGrid">${page.benefits.map((benefit, index) => `<article><b>0${index + 1}</b><h3>${escapeHtml(benefit.title)}</h3><p>${escapeHtml(benefit.body)}</p></article>`).join('')}</div><div class="guideBody landingArticle">${sections}</div></section>${howToBlock(page.path)}${faqBlock(page.faqs)}<section class="contentSection converterDirectory"><span class="sectionKicker">SVG TOOLKIT</span><h2>Other free SVG tools</h2><nav>${related}</nav></section>${resizerDirectory()}${allToolsDirectory(page.path)}${footer()}</main>`;
}

export function renderPassportBody(page: PassportPage): string {
  const sections = page.sections.map((section) => `<section><h2>${escapeHtml(section.heading)}</h2>${section.paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('')}</section>`).join('');
  const related = page.related.map((link) => `<a href="${escapeHtml(link.path)}">${escapeHtml(link.label)}</a>`).join('');
  return `${header([{ href: '/', label: 'Converter' }, { href: '/passport-photo-maker', label: 'Passport photo' }, { href: '/india-passport-photo', label: 'India' }, { href: '/us-passport-photo', label: 'US' }, { href: '/image-resizer-kb', label: 'Resize in KB' }, { href: '/privacy', label: 'Privacy' }])}<main><section class="hero toolHero"><p class="eyebrow">${escapeHtml(page.eyebrow)}</p><h1>${escapeHtml(page.heading)}</h1><p class="lead">${escapeHtml(page.lead)}</p></section><section class="toolStudio" aria-label="${escapeHtml(page.heading)}"><div class="toolCard"><div class="cardHead"><span>PHOTO</span></div><div class="drop"><span class="uploadIcon">↑</span><strong>Drop a portrait photo here</strong><small>JPG, PNG or WebP. The crop stays in your browser. There is no upload and no daily cap.</small></div></div><div class="toolCard"><div class="cardHead"><span>CROP</span></div><div class="empty"><span>◇</span><strong>The crop will appear here</strong><small>Drag the photo to place the face.</small></div></div></section><section class="contentSection landingContent"><span class="sectionKicker">HOW THIS TOOL WORKS</span><h2>${escapeHtml(page.heading)}</h2><p class="sectionLead">${escapeHtml(page.intro)}</p><div class="contentGrid">${page.benefits.map((benefit, index) => `<article><b>0${index + 1}</b><h3>${escapeHtml(benefit.title)}</h3><p>${escapeHtml(benefit.body)}</p></article>`).join('')}</div><div class="guideBody landingArticle">${sections}</div></section>${howToBlock(page.path)}${faqBlock(page.faqs)}<section class="contentSection converterDirectory"><span class="sectionKicker">PASSPORT PHOTO</span><h2>Related tools</h2><nav>${related}</nav></section>${allToolsDirectory(page.path)}${footer()}</main>`;
}

export function renderImagePdfBody(page: ImagePdfPage): string {
  const sections = page.sections.map((section) => `<section><h2>${escapeHtml(section.heading)}</h2>${section.paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('')}</section>`).join('');
  const related = page.related.map((link) => `<a href="${escapeHtml(link.path)}">${escapeHtml(link.label)}</a>`).join('');
  return `${header([{ href: '/', label: 'Converter' }, { href: '/image-to-pdf', label: 'Image to PDF' }, { href: '/jpg-to-pdf', label: 'JPG to PDF' }, { href: '/png-to-pdf', label: 'PNG to PDF' }, { href: '/privacy', label: 'Privacy' }])}<main><section class="hero toolHero"><p class="eyebrow">${escapeHtml(page.eyebrow)}</p><h1>${escapeHtml(page.heading)}</h1><p class="lead">${escapeHtml(page.lead)}</p></section><section class="toolStudio" aria-label="${escapeHtml(page.heading)}"><div class="toolCard"><div class="cardHead"><span>IMAGES</span></div><div class="drop"><span class="uploadIcon">↑</span><strong>Drop JPG or PNG images here</strong><small>Add several files. Drag a row to reorder. Processing stays in your browser.</small></div></div><div class="toolCard"><div class="cardHead"><span>PDF</span></div><div class="empty"><span>◇</span><strong>The first page will appear here</strong><small>A4, Letter or fit to the image.</small></div></div></section><section class="contentSection landingContent"><span class="sectionKicker">HOW THIS TOOL WORKS</span><h2>${escapeHtml(page.heading)}</h2><p class="sectionLead">${escapeHtml(page.intro)}</p><div class="contentGrid">${page.benefits.map((benefit, index) => `<article><b>0${index + 1}</b><h3>${escapeHtml(benefit.title)}</h3><p>${escapeHtml(benefit.body)}</p></article>`).join('')}</div><div class="guideBody landingArticle">${sections}</div></section>${howToBlock(page.path)}${faqBlock(page.faqs)}<section class="contentSection converterDirectory"><span class="sectionKicker">PDF TOOLS</span><h2>Related converters</h2><nav>${related}</nav></section>${allToolsDirectory(page.path)}${footer()}</main>`;
}

export function renderHeicBody(page: HeicPage): string {
  const sections = page.sections.map((section) => `<section><h2>${escapeHtml(section.heading)}</h2>${section.paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('')}</section>`).join('');
  const related = page.related.map((link) => `<a href="${escapeHtml(link.path)}">${escapeHtml(link.label)}</a>`).join('');
  return `${header([{ href: '/', label: 'Converter' }, { href: '/heic-to-jpg', label: 'HEIC to JPG' }, { href: '/heic-to-png', label: 'HEIC to PNG' }, { href: '/privacy', label: 'Privacy' }])}<main><section class="hero toolHero"><p class="eyebrow">${escapeHtml(page.eyebrow)}</p><h1>${escapeHtml(page.heading)}</h1><p class="lead">${escapeHtml(page.lead)}</p></section><section class="toolStudio" aria-label="${escapeHtml(page.heading)}"><div class="toolCard"><div class="cardHead"><span>HEIC PHOTOS</span></div><div class="drop"><span class="uploadIcon">↑</span><strong>Drop HEIC photos here</strong><small>One photo or a batch. Processing stays in your browser. There is no upload and no daily cap.</small></div></div><div class="toolCard"><div class="cardHead"><span>CONVERTED</span></div><div class="empty"><span>◇</span><strong>The converted photo will appear here</strong><small>JPG or PNG, depending on this page.</small></div></div></section><section class="contentSection landingContent"><span class="sectionKicker">HOW THIS TOOL WORKS</span><h2>${escapeHtml(page.heading)}</h2><p class="sectionLead">${escapeHtml(page.intro)}</p><div class="contentGrid">${page.benefits.map((benefit, index) => `<article><b>0${index + 1}</b><h3>${escapeHtml(benefit.title)}</h3><p>${escapeHtml(benefit.body)}</p></article>`).join('')}</div><div class="guideBody landingArticle">${sections}</div></section>${howToBlock(page.path)}${faqBlock(page.faqs)}<section class="contentSection converterDirectory"><span class="sectionKicker">HEIC TOOLS</span><h2>Related converters</h2><nav>${related}</nav></section><p class="toolMeta">HEIC decoding uses libheif and libde265, served from Vectraa as separate LGPL-3.0 files. <a href="/vendor/libheif/LICENSE">License</a> · <a href="/vendor/libheif/SOURCE.txt">Source and replacement</a>.</p>${allToolsDirectory(page.path)}${footer()}</main>`;
}

export function renderDxfBody(page: DxfPage): string {
  const sections = page.sections.map((section) => `<section><h2>${escapeHtml(section.heading)}</h2>${section.paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('')}${section.tips ? `<ul>${section.tips.map((tip) => `<li>${escapeHtml(tip)}</li>`).join('')}</ul>` : ''}</section>`).join('');
  const related = page.related.map((link) => `<a href="${escapeHtml(link.path)}">${escapeHtml(link.label)}</a>`).join('');
  const drop = page.kind === 'svg' ? 'Drop an SVG here' : 'Drop a PNG, JPG or WebP';
  return `${header([{ href: '/', label: 'Converter' }, { href: '/svg-to-dxf', label: 'SVG to DXF' }, { href: '/png-to-dxf', label: 'PNG to DXF' }, { href: '/svg-to-png', label: 'SVG to PNG' }, { href: '/privacy', label: 'Privacy' }])}<main><section class="hero toolHero"><p class="eyebrow">${escapeHtml(page.eyebrow)}</p><h1>${escapeHtml(page.heading)}</h1><p class="lead">${escapeHtml(page.lead)}</p></section><section class="toolStudio" aria-label="${escapeHtml(page.heading)}"><div class="toolCard"><div class="cardHead"><span>${page.kind === 'svg' ? 'SVG SOURCE' : 'IMAGE SOURCE'}</span></div><div class="drop"><span class="uploadIcon">↑</span><strong>${drop}</strong><small>Processing stays in your browser. There is no upload and no daily cap.</small></div></div><div class="toolCard"><div class="cardHead"><span>PREVIEW</span></div><div class="empty"><span>◇</span><strong>The preview will appear here</strong><small>The DXF is written from these paths.</small></div></div></section><section class="contentSection landingContent"><span class="sectionKicker">HOW THIS TOOL WORKS</span><h2>${escapeHtml(page.heading)}</h2><p class="sectionLead">${escapeHtml(page.intro)}</p><div class="contentGrid">${page.benefits.map((benefit, index) => `<article><b>0${index + 1}</b><h3>${escapeHtml(benefit.title)}</h3><p>${escapeHtml(benefit.body)}</p></article>`).join('')}</div><div class="guideBody landingArticle">${sections}</div></section><section class="guideTools"><h2>Tools I use</h2><p class="affiliateDisclosure">${escapeHtml(AFFILIATE_DISCLOSURE)}</p><ul><li><a href="${CREATIVE_FABRICA_URL}" rel="sponsored nofollow noopener" target="_blank">Cut-file SVG bundle</a> Start from a simple cut file when a photo is too detailed for the machine.</li></ul></section>${howToBlock(page.path)}${faqBlock(page.faqs)}<section class="contentSection converterDirectory"><span class="sectionKicker">DXF TOOLS</span><h2>Related converters</h2><nav>${related}</nav></section>${toolkitDirectory()}${allToolsDirectory(page.path)}${footer()}</main>`;
}

export function renderResizerBody(page: ResizerPage): string {
  const sections = page.sections.map((section) => `<section><h2>${escapeHtml(section.heading)}</h2>${section.paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('')}${section.tips ? `<ul>${section.tips.map((tip) => `<li>${escapeHtml(tip)}</li>`).join('')}</ul>` : ''}</section>`).join('');
  const related = page.related.map((link) => `<a href="${escapeHtml(link.path)}">${escapeHtml(link.label)}</a>`).join('');
  return `${header([{ href: '/', label: 'Converter' }, { href: '/image-resizer-kb', label: 'Resize in KB' }, { href: '/svg-to-png', label: 'SVG to PNG' }, { href: '/about', label: 'About' }, { href: '/privacy', label: 'Privacy' }])}<main><section class="hero toolHero"><p class="eyebrow">${escapeHtml(page.eyebrow)}</p><h1>${escapeHtml(page.heading)}</h1><p class="lead">${escapeHtml(page.lead)}</p></section><section class="toolStudio" aria-label="${escapeHtml(page.heading)}"><div class="toolCard"><div class="cardHead"><span>PHOTO OR SIGNATURE</span></div><div class="drop"><span class="uploadIcon">↑</span><strong>Drop a photo or signature</strong><small>JPG, PNG or WebP. The file stays on this device. There is no upload and no daily cap.</small></div></div><div class="toolCard"><div class="cardHead"><span>RESIZED FILE</span></div><div class="empty"><span>◇</span><strong>The resized file will appear here</strong><small>Set a KB target, then download the result.</small></div></div></section><section class="contentSection landingContent"><span class="sectionKicker">HOW THIS TOOL WORKS</span><h2>${escapeHtml(page.heading)}</h2><p class="sectionLead">${escapeHtml(page.intro)}</p><div class="contentGrid">${page.benefits.map((benefit, index) => `<article><b>0${index + 1}</b><h3>${escapeHtml(benefit.title)}</h3><p>${escapeHtml(benefit.body)}</p></article>`).join('')}</div><div class="guideBody landingArticle">${sections}</div></section>${howToBlock(page.path)}${faqBlock(page.faqs)}<section class="contentSection converterDirectory"><span class="sectionKicker">KB RESIZER</span><h2>Other KB sizes and related tools</h2><nav>${related}</nav></section>${toolkitDirectory()}${allToolsDirectory(page.path)}${footer()}</main>`;
}

export function renderInfoBody(page: InfoPage): string {
  const sections = page.sections.map((section) => `<section><h2>${escapeHtml(section.heading)}</h2>${section.paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('')}</section>`).join('');
  const extra = page.path === '/privacy' ? '<p><a class="guideCta" href="/">Back to the converter</a></p>' : `<p><a class="guideCta" href="/privacy">Read the privacy policy</a></p>`;
  return `${header([{ href: '/', label: 'Converter' }, { href: '/svg-to-png', label: 'SVG to PNG' }, { href: '/about', label: 'About' }, { href: '/privacy', label: 'Privacy' }])}<main><article class="guidePage"><header class="guideHero"><p class="eyebrow">${escapeHtml(page.eyebrow)}</p><h1>${escapeHtml(page.heading)}</h1><p class="lead">${escapeHtml(page.lead)}</p></header><div class="guideBody">${sections}${extra}</div></article>${guideDirectory()}${toolkitDirectory()}${resizerDirectory()}${converterDirectory()}${footer()}</main>`;
}

export function renderNotFoundBody(): string {
  const links = [
    { href: '/', label: 'Image to SVG converter' },
    { href: '/png-to-svg', label: 'PNG to SVG' },
    { href: '/svg-to-png', label: 'SVG to PNG' },
    { href: '/convert-logo-to-svg', label: 'Convert logo to SVG' },
    { href: '/signature-to-svg', label: 'Signature to SVG' },
    { href: '/about', label: 'About Vectraa' },
    { href: '/privacy', label: 'Privacy' },
  ].map((link) => `<a href="${link.href}">${escapeHtml(link.label)}</a>`).join('');
  return `${header([{ href: '/', label: 'Converter' }, { href: '/about', label: 'About' }, { href: '/privacy', label: 'Privacy' }])}<main><article class="guidePage"><header class="guideHero"><p class="eyebrow">404</p><h1>This page is not on Vectraa.</h1><p class="lead">The address does not match a converter, guide, or policy page. The image converter is still on the homepage.</p></header><section class="contentSection converterDirectory"><span class="sectionKicker">TRY ONE OF THESE</span><h2>Popular Vectraa pages</h2><nav>${links}</nav></section></article>${footer()}</main>`;
}

export type RenderedDocument = {
  path: string;
  title: string;
  description: string;
  heading?: string;
  body: string;
  kind: 'home' | 'landing' | 'tool' | 'guide' | 'info' | 'not-found';
  faqs?: Array<{ question: string; answer: string }>;
  lastmod?: string;
  robots: string;
  ogType: 'website' | 'article';
};

export function renderedDocuments(): RenderedDocument[] {
  return [
    {
      path: '/',
      title: HOME_TITLE,
      description: HOME_DESCRIPTION,
      heading: 'Anything → Vector.',
      body: renderHomeBody(),
      kind: 'home',
      faqs: HOME_FAQS,
      robots: 'index,follow,max-image-preview:large',
      ogType: 'website',
    },
    ...LANDING_PAGES.map((page) => ({
      path: page.path,
      title: page.title,
      description: page.description,
      heading: page.heading,
      body: renderLandingBody(page),
      kind: 'landing' as const,
      faqs: page.faqs ?? HOME_FAQS,
      lastmod: page.lastmod,
      robots: 'index,follow,max-image-preview:large',
      ogType: 'website' as const,
    })),
    ...SVG_TOOL_PAGES.map((page) => ({
      path: page.path,
      title: page.title,
      description: page.description,
      heading: page.heading,
      body: renderToolBody(page),
      kind: 'tool' as const,
      faqs: page.faqs,
      lastmod: page.lastmod,
      robots: 'index,follow,max-image-preview:large',
      ogType: 'website' as const,
    })),
    ...PASSPORT_PAGES.map((page) => ({
      path: page.path,
      title: page.title,
      description: page.description,
      heading: page.heading,
      body: renderPassportBody(page),
      kind: 'tool' as const,
      faqs: page.faqs,
      lastmod: page.lastmod,
      robots: 'index,follow,max-image-preview:large',
      ogType: 'website' as const,
    })),
    ...IMAGE_PDF_PAGES.map((page) => ({
      path: page.path,
      title: page.title,
      description: page.description,
      heading: page.heading,
      body: renderImagePdfBody(page),
      kind: 'tool' as const,
      faqs: page.faqs,
      lastmod: page.lastmod,
      robots: 'index,follow,max-image-preview:large',
      ogType: 'website' as const,
    })),
    ...HEIC_PAGES.map((page) => ({
      path: page.path,
      title: page.title,
      description: page.description,
      heading: page.heading,
      body: renderHeicBody(page),
      kind: 'tool' as const,
      faqs: page.faqs,
      lastmod: page.lastmod,
      robots: 'index,follow,max-image-preview:large',
      ogType: 'website' as const,
    })),
    ...DXF_PAGES.map((page) => ({
      path: page.path,
      title: page.title,
      description: page.description,
      heading: page.heading,
      body: renderDxfBody(page),
      kind: 'tool' as const,
      faqs: page.faqs,
      lastmod: page.lastmod,
      robots: 'index,follow,max-image-preview:large',
      ogType: 'website' as const,
    })),
    ...RESIZER_PAGES.map((page) => ({
      path: page.path,
      title: page.title,
      description: page.description,
      heading: page.heading,
      body: renderResizerBody(page),
      kind: 'tool' as const,
      faqs: page.faqs,
      lastmod: page.lastmod,
      robots: 'index,follow,max-image-preview:large',
      ogType: 'website' as const,
    })),
    ...GUIDE_PAGES.map((page) => ({
      path: page.path,
      title: page.title,
      description: page.description,
      heading: page.heading,
      body: renderGuideBody(page),
      kind: 'guide' as const,
      faqs: page.faqs,
      lastmod: page.lastmod,
      robots: 'index,follow,max-image-preview:large',
      ogType: 'article' as const,
    })),
    ...INFO_PAGES.map((page) => ({
      path: page.path,
      title: page.title,
      description: page.description,
      heading: page.heading,
      body: renderInfoBody(page),
      kind: 'info' as const,
      robots: 'index,follow,max-image-preview:large',
      ogType: 'website' as const,
    })),
  ];
}

export const NOT_FOUND_DOCUMENT: RenderedDocument = {
  path: '/404',
  title: 'Page not found | Vectraa',
  description: 'This Vectraa address does not exist. Open the free image-to-SVG converter or choose another page.',
  heading: 'This page is not on Vectraa.',
  body: renderNotFoundBody(),
  kind: 'not-found',
  robots: 'noindex',
  ogType: 'website',
};
