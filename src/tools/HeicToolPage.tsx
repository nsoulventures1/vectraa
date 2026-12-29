import { useEffect, useRef, useState } from 'react';
import { FaqList, SiteFooter , AllToolsDirectory, HowToBlock } from '../marketing/SiteChrome';
import { applyPageMetadata } from '../marketing/metadata';
import type { HeicPage } from '../marketing/heic';
import { heicToBlob, isHeicFile } from '../heic/decodeHeic';
import { zipStore } from '../heic/zip';
import { downloadName } from '../svg/parseSvg';

type Converted = { name: string; blob: Blob; url: string };

export function HeicToolPage({ page }: { page: HeicPage }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [quality, setQuality] = useState(0.9);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<Converted[]>([]);
  const [pending, setPending] = useState<File[]>([]);

  useEffect(() => {
    applyPageMetadata({ heic: page });
  }, [page]);

  useEffect(() => () => {
    for (const result of results) URL.revokeObjectURL(result.url);
  }, [results]);

  async function convert(files: FileList | File[], nextQuality = quality) {
    const chosen = Array.from(files);
    if (chosen.length === 0) return;
    setPending(chosen);
    setBusy(true);
    setError(null);
    for (const result of results) URL.revokeObjectURL(result.url);
    setResults([]);
    try {
      const next: Converted[] = [];
      for (const file of chosen) {
        if (!isHeicFile(file)) throw new Error(`${file.name} is not a HEIC or HEIF photo.`);
        const blob = await heicToBlob(file, page.format, nextQuality);
        const extension = page.format === 'image/png' ? 'png' : 'jpg';
        const base = downloadName(file.name, extension);
        const taken = new Set(next.map((item) => item.name));
        let name = base;
        let copy = 2;
        while (taken.has(name)) {
          name = base.replace(/(\.[^.]+)$/, `-${copy}$1`);
          copy += 1;
        }
        next.push({ name, blob, url: URL.createObjectURL(blob) });
      }
      setResults(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not convert these photos.');
    } finally {
      setBusy(false);
    }
  }

  async function download() {
    if (results.length === 1) {
      save(results[0].blob, results[0].name);
      return;
    }
    const entries = await Promise.all(results.map(async (result) => ({ name: result.name, data: new Uint8Array(await result.blob.arrayBuffer()) })));
    const zip = zipStore(entries);
    const copy = new Uint8Array(zip.byteLength);
    copy.set(zip);
    save(new Blob([copy], { type: 'application/zip' }), page.format === 'image/png' ? 'heic-to-png.zip' : 'heic-to-jpg.zip');
  }

  return <main>
    <header className="nav"><a className="brand" href="/">Vectraa<span>.</span></a><nav className="navLinks"><a href="/">Converter</a><a href="/heic-to-jpg">HEIC to JPG</a><a href="/heic-to-png">HEIC to PNG</a><a href="/image-resizer-kb">Resize in KB</a><a href="/privacy">Privacy</a></nav><div className="privacy">Private by design · processed on your device</div></header>
    <section className="hero toolHero"><p className="eyebrow">{page.eyebrow}</p><h1>{page.heading}</h1><p className="lead">{page.lead}</p></section>
    <section className="toolStudio" aria-label={page.heading}>
      <div className="toolCard">
        <div className="cardHead"><span>HEIC PHOTOS</span></div>
        <input ref={inputRef} hidden multiple type="file" accept=".heic,.heif,image/heic,image/heif" onChange={(event) => { if (event.target.files) void convert(event.target.files); event.currentTarget.value = ''; }} />
        <button className="drop" type="button" onClick={() => inputRef.current?.click()}><span className="uploadIcon">↑</span><strong>{busy ? 'Converting…' : 'Drop HEIC photos here'}</strong><small>One photo or a batch. Processing stays in your browser. There is no upload and no daily cap.</small></button>
      </div>
      <div className="toolCard">
        <div className="cardHead"><span>CONVERTED</span>{results.length > 0 && <span className="score">{results.length} file{results.length === 1 ? '' : 's'}</span>}</div>
        {results[0] ? <div className="canvas checker"><img src={results[0].url} alt="Converted photo preview" /></div> : <div className="empty"><span>◇</span><strong>The converted photo will appear here</strong><small>JPG or PNG, depending on this page.</small></div>}
      </div>
    </section>
    <section className="toolControls">
      {page.format === 'image/jpeg' && <label>JPEG quality <b>{Math.round(quality * 100)}</b><input aria-label="JPEG quality" type="range" min={0.4} max={1} step={0.05} value={quality} onChange={(event) => { const next = Number(event.target.value); setQuality(next); if (pending.length) void convert(pending, next); }} /></label>}
      <div className="actions"><button className="primary" type="button" disabled={results.length === 0 || busy} onClick={() => void download()}>{results.length > 1 ? 'Download ZIP' : 'Download'}</button></div>
      {results.length > 0 && <p className="compressStats" role="status"><span>Converted <b>{results.length}</b></span><span>First file <b>{results[0].name}</b></span></p>}
      {error && <div role="alert" className="error">{error}</div>}
      <p className="toolMeta">HEIC decoding uses libheif and libde265, served from Vectraa as separate LGPL-3.0 files. <a href="/vendor/libheif/LICENSE">License</a> · <a href="/vendor/libheif/SOURCE.txt">Source and replacement</a>.</p>
    </section>
    <section className="contentSection landingContent"><span className="sectionKicker">HOW THIS TOOL WORKS</span><h2>{page.heading}</h2><p className="sectionLead">{page.intro}</p><div className="contentGrid">{page.benefits.map((benefit, index) => <article key={benefit.title}><b>0{index + 1}</b><h3>{benefit.title}</h3><p>{benefit.body}</p></article>)}</div><div className="guideBody landingArticle">{page.sections.map((section) => <section key={section.heading}><h2>{section.heading}</h2>{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>)}</div></section>
    <HowToBlock path={page.path} /><section id="faq" className="contentSection"><span className="sectionKicker">FAQ</span><h2>Useful answers before you convert.</h2><FaqList items={page.faqs} /></section>
    <section className="contentSection converterDirectory"><span className="sectionKicker">HEIC TOOLS</span><h2>Related converters</h2><nav>{page.related.map((link) => <a key={link.path} href={link.path}>{link.label}</a>)}</nav></section>
    <AllToolsDirectory currentPath={page.path} />
    <SiteFooter />
  </main>;
}

function save(blob: Blob, name: string) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  URL.revokeObjectURL(link.href);
}
