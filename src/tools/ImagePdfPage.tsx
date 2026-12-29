import { useEffect, useRef, useState } from 'react';
import { FaqList, SiteFooter , AllToolsDirectory, HowToBlock } from '../marketing/SiteChrome';
import { applyPageMetadata } from '../marketing/metadata';
import type { ImagePdfPage as ImagePdfCopy } from '../marketing/imagePdf';
import { fileToJpegPage, imagesToPdf, isPdfImage, type PdfOrientation, type PdfPageSize } from '../pdf/imagesToPdf';

type Item = { id: string; file: File; url: string };

export function ImagePdfPage({ page }: { page: ImagePdfCopy }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [pageSize, setPageSize] = useState<PdfPageSize>('a4');
  const [orientation, setOrientation] = useState<PdfOrientation>('auto');
  const [marginMm, setMarginMm] = useState(10);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);

  useEffect(() => {
    applyPageMetadata({ imagePdf: page });
  }, [page]);

  useEffect(() => () => {
    for (const item of items) URL.revokeObjectURL(item.url);
  }, [items]);

  function addFiles(files: FileList | File[]) {
    const chosen = Array.from(files);
    const rejected = chosen.find((file) => !isPdfImage(file));
    if (rejected) {
      setError(`${rejected.name} is not a JPG or PNG.`);
      return;
    }
    setError(null);
    setItems((current) => [...current, ...chosen.map((file) => ({ id: `${file.name}-${file.size}-${crypto.randomUUID()}`, file, url: URL.createObjectURL(file) }))]);
  }

  function move(id: string, direction: -1 | 1) {
    setItems((current) => {
      const index = current.findIndex((item) => item.id === id);
      const nextIndex = index + direction;
      if (index < 0 || nextIndex < 0 || nextIndex >= current.length) return current;
      const next = current.slice();
      const [item] = next.splice(index, 1);
      next.splice(nextIndex, 0, item);
      return next;
    });
  }

  function dropOn(targetId: string) {
    if (!dragId || dragId === targetId) return;
    setItems((current) => {
      const from = current.findIndex((item) => item.id === dragId);
      const to = current.findIndex((item) => item.id === targetId);
      if (from < 0 || to < 0) return current;
      const next = current.slice();
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
    setDragId(null);
  }

  async function download() {
    if (items.length === 0) return;
    setBusy(true);
    setError(null);
    try {
      const pages = [];
      for (const item of items) pages.push(await fileToJpegPage(item.file));
      const pdf = imagesToPdf(pages, { pageSize, orientation, marginMm });
      const copy = new Uint8Array(pdf.byteLength);
      copy.set(pdf);
      const blob = new Blob([copy], { type: 'application/pdf' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'images.pdf';
      link.click();
      URL.revokeObjectURL(link.href);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not build the PDF.');
    } finally {
      setBusy(false);
    }
  }

  return <main>
    <header className="nav"><a className="brand" href="/">Vectraa<span>.</span></a><nav className="navLinks"><a href="/">Converter</a><a href="/image-to-pdf">Image to PDF</a><a href="/jpg-to-pdf">JPG to PDF</a><a href="/png-to-pdf">PNG to PDF</a><a href="/privacy">Privacy</a></nav><div className="privacy">Private by design · processed on your device</div></header>
    <section className="hero toolHero"><p className="eyebrow">{page.eyebrow}</p><h1>{page.heading}</h1><p className="lead">{page.lead}</p></section>
    <section className="toolStudio" aria-label={page.heading}>
      <div className="toolCard">
        <div className="cardHead"><span>IMAGES</span><span className="score">{items.length} page{items.length === 1 ? '' : 's'}</span></div>
        <input ref={inputRef} hidden multiple type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png" onChange={(event) => { if (event.target.files) addFiles(event.target.files); event.currentTarget.value = ''; }} />
        <button className="drop" type="button" onClick={() => inputRef.current?.click()}><span className="uploadIcon">↑</span><strong>Drop JPG or PNG images here</strong><small>Add several files. Drag a row to reorder. Processing stays in your browser.</small></button>
        <ol className="pdfOrder">
          {items.map((item, index) => <li key={item.id} draggable onDragStart={() => setDragId(item.id)} onDragOver={(event) => event.preventDefault()} onDrop={() => dropOn(item.id)}>
            <img src={item.url} alt="" />
            <span>{index + 1}. {item.file.name}</span>
            <button type="button" onClick={() => move(item.id, -1)} aria-label={`Move ${item.file.name} up`}>Up</button>
            <button type="button" onClick={() => move(item.id, 1)} aria-label={`Move ${item.file.name} down`}>Down</button>
          </li>)}
        </ol>
      </div>
      <div className="toolCard">
        <div className="cardHead"><span>PDF</span></div>
        {items[0] ? <div className="canvas checker"><img src={items[0].url} alt="First page preview" /></div> : <div className="empty"><span>◇</span><strong>The first page will appear here</strong><small>A4, Letter or fit to the image.</small></div>}
      </div>
    </section>
    <section className="toolControls">
      <label>Page size<select aria-label="Page size" value={pageSize} onChange={(event) => setPageSize(event.target.value as PdfPageSize)}><option value="a4">A4</option><option value="letter">Letter</option><option value="fit">Fit to image</option></select></label>
      <label>Orientation<select aria-label="Orientation" value={orientation} onChange={(event) => setOrientation(event.target.value as PdfOrientation)}><option value="auto">Automatic</option><option value="portrait">Portrait</option><option value="landscape">Landscape</option></select></label>
      <label>Margin <b>{marginMm} mm</b><input aria-label="Margin in millimetres" type="range" min={0} max={30} step={1} value={marginMm} onChange={(event) => setMarginMm(Number(event.target.value))} /></label>
      <div className="actions"><button className="primary" type="button" disabled={items.length === 0 || busy} onClick={() => void download()}>{busy ? 'Building PDF…' : 'Download PDF'}</button></div>
      {error && <div role="alert" className="error">{error}</div>}
    </section>
    <section className="contentSection landingContent"><span className="sectionKicker">HOW THIS TOOL WORKS</span><h2>{page.heading}</h2><p className="sectionLead">{page.intro}</p><div className="contentGrid">{page.benefits.map((benefit, index) => <article key={benefit.title}><b>0{index + 1}</b><h3>{benefit.title}</h3><p>{benefit.body}</p></article>)}</div><div className="guideBody landingArticle">{page.sections.map((section) => <section key={section.heading}><h2>{section.heading}</h2>{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>)}</div></section>
    <HowToBlock path={page.path} /><section id="faq" className="contentSection"><span className="sectionKicker">FAQ</span><h2>Useful answers before you convert.</h2><FaqList items={page.faqs} /></section>
    <section className="contentSection converterDirectory"><span className="sectionKicker">PDF TOOLS</span><h2>Related converters</h2><nav>{page.related.map((link) => <a key={link.path} href={link.path}>{link.label}</a>)}</nav></section>
    <AllToolsDirectory currentPath={page.path} />
    <SiteFooter />
  </main>;
}
