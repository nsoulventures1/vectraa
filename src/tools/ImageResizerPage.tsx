import { useEffect, useMemo, useRef, useState } from 'react';
import { FaqList, SiteFooter , AllToolsDirectory, HowToBlock } from '../marketing/SiteChrome';
import { applyPageMetadata } from '../marketing/metadata';
import type { ResizerPage } from '../marketing/resizer';
import { RESIZE_PRESETS, type ResizePreset } from '../resize/presets';
import { resizeImageToTarget, type CropBox, type OutputFormat, type ResizeResult } from '../resize/processImage';
import { formatKb, lengthToPixels } from '../resize/units';

type Unit = 'px' | 'cm' | 'mm';

export function ImageResizerPage({ page }: { page: ResizerPage }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [result, setResult] = useState<ResizeResult | null>(null);
  const [minKb, setMinKb] = useState(String(page.defaultMinKb || ''));
  const [maxKb, setMaxKb] = useState(String(page.defaultMaxKb));
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [unit, setUnit] = useState<Unit>('px');
  const [dpi, setDpi] = useState('200');
  const [format, setFormat] = useState<OutputFormat>('image/jpeg');
  const [rotate, setRotate] = useState<0 | 90 | 180 | 270>(0);
  const [cropOn, setCropOn] = useState(false);
  const [crop, setCrop] = useState({ x: 0, y: 0, width: 100, height: 100 });
  const [whiteBackground, setWhiteBackground] = useState(true);
  const [signatureCleanup, setSignatureCleanup] = useState(page.signature);
  const [presetNote, setPresetNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [natural, setNatural] = useState({ width: 0, height: 0 });

  useEffect(() => {
    applyPageMetadata({ resizer: page });
  }, [page]);

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
    if (resultUrl) URL.revokeObjectURL(resultUrl);
  }, [preview, resultUrl]);

  const pixelSize = useMemo(() => {
    try {
      const dpiValue = Number(dpi) || 200;
      const w = width.trim() ? lengthToPixels(Number(width), unit, dpiValue) : undefined;
      const h = height.trim() ? lengthToPixels(Number(height), unit, dpiValue) : undefined;
      return { width: w, height: h };
    } catch {
      return { width: undefined, height: undefined };
    }
  }, [width, height, unit, dpi]);

  function choose(next: File | undefined) {
    if (!next) return;
    setError(null);
    setResult(null);
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    setResultUrl(null);
    if (preview) URL.revokeObjectURL(preview);
    const url = URL.createObjectURL(next);
    setFile(next);
    setPreview(url);
    const image = new Image();
    image.onload = () => setNatural({ width: image.naturalWidth, height: image.naturalHeight });
    image.src = url;
  }

  function applyPreset(preset: ResizePreset) {
    setMinKb(String(preset.minKb));
    setMaxKb(String(preset.maxKb));
    setFormat('image/jpeg');
    setSignatureCleanup(preset.kind === 'signature');
    setWhiteBackground(true);
    if (preset.width && preset.height) {
      setUnit('px');
      setWidth(String(preset.width));
      setHeight(String(preset.height));
    } else {
      setWidth('');
      setHeight('');
    }
    setPresetNote(`${preset.note} Source: ${preset.source}. Check the notice for the form you are filling.`);
  }

  async function resize() {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const max = Number(maxKb);
      const min = minKb.trim() ? Number(minKb) : 0;
      const cropBox: CropBox | null = cropOn && natural.width
        ? {
          x: (crop.x / 100) * natural.width,
          y: (crop.y / 100) * natural.height,
          width: (crop.width / 100) * natural.width,
          height: (crop.height / 100) * natural.height,
        }
        : null;
      const output = await resizeImageToTarget({
        file,
        minKb: min,
        maxKb: max,
        width: pixelSize.width,
        height: pixelSize.height,
        format,
        rotate,
        crop: cropBox,
        whiteBackground,
        signatureCleanup,
      });
      if (resultUrl) URL.revokeObjectURL(resultUrl);
      setResult(output);
      setResultUrl(URL.createObjectURL(output.blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not resize this image.');
    } finally {
      setBusy(false);
    }
  }

  function download() {
    if (!result) return;
    const extension = result.format === 'image/png' ? 'png' : result.format === 'image/webp' ? 'webp' : 'jpg';
    const link = document.createElement('a');
    link.href = resultUrl ?? URL.createObjectURL(result.blob);
    link.download = `${(file?.name ?? 'image').replace(/\.[^.]+$/, '')}-${Math.round(result.bytes / 1024)}kb.${extension}`;
    link.click();
  }

  return <main className="resizerPage">
    <header className="nav"><a className="brand" href="/">Vectraa<span>.</span></a><nav className="navLinks"><a href="/">Converter</a><a href="/image-resizer-kb">Resize in KB</a><a href="/svg-to-png">SVG to PNG</a><a href="/about">About</a><a href="/privacy">Privacy</a></nav><div className="privacy">Private by design · processed on your device</div></header>
    <section className="hero toolHero"><p className="eyebrow">{page.eyebrow}</p><h1>{page.heading}</h1><p className="lead">{page.lead}</p></section>
    <section className="toolStudio" aria-label={page.heading}>
      <div className="toolCard">
        <div className="cardHead"><span>PHOTO OR SIGNATURE</span>{file && <button type="button" onClick={() => inputRef.current?.click()}>Replace</button>}</div>
        <input ref={inputRef} hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => { choose(event.target.files?.[0]); event.currentTarget.value = ''; }} />
        {preview ? <div className="canvas checker"><img src={preview} alt="Uploaded photo or signature" /></div> : <button className="drop" type="button" onClick={() => inputRef.current?.click()}><span className="uploadIcon">↑</span><strong>Drop a photo or signature</strong><small>JPG, PNG or WebP. The file stays on this device. There is no size cap beyond what the browser can open.</small></button>}
      </div>
      <div className="toolCard">
        <div className="cardHead"><span>RESIZED FILE</span>{result && <span className="score">{formatKb(result.bytes)}</span>}</div>
        {resultUrl ? <div className="canvas checker"><img src={resultUrl} alt="Resized result" /></div> : <div className="empty"><span>◇</span><strong>The resized file will appear here</strong><small>Final KB and pixel size are shown before you download.</small></div>}
      </div>
    </section>
    <section className="toolControls resizeControls">
      <div className="toolSamples presetRow">{RESIZE_PRESETS.map((preset) => <button key={preset.id} type="button" onClick={() => applyPreset(preset)}>{preset.label}</button>)}</div>
      {presetNote && <p className="toolMeta">{presetNote}</p>}
      <label>Minimum KB<input inputMode="decimal" value={minKb} onChange={(event) => setMinKb(event.target.value)} placeholder="Optional" /></label>
      <label>Maximum KB<input inputMode="decimal" value={maxKb} onChange={(event) => setMaxKb(event.target.value)} /></label>
      <label>Width<input inputMode="decimal" value={width} onChange={(event) => setWidth(event.target.value)} placeholder="Optional" /></label>
      <label>Height<input inputMode="decimal" value={height} onChange={(event) => setHeight(event.target.value)} placeholder="Optional" /></label>
      <label>Unit<select value={unit} onChange={(event) => setUnit(event.target.value as Unit)}><option value="px">Pixels</option><option value="cm">Centimetres</option><option value="mm">Millimetres</option></select></label>
      <label>DPI<input inputMode="numeric" value={dpi} onChange={(event) => setDpi(event.target.value)} /></label>
      <label>Format<select value={format} onChange={(event) => setFormat(event.target.value as OutputFormat)}><option value="image/jpeg">JPG</option><option value="image/webp">WebP</option><option value="image/png">PNG</option></select></label>
      <label>Rotate<select value={rotate} onChange={(event) => setRotate(Number(event.target.value) as 0 | 90 | 180 | 270)}><option value={0}>0°</option><option value={90}>90°</option><option value={180}>180°</option><option value={270}>270°</option></select></label>
      <label className="checkLabel"><input type="checkbox" checked={whiteBackground} onChange={(event) => setWhiteBackground(event.target.checked)} /> White background</label>
      <label className="checkLabel"><input type="checkbox" checked={signatureCleanup} onChange={(event) => setSignatureCleanup(event.target.checked)} /> Signature cleanup</label>
      <label className="checkLabel"><input type="checkbox" checked={cropOn} onChange={(event) => setCropOn(event.target.checked)} /> Crop</label>
      {cropOn && <>
        <label>Crop left %<input type="range" min={0} max={90} value={crop.x} onChange={(event) => setCrop({ ...crop, x: Number(event.target.value) })} /></label>
        <label>Crop top %<input type="range" min={0} max={90} value={crop.y} onChange={(event) => setCrop({ ...crop, y: Number(event.target.value) })} /></label>
        <label>Crop width %<input type="range" min={10} max={100} value={crop.width} onChange={(event) => setCrop({ ...crop, width: Number(event.target.value) })} /></label>
        <label>Crop height %<input type="range" min={10} max={100} value={crop.height} onChange={(event) => setCrop({ ...crop, height: Number(event.target.value) })} /></label>
      </>}
      <p className="toolMeta">1 KB is 1024 bytes. The result lands at or just under the maximum. Leave width and height empty to keep the photo’s proportions.</p>
      <div className="actions"><button className="primary" type="button" disabled={!file || busy} onClick={() => void resize()}>{busy ? 'Resizing…' : 'Resize to KB'}</button><button className="secondary" type="button" disabled={!result} onClick={download}>Download</button></div>
      {result && <p className="compressStats" role="status"><span>Final size <b>{formatKb(result.bytes)}</b></span><span>Dimensions <b>{result.width}×{result.height}</b></span><span>Bytes <b>{result.bytes}</b></span></p>}
      {error && <div role="alert" className="error">{error}</div>}
    </section>
    <section className="contentSection landingContent"><span className="sectionKicker">HOW THIS TOOL WORKS</span><h2>{page.heading}</h2><p className="sectionLead">{page.intro}</p><div className="contentGrid">{page.benefits.map((benefit, index) => <article key={benefit.title}><b>0{index + 1}</b><h3>{benefit.title}</h3><p>{benefit.body}</p></article>)}</div><div className="guideBody landingArticle">{page.sections.map((section) => <section key={section.heading}><h2>{section.heading}</h2>{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}{section.tips && <ul>{section.tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>}</section>)}</div></section>
    <HowToBlock path={page.path} /><section id="faq" className="contentSection"><span className="sectionKicker">FAQ</span><h2>Useful answers before you upload the form.</h2><FaqList items={page.faqs} /></section>
    <section className="contentSection converterDirectory"><span className="sectionKicker">KB RESIZER</span><h2>Other KB sizes and related tools</h2><nav>{page.related.map((link) => <a key={link.path} href={link.path}>{link.label}</a>)}</nav></section>
    <AllToolsDirectory currentPath={page.path} />
    <SiteFooter />
  </main>;
}
