import { useEffect, useMemo, useRef, useState } from 'react';
import { AFFILIATE_DISCLOSURE, CREATIVE_FABRICA_URL } from '../marketing/guides';
import { FaqList, SiteFooter , AllToolsDirectory, HowToBlock } from '../marketing/SiteChrome';
import { applyPageMetadata } from '../marketing/metadata';
import type { DxfPage } from '../marketing/dxf';
import { svgToDxf, type SvgToDxfResult } from '../dxf/svgToDxf';
import type { DxfUnit } from '../dxf/writeDxf';
import { downloadName } from '../svg/parseSvg';
import { sanitizeUserSvg } from '../svg/sanitizeUserSvg';
import { JsVectorEngine } from '../vector/JsVectorEngine';
import { DEFAULT_OPTIONS } from '../vector/presets';

const engine = new JsVectorEngine();

export function DxfToolPage({ page }: { page: DxfPage }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [svg, setSvg] = useState('');
  const [sourceName, setSourceName] = useState(page.kind === 'svg' ? 'vectraa.svg' : 'vectraa.png');
  const [preview, setPreview] = useState<string | null>(null);
  const [unit, setUnit] = useState<DxfUnit>('mm');
  const [dpi, setDpi] = useState('96');
  const [scale, setScale] = useState('1');
  const [tolerance, setTolerance] = useState('0.1');
  const [dropFills, setDropFills] = useState(true);
  const [dropText, setDropText] = useState(true);
  const [layersByColor, setLayersByColor] = useState(true);
  const [result, setResult] = useState<SvgToDxfResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    applyPageMetadata({ dxf: page });
  }, [page]);

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const options = useMemo(() => ({
    unit,
    dpi: Number(dpi) || 96,
    scale: Number(scale) || 1,
    tolerance: Number(tolerance) || 0.1,
    dropFills,
    dropText,
    layersByColor,
  }), [unit, dpi, scale, tolerance, dropFills, dropText, layersByColor]);

  function showSvg(next: string, name: string) {
    const clean = sanitizeUserSvg(next);
    setSvg(clean.svg);
    setSourceName(name);
    setResult(null);
    setError(null);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(URL.createObjectURL(new Blob([clean.svg], { type: 'image/svg+xml;charset=utf-8' })));
  }

  async function openFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      if (page.kind === 'svg') {
        showSvg(await file.text(), file.name);
      } else {
        const traced = await engine.vectorize(file, DEFAULT_OPTIONS.logo);
        showSvg(traced.svg, file.name);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not open this file.');
    } finally {
      setBusy(false);
    }
  }

  function convert() {
    if (!svg) return;
    try {
      setResult(svgToDxf(svg, options));
      setError(null);
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : 'Could not write a DXF from this file.');
    }
  }

  function download() {
    if (!result) return;
    const blob = new Blob([result.dxf], { type: 'application/dxf' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = downloadName(sourceName, 'dxf');
    link.click();
    URL.revokeObjectURL(link.href);
  }

  return <main>
    <header className="nav"><a className="brand" href="/">Vectraa<span>.</span></a><nav className="navLinks"><a href="/">Converter</a><a href="/svg-to-dxf">SVG to DXF</a><a href="/png-to-dxf">PNG to DXF</a><a href="/svg-to-png">SVG to PNG</a><a href="/privacy">Privacy</a></nav><div className="privacy">Private by design · processed on your device</div></header>
    <section className="hero toolHero"><p className="eyebrow">{page.eyebrow}</p><h1>{page.heading}</h1><p className="lead">{page.lead}</p></section>
    <section className="toolStudio" aria-label={page.heading}>
      <div className="toolCard">
        <div className="cardHead"><span>{page.kind === 'svg' ? 'SVG SOURCE' : 'IMAGE SOURCE'}</span></div>
        <input ref={inputRef} hidden type="file" accept={page.kind === 'svg' ? '.svg,image/svg+xml' : 'image/jpeg,image/png,image/webp'} onChange={(event) => { void openFile(event.target.files?.[0]); event.currentTarget.value = ''; }} />
        <button className="drop" type="button" onClick={() => inputRef.current?.click()}><span className="uploadIcon">↑</span><strong>{busy ? 'Working…' : svg ? sourceName : page.kind === 'svg' ? 'Drop an SVG here' : 'Drop a PNG, JPG or WebP'}</strong><small>{svg ? 'File opened on this device. Choose another file to replace it.' : 'Processing stays in your browser. There is no upload and no daily cap.'}</small></button>
      </div>
      <div className="toolCard">
        <div className="cardHead"><span>PREVIEW</span>{result && <span className="score">{result.entityCount} entities</span>}</div>
        {preview ? <div className="canvas checker"><img src={preview} alt="Artwork preview" /></div> : <div className="empty"><span>◇</span><strong>The preview will appear here</strong><small>The DXF is written from these paths.</small></div>}
      </div>
    </section>
    <section className="toolControls">
      <label>Units<select value={unit} onChange={(event) => setUnit(event.target.value as DxfUnit)}><option value="mm">Millimetres</option><option value="in">Inches</option><option value="px">Pixels</option></select></label>
      <label>DPI<input inputMode="numeric" value={dpi} onChange={(event) => setDpi(event.target.value)} /></label>
      <label>Scale<input inputMode="decimal" value={scale} onChange={(event) => setScale(event.target.value)} /></label>
      <label>Curve tolerance<input inputMode="decimal" value={tolerance} onChange={(event) => setTolerance(event.target.value)} /></label>
      <label className="checkLabel"><input type="checkbox" checked={dropFills} onChange={(event) => setDropFills(event.target.checked)} /> Drop fills</label>
      <label className="checkLabel"><input type="checkbox" checked={dropText} onChange={(event) => setDropText(event.target.checked)} /> Drop text</label>
      <label className="checkLabel"><input type="checkbox" checked={layersByColor} onChange={(event) => setLayersByColor(event.target.checked)} /> Layers by colour</label>
      <div className="actions"><button className="primary" type="button" disabled={!svg || busy} onClick={convert}>Convert to DXF</button><button className="secondary" type="button" disabled={!result} onClick={download}>Download DXF</button></div>
      {result && <p className="compressStats" role="status"><span>Size <b>{result.width.toFixed(2)} × {result.height.toFixed(2)} {result.unit}</b></span><span>Entities <b>{result.entityCount}</b></span></p>}
      {result?.warnings.map((warning) => <p className="toolMeta" key={warning}>{warning}</p>)}
      {error && <div role="alert" className="error">{error}</div>}
    </section>
    <section className="contentSection landingContent"><span className="sectionKicker">HOW THIS TOOL WORKS</span><h2>{page.heading}</h2><p className="sectionLead">{page.intro}</p><div className="contentGrid">{page.benefits.map((benefit, index) => <article key={benefit.title}><b>0{index + 1}</b><h3>{benefit.title}</h3><p>{benefit.body}</p></article>)}</div><div className="guideBody landingArticle">{page.sections.map((section) => <section key={section.heading}><h2>{section.heading}</h2>{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}{section.tips && <ul>{section.tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>}</section>)}</div></section>
    <section className="guideTools"><h2>Tools I use</h2><p className="affiliateDisclosure">{AFFILIATE_DISCLOSURE}</p><ul><li><a href={CREATIVE_FABRICA_URL} rel="sponsored nofollow noopener" target="_blank">Cut-file SVG bundle</a> Start from a simple cut file when a photo is too detailed for the machine.</li></ul></section>
    <HowToBlock path={page.path} /><section id="faq" className="contentSection"><span className="sectionKicker">FAQ</span><h2>Useful answers before you cut.</h2><FaqList items={page.faqs} /></section>
    <section className="contentSection converterDirectory"><span className="sectionKicker">DXF TOOLS</span><h2>Related converters</h2><nav>{page.related.map((link) => <a key={link.path} href={link.path}>{link.label}</a>)}</nav></section>
    <AllToolsDirectory currentPath={page.path} />
    <SiteFooter />
  </main>;
}
