import type { ReactNode } from 'react';
import type { Faq } from './faq';
import type { LandingPage } from './landing';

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

export function SiteFooter({ extra }: { extra?: ReactNode }) {
  return <footer className="footer"><div><a className="brand" href="/">Vectraa<span>.</span></a><p>Private, browser-based image vectorization. No account and no watermark.</p></div><nav><a href="/about">About</a><a href="/privacy">Privacy</a><a href="/#faq">FAQ</a><a href="/sitemap.xml">Sitemap</a>{extra}</nav></footer>;
}
