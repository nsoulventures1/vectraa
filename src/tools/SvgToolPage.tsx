import { useEffect, useMemo, useRef, useState } from 'react';
import { FaqList, SiteFooter , AllToolsDirectory, HowToBlock } from '../marketing/SiteChrome';
import { SVG_TOOL_PAGES, type SvgToolPage as ToolPage } from '../marketing/tools';
import { extractSvgColors, replaceSvgColor } from '../svg/colors';
import { optimizeSvg } from '../svg/optimizeSvg';
import { downloadName, formatBytes, readSvgSize, setSvgPixelSize, svgByteLength } from '../svg/parseSvg';
import { downloadBlob, svgToPdfBlob, svgToPngBlob } from '../svg/raster';
import { sanitizeUserSvg } from '../svg/sanitizeUserSvg';
import { downloadSvg } from '../vector/exportSvg';
import './tools.css';

const SAMPLES = [
  { href: '/examples/jpg-logo.svg', label: 'Sample mark' },
  { href: '/examples/nsoul-stamp.svg', label: 'Complex stamp' },
  { href: '/examples/sample-wordmark.svg', label: 'SVG with text' },
];

type BackgroundMode = 'transparent' | 'color';

export function SvgToolPage({ page }: { page: ToolPage }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [sourceName, setSourceName] = useState('vectraa.svg');
  const [svg, setSvg] = useState('');
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [scale, setScale] = useState(2);
  const [customWidth, setCustomWidth] = useState('');
  const [customHeight, setCustomHeight] = useState('');
  const [backgroundMode, setBackgroundMode] = useState<BackgroundMode>(page.id === 'pdf' ? 'color' : 'transparent');
  const [background, setBackground] = useState('#ffffff');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [compressed, setCompressed] = useState<ReturnType<typeof optimizeSvg> | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);

  const size = useMemo(() => (svg ? readSvgSize(svg) : null), [svg]);
  const colors = useMemo(() => (svg ? extractSvgColors(svg) : []), [svg]);
  const exportSize = useMemo(() => {
    if (!size) return null;
    const width = customWidth ? Number(customWidth) : size.width * scale;
    const height = customHeight ? Number(customHeight) : size.height * scale;
    if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return null;
    return { width: Math.round(width), height: Math.round(height) };
  }, [size, scale, customWidth, customHeight]);

  useEffect(() => {
    if (!svg) {
      setPreviewUrl(null);
      return;
    }
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [svg]);

  useEffect(() => {
    if (page.id !== 'compress' || !svg) {
      setCompressed(null);
      return;
    }
    setCompressed(optimizeSvg(svg));
  }, [page.id, svg]);

  useEffect(() => {
    function onPaste(event: ClipboardEvent) {
      const file = Array.from(event.clipboardData?.files ?? []).find((item) => item.type === 'image/svg+xml' || item.name.endsWith('.svg'));
      if (file) {
        event.preventDefault();
        void openFile(file);
        return;
      }
      const text = event.clipboardData?.getData('text') ?? '';
      if (/<svg[\s>]/i.test(text)) {
        event.preventDefault();
        applySvg(text, 'pasted.svg');
      }
    }
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  });

  function applySvg(next: string, name?: string) {
    try {
      const clean = sanitizeUserSvg(next);
      setSvg(clean.svg);
      setDraft(clean.svg);
      setWarnings(clean.warnings);
      setError(null);
      if (name) setSourceName(name);
      const nextSize = readSvgSize(clean.svg);
      setCustomWidth('');
      setCustomHeight('');
      setSelectedColor(extractSvgColors(clean.svg)[0] ?? null);
      if (page.id === 'editor') {
        setCustomWidth(String(Math.round(nextSize.width)));
        setCustomHeight(String(Math.round(nextSize.height)));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read that SVG.');
    }
  }

  async function openFile(file?: File) {
    if (!file) return;
    const text = await file.text();
    applySvg(text, file.name);
  }

  async function loadSample(href: string, label: string) {
    const response = await fetch(href);
    if (!response.ok) {
      setError('Could not load the sample SVG.');
      return;
    }
    applySvg(await response.text(), `${label.toLowerCase().replace(/\s+/g, '-')}.svg`);
  }

  function onDraftChange(value: string) {
    setDraft(value);
    if (page.id !== 'editor') return;
    window.clearTimeout((onDraftChange as { timer?: number }).timer);
    (onDraftChange as { timer?: number }).timer = window.setTimeout(() => applySvg(value, sourceName), 180);
  }

  async function downloadPng() {
    if (!svg || !exportSize) return;
    setBusy(true);
    try {
      const blob = await svgToPngBlob(svg, {
        width: exportSize.width,
        height: exportSize.height,
        background: backgroundMode === 'transparent' ? null : background,
      });
      downloadBlob(blob, downloadName(sourceName, 'png'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PNG export failed.');
    } finally {
      setBusy(false);
    }
  }

  async function downloadPdf() {
    if (!svg || !exportSize) return;
    setBusy(true);
    try {
      const blob = await svgToPdfBlob(svg, {
        width: exportSize.width,
        height: exportSize.height,
        background: backgroundMode === 'transparent' ? '#ffffff' : background,
      });
      downloadBlob(blob, downloadName(sourceName, 'pdf'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF export failed.');
    } finally {
      setBusy(false);
    }
  }

  function downloadEdited() {
    if (!svg) return;
    downloadSvg(svg, downloadName(sourceName, 'svg'));
  }

  function downloadCompressed() {
    if (!compressed) return;
    downloadSvg(compressed.svg, downloadName(sourceName, 'svg').replace(/\.svg$/, '-optimized.svg'));
  }

  function applySize() {
    if (!svg) return;
    const width = Number(customWidth);
    const height = Number(customHeight);
    if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
      setError('Enter a width and height greater than zero.');
      return;
    }
    applySvg(setSvgPixelSize(svg, width, height), sourceName);
  }

  function applyColor(next: string) {
    if (!svg || !selectedColor) return;
    applySvg(replaceSvgColor(svg, selectedColor, next), sourceName);
    setSelectedColor(next);
  }

  return <main>
    <header className="nav">
      <a className="brand" href="/">Vectraa<span>.</span></a>
      <nav className="navLinks">
        <a href="/">Converter</a>
        <a href="/image-resizer-kb">Resize in KB</a>
        <a href="/svg-to-png">SVG to PNG</a>
        <a href="/svg-to-pdf">SVG to PDF</a>
        <a href="/svg-editor">SVG editor</a>
        <a href="/svg-compressor">Compressor</a>
      </nav>
      <div className="privacy">Runs on this device · no upload</div>
    </header>
    <section className="hero toolHero">
      <p className="eyebrow">{page.eyebrow}</p>
      <h1>{page.heading}</h1>
      <p className="lead">{page.lead}</p>
    </section>
    <section className="toolStudio" aria-label={page.heading}>
      <div className="toolCard">
        <div className="cardHead"><span>SVG SOURCE</span>{svg && <button type="button" onClick={() => inputRef.current?.click()}>Replace</button>}</div>
        <input ref={inputRef} hidden type="file" accept=".svg,image/svg+xml" onChange={(event) => { void openFile(event.target.files?.[0]); event.currentTarget.value = ''; }} />
        {!svg && <button type="button" className="drop" onClick={() => inputRef.current?.click()} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); void openFile(event.dataTransfer.files[0]); }}>
          <span className="uploadIcon">↑</span>
          <strong>Drop an SVG here</strong>
          <small>Open a file, paste markup, or try a sample. Processing stays in your browser. There is no upload and no daily cap.</small>
        </button>}
        {(svg || page.id === 'editor') && <textarea className="svgCode" aria-label="SVG markup" value={draft} onChange={(event) => onDraftChange(event.target.value)} placeholder="Paste SVG markup here" spellCheck={false} />}
        <div className="toolSamples">
          {SAMPLES.map((sample) => <button key={sample.href} type="button" onClick={() => void loadSample(sample.href, sample.label)}>{sample.label}</button>)}
          {!svg && <button type="button" onClick={() => inputRef.current?.click()}>Choose file</button>}
        </div>
      </div>
      <div className="toolCard">
        <div className="cardHead"><span>PREVIEW</span>{size && <span className="score">{Math.round(size.width)}×{Math.round(size.height)}</span>}</div>
        {previewUrl ? <div className="canvas checker"><img src={previewUrl} alt="SVG preview" /></div> : <div className="empty"><span>◇</span><strong>The preview will appear here</strong><small>Vectraa paints a cleaned copy of the SVG in your browser.</small></div>}
      </div>
    </section>
    <section className="toolControls">
      {(page.id === 'png' || page.id === 'pdf') && <>
        <label>Scale
          <select value={scale} onChange={(event) => setScale(Number(event.target.value))} disabled={!svg}>
            {[1, 2, 3, 4].map((value) => <option key={value} value={value}>{value}×</option>)}
          </select>
        </label>
        <label>Width <input aria-label="Export width" inputMode="numeric" value={customWidth} placeholder={exportSize ? String(exportSize.width) : 'auto'} onChange={(event) => setCustomWidth(event.target.value)} disabled={!svg} /></label>
        <label>Height <input aria-label="Export height" inputMode="numeric" value={customHeight} placeholder={exportSize ? String(exportSize.height) : 'auto'} onChange={(event) => setCustomHeight(event.target.value)} disabled={!svg} /></label>
        {page.id === 'png' && <label>Background
          <select value={backgroundMode} onChange={(event) => setBackgroundMode(event.target.value as BackgroundMode)} disabled={!svg}>
            <option value="transparent">Transparent</option>
            <option value="color">Colour</option>
          </select>
        </label>}
        {(page.id === 'pdf' || backgroundMode === 'color') && <label>Colour <input aria-label="Background colour" type="color" value={background} onChange={(event) => { setBackground(event.target.value); setBackgroundMode('color'); }} disabled={!svg} /></label>}
        <div className="actions">
          {page.id === 'png' && <button className="primary" disabled={!svg || busy} onClick={() => void downloadPng()}>{busy ? 'Painting PNG…' : 'Download PNG'}</button>}
          {page.id === 'pdf' && <button className="primary" disabled={!svg || busy} onClick={() => void downloadPdf()}>{busy ? 'Writing PDF…' : 'Download PDF'}</button>}
        </div>
      </>}
      {page.id === 'editor' && <>
        <label>Width <input aria-label="SVG width" inputMode="numeric" value={customWidth} onChange={(event) => setCustomWidth(event.target.value)} disabled={!svg} /></label>
        <label>Height <input aria-label="SVG height" inputMode="numeric" value={customHeight} onChange={(event) => setCustomHeight(event.target.value)} disabled={!svg} /></label>
        <button className="secondary" disabled={!svg} onClick={applySize}>Apply size</button>
        {colors.length > 0 && <div className="toolColors" aria-label="SVG colours">{colors.map((color) => <button key={color} type="button" className={selectedColor === color ? 'selected' : ''} style={{ background: color }} title={color} onClick={() => setSelectedColor(color)} />)}</div>}
        {selectedColor && <label>Fill <input aria-label="Replacement colour" type="color" value={toColorInput(selectedColor)} onChange={(event) => applyColor(event.target.value)} /></label>}
        <div className="actions"><button className="primary" disabled={!svg} onClick={downloadEdited}>Download SVG</button></div>
      </>}
      {page.id === 'compress' && compressed && <div className="compressStats">
        <span><b>{formatBytes(compressed.beforeBytes)}</b> before</span>
        <span><b>{formatBytes(compressed.afterBytes)}</b> after</span>
        <span><b>{Math.round(compressed.savedRatio * 100)}%</b> smaller</span>
        <button className="primary" onClick={downloadCompressed}>Download optimized SVG</button>
      </div>}
      {svg && page.id !== 'compress' && <p className="toolMeta">{formatBytes(svgByteLength(svg))} · processed locally</p>}
    </section>
    {warnings[0] && <p className="describeNote" role="status">{warnings[0]}</p>}
    {error && <div role="alert" className="error">{error}</div>}
    {svg && <section className="toolNext">
      <span className="sectionKicker">NEXT STEP</span>
      <nav>
        {page.id !== 'png' && <a href="/svg-to-png">Download as PNG</a>}
        {page.id !== 'pdf' && <a href="/svg-to-pdf">Download as PDF</a>}
        {page.id !== 'editor' && <a href="/svg-editor">Edit this SVG</a>}
        {page.id !== 'compress' && <a href="/svg-compressor">Compress this SVG</a>}
        <a href="/svg-to-dxf">SVG to DXF</a>
        <a href="/">Trace an image to SVG</a>
      </nav>
    </section>}
    <section className="contentSection landingContent">
      <span className="sectionKicker">HOW THIS TOOL WORKS</span>
      <h2>{page.heading}</h2>
      <p className="sectionLead">{page.intro}</p>
      <div className="contentGrid">{page.benefits.map((benefit, index) => <article key={benefit.title}><b>0{index + 1}</b><h3>{benefit.title}</h3><p>{benefit.body}</p></article>)}</div>
      <div className="guideBody landingArticle">{page.sections.map((section) => <section key={section.heading}><h2>{section.heading}</h2>{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}{section.tips && <ul>{section.tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>}</section>)}</div>
    </section>
    <HowToBlock path={page.path} /><section id="faq" className="contentSection"><span className="sectionKicker">FAQ</span><h2>Useful answers before you export.</h2><FaqList items={page.faqs} /></section>
    <section className="contentSection converterDirectory"><span className="sectionKicker">SVG TOOLKIT</span><h2>Other free SVG tools</h2><nav>{SVG_TOOL_PAGES.filter((item) => item.path !== page.path).map((item) => <a key={item.path} href={item.path}>{item.heading}</a>)}<a href="/">Image to SVG converter</a></nav></section>
    <AllToolsDirectory currentPath={page.path} />
    <SiteFooter />
  </main>;
}

function toColorInput(value: string): string {
  if (/^#[0-9a-f]{6}$/i.test(value)) return value;
  if (/^#[0-9a-f]{3}$/i.test(value)) return `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`;
  const rgb = value.match(/rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/i);
  if (!rgb) return '#1f5536';
  return `#${[rgb[1], rgb[2], rgb[3]].map((part) => Number(part).toString(16).padStart(2, '0')).join('')}`;
}
