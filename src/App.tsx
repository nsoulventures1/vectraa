import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { DescribeComposer } from './describe/DescribeComposer';
import { DescribeLimitError, requestDescribedImage } from './describe/client';
import { composeDescribeFallback } from './describe/fallbackMark';
import { HOME_PRIVACY_LEAD, UPLOADED_IMAGES_STAY } from './describe/copy';
import { decideExport } from './describe/downloadGate';
import { DESCRIBE_MESSAGES } from './describe/messages';
import { validateDescribeFields } from './describe/prompt';
import { composeDescribedMark, rasterizeDescribedMark } from './describe/letterMark';
import { composeDescribedSubject } from './describe/subjectMark';
import { prepareDescribedFile } from './describe/prepareArtwork';
import { DESCRIBE_STYLE_LABEL, traceSettingsForStyle, type DescribeStyle } from './describe/styles';
import { readDescribeGenerations, recordDescribeGeneration } from './describe/usage';
import { useObjectUrl } from './hooks/useObjectUrl';
import { analyzeImage } from './vector/analyzeImage';
import { assessVectorResult } from './vector/benchmark';
import { browserSupportMessage, detectBrowserCapabilities } from './vector/capabilities';
import { cleanSvgForExport, downloadSvg, svgFilename } from './vector/exportSvg';
import type { FidelityResult } from './vector/fidelity';
import { preprocessLogoForRescue, recommendedLogoRescueOptions } from './vector/logoRescue';
import { vectorizeBestOf } from './vector/multipass';
import { JsVectorEngine } from './vector/JsVectorEngine';
import { inspectSvg } from './vector/quality';
import { sanitizeGeneratedSvg } from './vector/sanitizeSvg';
import { DEFAULT_OPTIONS } from './vector/presets';
import { assessPurpose, PURPOSES, type ProductionPurpose } from './vector/purpose';
import { purposeLabel, recommendVectorWorkflow, type VectorRecommendation } from './vector/recommendation';
import { RunGuard } from './vector/runGuard';
import type { ImageAnalysis, VectorPreset, VectorResult } from './vector/types';
import { addConversionHistoryItem, clearConversionHistory, createHistoryItem, readConversionHistory, type ConversionHistoryItem } from './workspace/history';
import { WorkspacePanel } from './workspace/WorkspacePanel';
import './marketing.css';
import { trackGrowthEvent } from './marketing/analytics';
import { HOME_FAQS } from './marketing/faq';
import { AFFILIATE_DISCLOSURE, currentGuidePage, GUIDE_PAGES, type GuidePage } from './marketing/guides';
import { InfoPageView, NotFoundPage } from './marketing/InfoPages';
import { currentInfoPage } from './marketing/info';
import { currentLandingPage, inlineLinkSegments, LANDING_PAGES } from './marketing/landing';
import { applyPageMetadata } from './marketing/metadata';
import { FaqList, GuideCtas, HeicDirectory, ImagePdfDirectory, LandingStory, PassportDirectory, RelatedConverters, ResizerDirectory, SiteFooter, ToolkitDirectory, HowToBlock } from './marketing/SiteChrome';
import { currentDxfPage } from './marketing/dxf';
import { currentHeicPage } from './marketing/heic';
import { currentImagePdfPage } from './marketing/imagePdf';
import { currentPassportPage } from './marketing/passport';
import { currentResizerPage } from './marketing/resizer';
import { svgToDxf } from './dxf/svgToDxf';
import { currentSvgToolPage } from './marketing/tools';
import { downloadName } from './svg/parseSvg';
import { downloadBlob, svgToPdfBlob, svgToPngBlob } from './svg/raster';
import { zipStore } from './heic/zip';

const SvgToolPage = lazy(() => import('./tools/SvgToolPage').then((module) => ({ default: module.SvgToolPage })));
const ImageResizerPage = lazy(() => import('./tools/ImageResizerPage').then((module) => ({ default: module.ImageResizerPage })));
const DxfToolPage = lazy(() => import('./tools/DxfToolPage').then((module) => ({ default: module.DxfToolPage })));
const HeicToolPage = lazy(() => import('./tools/HeicToolPage').then((module) => ({ default: module.HeicToolPage })));
const ImagePdfPage = lazy(() => import('./tools/ImagePdfPage').then((module) => ({ default: module.ImagePdfPage })));
const PassportPhotoPage = lazy(() => import('./tools/PassportPhotoPage').then((module) => ({ default: module.PassportPhotoPage })));

const engine = new JsVectorEngine();
const ENGINE_BUILD = '2026.11.22.1-shapes';
const PRESETS: Array<{ id: VectorPreset; label: string }> = [
  { id: 'logo', label: 'Logo' }, { id: 'illustration', label: 'Illustration' }, { id: 'line-art', label: 'Line art' }, { id: 'signature', label: 'Signature' }, { id: 'high-detail', label: 'High detail' },
];

export default function App() {
  const inputRef = useRef<HTMLInputElement>(null);
  const analysisRun = useRef(new RunGuard());
  const conversionRun = useRef(new RunGuard());
  const describeLock = useRef(false);
  const capabilities = useMemo(() => detectBrowserCapabilities(), []);
  const pathname = useMemo(() => {
    const value = window.location.pathname;
    return value.length > 1 ? value.replace(/\/$/, '') : value;
  }, []);
  const landingPage = useMemo(() => currentLandingPage(pathname), [pathname]);
  const guidePage = useMemo(() => currentGuidePage(pathname), [pathname]);
  const infoPage = useMemo(() => currentInfoPage(pathname), [pathname]);
  const toolPage = useMemo(() => currentSvgToolPage(pathname), [pathname]);
  const resizerPage = useMemo(() => currentResizerPage(pathname), [pathname]);
  const dxfPage = useMemo(() => currentDxfPage(pathname), [pathname]);
  const heicPage = useMemo(() => currentHeicPage(pathname), [pathname]);
  const imagePdfPage = useMemo(() => currentImagePdfPage(pathname), [pathname]);
  const passportPage = useMemo(() => currentPassportPage(pathname), [pathname]);
  const notFound = pathname !== '/' && !landingPage && !guidePage && !infoPage && !toolPage && !resizerPage && !dxfPage && !heicPage && !imagePdfPage && !passportPage;
  const supportError = browserSupportMessage(capabilities);
  const [file, setFile] = useState<File | null>(null);
  const [batchFiles, setBatchFiles] = useState<File[]>([]);
  const [batchDone, setBatchDone] = useState(0);
  const [batchResults, setBatchResults] = useState<Array<{ name: string; svg: string }>>([]);
  const [preset, setPreset] = useState<VectorPreset>('logo');
  const [detail, setDetail] = useState(DEFAULT_OPTIONS.logo.detail);
  const [smoothing, setSmoothing] = useState(DEFAULT_OPTIONS.logo.smoothing);
  const [colors, setColors] = useState(DEFAULT_OPTIONS.logo.colors);
  const [purpose, setPurpose] = useState<ProductionPurpose>('general');
  const [recommendation, setRecommendation] = useState<VectorRecommendation | null>(null);
  const [analysis, setAnalysis] = useState<ImageAnalysis | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [logoRescue, setLogoRescue] = useState(false);
  const [result, setResult] = useState<VectorResult | null>(null);
  const [fidelity, setFidelity] = useState<FidelityResult | null>(null);
  const [selectedPass, setSelectedPass] = useState<string | null>(null);
  const [passCount, setPassCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [compare, setCompare] = useState(50);
  const [history, setHistory] = useState<ConversionHistoryItem[]>(() => readConversionHistory());
  const [studioMode, setStudioMode] = useState<'upload' | 'describe'>('upload');
  const [describeStyle, setDescribeStyle] = useState<DescribeStyle>('logo');
  const [describeNote, setDescribeNote] = useState<string | null>(null);
  const [describePrompt, setDescribePrompt] = useState('');
  const [describing, setDescribing] = useState(false);
  const [artworkOrigin, setArtworkOrigin] = useState<'upload' | 'describe'>('upload');
  const sourceUrl = useObjectUrl(file);
  const svgBlob = useMemo(() => result ? new Blob([result.svg], { type: 'image/svg+xml' }) : null, [result]);
  const svgUrl = useObjectUrl(svgBlob);
  const benchmark = useMemo(() => result ? assessVectorResult(result) : null, [result]);
  const purposeProfile = PURPOSES.find((item) => item.id === purpose) ?? PURPOSES[0];
  const purposeAssessment = useMemo(() => result ? assessPurpose(result.svg, purpose) : null, [result, purpose]);

  useEffect(() => applyPageMetadata({ guide: guidePage, landing: landingPage, info: infoPage, tool: toolPage, notFound }), [guidePage, landingPage, infoPage, toolPage, notFound]);

  useEffect(() => {
    if (!capabilities.supported) return;
    function onPaste(event: ClipboardEvent) {
      const images = Array.from(event.clipboardData?.files ?? []).filter((item) => item.type.startsWith('image/'));
      if (!images.length) return;
      event.preventDefault(); void chooseFiles(images);
    }
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [capabilities.supported]);

  async function chooseFiles(list?: FileList | File[] | null, lock?: { preset: VectorPreset; colors: number }) {
    const files = Array.from(list ?? []).filter((item) => item.type.startsWith('image/') || /\.(jpe?g|png|webp)$/i.test(item.name));
    if (!files.length) return;
    setBatchFiles(files.length > 1 ? files : []);
    setBatchDone(0);
    setBatchResults([]);
    await choose(files[0], lock);
  }

  async function choose(next?: File, lock?: { preset: VectorPreset; colors: number }) {
    if (!next || !capabilities.supported) return;
    const run = analysisRun.current.next();
    conversionRun.current.invalidate();
    setArtworkOrigin(lock ? 'describe' : 'upload');
    if (!lock) setStudioMode('upload');
    setFile(next); setAnalysis(null); setRecommendation(null); setAnalyzing(true); setRunning(false); setResult(null); setFidelity(null); setSelectedPass(null); setPassCount(0); setLogoRescue(false); setPurpose('general'); setError(null); setZoom(1); setCompare(50);
    trackGrowthEvent('image_selected', { format: next.type, source_page: landingPage?.path ?? '/', origin: lock ? 'describe' : 'upload' });
    try {
      const nextAnalysis = await analyzeImage(next);
      if (!analysisRun.current.isCurrent(run)) return;
      const nextRecommendation = recommendVectorWorkflow(nextAnalysis);
      const presetId = lock?.preset ?? nextRecommendation.preset;
      const defaults = DEFAULT_OPTIONS[presetId];
      setAnalysis(nextAnalysis); setRecommendation(lock ? null : nextRecommendation); setPreset(presetId); setDetail(defaults.detail); setSmoothing(defaults.smoothing); setColors(lock?.colors ?? defaults.colors); setPurpose(lock ? 'general' : nextRecommendation.purpose); setLogoRescue(lock ? false : nextRecommendation.logoRescue);
      trackGrowthEvent('analysis_completed', { preset: presetId, confidence: nextAnalysis.confidence, logo_rescue: lock ? false : nextRecommendation.logoRescue });
    } catch (err) { if (analysisRun.current.isCurrent(run)) { setError(err instanceof Error ? err.message : 'Image analysis failed. Try another image or refresh the page.'); trackGrowthEvent('conversion_failed', { phase: 'analysis' }); } }
    finally { if (analysisRun.current.isCurrent(run)) setAnalyzing(false); }
  }

  async function vectorize(control?: { file: File; preset: VectorPreset; detail: number; smoothing: number; colors: number; logoRescue: boolean; keepEnclosedWhite?: boolean }): Promise<boolean> {
    const sourceFile = control?.file ?? file;
    const activeLogoRescue = control ? control.logoRescue : logoRescue;
    const chosenPreset = control?.preset ?? preset;
    const activeDetail = control?.detail ?? detail;
    const activeSmoothing = control?.smoothing ?? smoothing;
    const activeColors = control?.colors ?? colors;
    const keepEnclosedWhite = control?.keepEnclosedWhite === true;
    const activePurpose = control ? 'general' : purpose;
    if (!sourceFile || !capabilities.supported) return false;
    if (!control && (running || describeLock.current)) return false;
    const run = conversionRun.current.next();
    setRunning(true); setError(null); setFidelity(null); setSelectedPass(null);
    trackGrowthEvent('conversion_started', { preset: chosenPreset, purpose: activePurpose, logo_rescue: activeLogoRescue, origin: control ? 'describe' : artworkOrigin });
    try {
      const processingFile = activeLogoRescue && analysis ? await preprocessLogoForRescue(sourceFile, recommendedLogoRescueOptions(analysis)) : sourceFile;
      if (!conversionRun.current.isCurrent(run)) return false;
      const activePreset = activeLogoRescue ? 'logo' : chosenPreset;
      const base = { ...DEFAULT_OPTIONS[activePreset], preset: activePreset, detail: activeDetail, smoothing: activeSmoothing, colors: activeColors, transparentBackground: activeLogoRescue ? true : DEFAULT_OPTIONS[activePreset].transparentBackground, keepEnclosedWhite };
      const multi = await vectorizeBestOf(engine, processingFile, base, 3);
      if (!conversionRun.current.isCurrent(run)) return false;
      setResult(multi.best.result); setFidelity(multi.best.fidelity); setSelectedPass(multi.best.id); setPassCount(multi.candidates.length);
      trackGrowthEvent('conversion_completed', { preset: chosenPreset, purpose: activePurpose, quality: multi.best.result.quality.score, fidelity: multi.best.fidelity?.score, paths: multi.best.result.quality.paths });
      setHistory(addConversionHistoryItem(createHistoryItem({ fileName: sourceFile.name, preset: chosenPreset, purpose: activePurpose, qualityScore: multi.best.result.quality.score, fidelityScore: multi.best.fidelity?.score, paths: multi.best.result.quality.paths, bytes: multi.best.result.quality.bytes })));
      if (!control && batchFiles.length > 1) {
        const converted: Array<{ name: string; svg: string }> = [{ name: sourceFile.name, svg: multi.best.result.svg }];
        setBatchDone(1);
        for (const nextFile of batchFiles.slice(1)) {
          const nextAnalysis = await analyzeImage(nextFile);
          const nextRecommendation = recommendVectorWorkflow(nextAnalysis);
          const nextDefaults = DEFAULT_OPTIONS[nextRecommendation.preset];
          const processingFile = nextRecommendation.logoRescue ? await preprocessLogoForRescue(nextFile, recommendedLogoRescueOptions(nextAnalysis)) : nextFile;
          const nextPreset = nextRecommendation.logoRescue ? 'logo' : nextRecommendation.preset;
          const nextMulti = await vectorizeBestOf(engine, processingFile, { ...DEFAULT_OPTIONS[nextPreset], preset: nextPreset, detail: nextDefaults.detail, smoothing: nextDefaults.smoothing, colors: nextDefaults.colors, transparentBackground: nextRecommendation.logoRescue ? true : DEFAULT_OPTIONS[nextPreset].transparentBackground }, 3);
          converted.push({ name: nextFile.name, svg: nextMulti.best.result.svg });
          setBatchDone(converted.length);
          setHistory(addConversionHistoryItem(createHistoryItem({ fileName: nextFile.name, preset: nextRecommendation.preset, purpose: nextRecommendation.purpose, qualityScore: nextMulti.best.result.quality.score, fidelityScore: nextMulti.best.fidelity?.score, paths: nextMulti.best.result.quality.paths, bytes: nextMulti.best.result.quality.bytes })));
        }
        setBatchResults(converted);
      }
      return true;
    } catch (err) {
      if (conversionRun.current.isCurrent(run)) { setResult(null); setError(err instanceof Error ? `${err.message} Try a smaller or simpler image, or refresh and retry.` : 'Vectorization failed. Try a smaller or simpler image, or refresh and retry.'); trackGrowthEvent('conversion_failed', { phase: 'vectorization', preset: chosenPreset }); }
      return false;
    } finally { if (conversionRun.current.isCurrent(run)) setRunning(false); }
  }

  async function describeImage() {
    if (describeLock.current || running || !capabilities.supported) return;
    const parsed = validateDescribeFields(describePrompt, describeStyle);
    if (!parsed.ok) { setError(parsed.error); return; }
    describeLock.current = true;
    setDescribing(true);
    setError(null);
    setDescribeNote(null);
    trackGrowthEvent('describe_started', { style: parsed.style });
    try {
      const mark = composeDescribedMark(parsed.prompt, parsed.style) ?? composeDescribedSubject(parsed.prompt, parsed.style);
      if (mark) {
        await showDescribedMark(mark.svg);
        trackGrowthEvent('describe_completed', { style: parsed.style });
        return;
      }
      let generated = await requestDescribedImage(parsed.prompt, parsed.style);
      recordDescribeGeneration();
      let prepared = await prepareDescribedFile(generated, parsed.style, parsed.prompt);
      if (prepared.blank || prepared.scenery) {
        generated = await requestDescribedImage(parsed.prompt, parsed.style);
        recordDescribeGeneration();
        prepared = await prepareDescribedFile(generated, parsed.style, parsed.prompt);
      }
      if (prepared.blank) throw new Error('The drawing came back blank. Try the description again.');
      const settings = traceSettingsForStyle(parsed.style);
      await choose(prepared.file, settings);
      const traced = await vectorize({ file: prepared.file, ...settings });
      trackGrowthEvent(traced ? 'describe_completed' : 'describe_failed', { style: parsed.style });
    } catch (err) {
      if (err instanceof DescribeLimitError) {
        setError(err.message);
        trackGrowthEvent('describe_failed', { style: parsed.style });
        return;
      }
      try {
        const fallback = composeDescribeFallback(parsed.prompt, parsed.style);
        await showDescribedMark(fallback.svg);
        setDescribeNote(DESCRIBE_MESSAGES.fallback);
        trackGrowthEvent('describe_completed', { style: parsed.style });
      } catch {
        setError(err instanceof Error ? err.message : DESCRIBE_MESSAGES.failed);
        trackGrowthEvent('describe_failed', { style: parsed.style });
      }
    } finally {
      describeLock.current = false;
      setDescribing(false);
    }
  }

  async function showDescribedMark(markSvg: string) {
    const preview = await rasterizeDescribedMark(markSvg);
    const settings = traceSettingsForStyle(describeStyle);
    await choose(preview, settings);
    const svg = sanitizeGeneratedSvg(markSvg);
    const quality = inspectSvg(svg);
    setArtworkOrigin('describe');
    setResult({ svg, elapsedMs: 0, quality: { ...quality, score: 100, warnings: ['Drawn as exact vector shapes from the description, without the image model.'] } });
    setFidelity(null);
  }

  function downloadBatch() {
    if (batchResults.length < 2) return;
    const decision = decideExport({ origin: 'upload', freeGenerations: readDescribeGenerations() });
    if (!decision.proceed) { setError(decision.message); return; }
    const entries = batchResults.map((item) => ({
      name: svgFilename(item.name),
      data: new TextEncoder().encode(cleanSvgForExport(item.svg)),
    }));
    const zip = zipStore(entries);
    const copy = new Uint8Array(zip.byteLength);
    copy.set(zip);
    downloadBlob(new Blob([copy], { type: 'application/zip' }), 'vectraa-svg-batch.zip');
    trackGrowthEvent('svg_downloaded', { preset: 'batch', purpose: 'general', origin: 'upload', batch: batchResults.length });
  }
  function download() {
    if (!result) return;
    // Single paywall gate. Upload and describe both pass through decideExport.
    // allowDescribeDownload is the only place a future payment check should live.
    const decision = decideExport({ origin: artworkOrigin, freeGenerations: readDescribeGenerations() });
    if (!decision.proceed) { setError(decision.message); return; }
    downloadSvg(result.svg, svgFilename(file?.name, `${logoRescue ? '-rescued' : ''}${purposeProfile.suffix}`));
    trackGrowthEvent('svg_downloaded', { preset, purpose, quality: result.quality.score, origin: artworkOrigin });
  }
  async function copySvg() {
    if (!result) return;
    const decision = decideExport({ origin: artworkOrigin, freeGenerations: readDescribeGenerations() });
    if (!decision.proceed) { setError(decision.message); return; }
    try {
      await navigator.clipboard.writeText(cleanSvgForExport(result.svg));
      trackGrowthEvent('svg_copied', { preset, purpose, origin: artworkOrigin });
    } catch {
      setError('Could not copy the SVG. Download the file instead.');
    }
  }
  async function downloadRaster(kind: 'png' | 'pdf' | 'dxf') {
    if (!result) return;
    const decision = decideExport({ origin: artworkOrigin, freeGenerations: readDescribeGenerations() });
    if (!decision.proceed) { setError(decision.message); return; }
    try {
      const size = { width: 1024, height: 1024 };
      const view = result.svg.match(/viewBox="([^"]+)"/)?.[1]?.trim().split(/[\s,]+/).map(Number);
      if (view && view.length === 4 && view[2] > 0 && view[3] > 0) {
        const scale = 1024 / Math.max(view[2], view[3]);
        size.width = Math.max(1, Math.round(view[2] * scale));
        size.height = Math.max(1, Math.round(view[3] * scale));
      }
      if (kind === 'dxf') {
        const converted = svgToDxf(result.svg, { unit: 'mm', dpi: 96, scale: 1, tolerance: 0.1, dropFills: true, dropText: true, layersByColor: true });
        downloadBlob(new Blob([converted.dxf], { type: 'application/dxf' }), downloadName(file?.name, 'dxf'));
        return;
      }
      const blob = kind === 'png'
        ? await svgToPngBlob(result.svg, { ...size, background: null })
        : await svgToPdfBlob(result.svg, { ...size, background: '#ffffff' });
      downloadBlob(blob, downloadName(file?.name, kind));
    } catch (err) {
      setError(err instanceof Error ? err.message : `Could not export a ${kind.toUpperCase()} from this SVG.`);
    }
  }
  function clearHistory() { clearConversionHistory(); setHistory([]); }
  async function shareSite() {
    const shareData = { title: 'Vectraa — Free private image to SVG converter', text: 'Convert JPG, PNG and WebP images into real SVG paths in your browser.', url: window.location.href };
    try {
      if (navigator.share) await navigator.share(shareData);
      else await navigator.clipboard.writeText(window.location.href);
      trackGrowthEvent('site_shared', { source_page: landingPage?.path ?? '/' });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setError('Could not share this page. Copy the address from your browser and try again.');
    }
  }

  if (notFound) return <NotFoundPage />;
  if (infoPage) return <InfoPageView page={infoPage} />;
  if (guidePage) return <GuideView page={guidePage} />;
  if (toolPage) return <Suspense fallback={<main><p className="lead">Loading the SVG tool…</p></main>}><SvgToolPage page={toolPage} /></Suspense>;
  if (resizerPage) return <Suspense fallback={<main><p className="lead">Loading the KB resizer…</p></main>}><ImageResizerPage page={resizerPage} /></Suspense>;
  if (dxfPage) return <Suspense fallback={<main><p className="lead">Loading the DXF converter…</p></main>}><DxfToolPage page={dxfPage} /></Suspense>;
  if (heicPage) return <Suspense fallback={<main><p className="lead">Loading the HEIC converter…</p></main>}><HeicToolPage page={heicPage} /></Suspense>;
  if (imagePdfPage) return <Suspense fallback={<main><p className="lead">Loading the PDF converter…</p></main>}><ImagePdfPage page={imagePdfPage} /></Suspense>;
  if (passportPage) return <Suspense fallback={<main><p className="lead">Loading the passport photo maker…</p></main>}><PassportPhotoPage page={passportPage} /></Suspense>;

  return <main>
    <header className="nav"><a className="brand" href="/">Vectraa<span>.</span></a><nav className="navLinks"><a href="#workspace">Workspace</a><a href="/passport-photo-maker">Passport photo</a><a href="/image-to-pdf">Image to PDF</a><a href="/heic-to-jpg">HEIC to JPG</a><a href="/svg-to-dxf">SVG to DXF</a><a href="/image-resizer-kb">Resize in KB</a><a href="/svg-to-png">SVG to PNG</a><a href="#how-it-works">How it works</a><a href="/about">About</a><a href="/privacy">Privacy</a><a href="#faq">FAQ</a></nav><div className="privacy">Private by design · processed on your device</div></header>
    <section className="hero"><p className="eyebrow">{landingPage?.eyebrow ?? 'FREE PRIVATE VECTOR STUDIO'}</p><h1>{landingPage ? landingPage.heading : <>Anything <span>→</span> Vector.</>}</h1><p className="lead">{landingPage?.lead ?? 'Turn a phone photo of a logo, stamp or signature — or a clean PNG — into SVG paths in your browser. Your image is never uploaded.'}</p>{landingPage?.links && <HeroLinks source={landingPage.links} />}<div className="modeRow"><button type="button" className={studioMode === 'upload' ? 'mode active' : 'mode'} aria-pressed={studioMode === 'upload'} onClick={() => { setStudioMode('upload'); inputRef.current?.click(); }}>Upload an image</button><button type="button" className={studioMode === 'describe' ? 'mode active' : 'mode'} aria-pressed={studioMode === 'describe'} onClick={() => setStudioMode('describe')}>Describe what you want</button></div>{studioMode === 'describe' && <DescribeComposer prompt={describePrompt} style={describeStyle} busy={describing} disabled={!capabilities.supported} onPrompt={setDescribePrompt} onStyle={setDescribeStyle} onGenerate={() => void describeImage()} />}</section>
    {supportError && <div role="alert" className="error">{supportError}</div>}
    <section className="studio"><input ref={inputRef} hidden disabled={!capabilities.supported} type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(e) => { void chooseFiles(e.target.files); e.currentTarget.value = ''; }} /><div className="source card" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); if (capabilities.supported && !describeLock.current) void chooseFiles(e.dataTransfer.files); }}><div className="cardHead"><span>ORIGINAL</span>{file && <button onClick={() => inputRef.current?.click()}>Replace</button>}</div>{sourceUrl ? <div className="canvas checker"><img style={{ transform: `scale(${zoom})` }} src={sourceUrl} alt={artworkOrigin === 'describe' ? 'Generated artwork' : 'Uploaded original'} /></div> : <button className="drop" disabled={!capabilities.supported || describing} onClick={() => inputRef.current?.click()}><span className="uploadIcon">{studioMode === 'describe' ? '◇' : '↑'}</span><strong>{!capabilities.supported ? 'Browser upgrade required' : studioMode === 'describe' ? (describing ? 'Drawing your image…' : 'Your generated image will appear here') : 'Drop your image here'}</strong><small>{!capabilities.supported ? 'Use a current Chrome, Edge, Firefox or Safari browser to run local conversion.' : studioMode === 'describe' ? (describing ? 'Vectraa is drawing from your description. Tracing then happens on this device.' : 'Or drop an image here. Uploads never leave this device.') : 'click to browse or paste from clipboard · one image or a batch · JPG, PNG, WebP · up to 20 MB'}</small></button>}</div><div className="result card"><div className="cardHead"><span>VECTOR</span>{result && <span className="score">{artworkOrigin === 'describe' ? `Vector match ${result.quality.score}/100` : `Quality ${result.quality.score}/100`}</span>}</div>{svgUrl ? <div className="canvas checker"><img style={{ transform: `scale(${zoom})` }} src={svgUrl} alt="Vectorized result" /></div> : <div className="empty"><span>◇</span><strong>Your vector will appear here</strong><small>Real SVG paths — not a raster image wrapped in an SVG file.</small></div>}</div></section>
    {(sourceUrl || svgUrl) && <section className="inspectionBar"><span>Inspect</span><div className="zoomButtons">{[1, 2, 4].map((level) => <button key={level} className={zoom === level ? 'selected' : ''} onClick={() => setZoom(level)}>{level}×</button>)}</div>{result && <span className="hint">{artworkOrigin === 'describe' ? 'Vector match compares the SVG with the drawing, not with the description. ' : ''}Use 4× to inspect edge smoothness and tracing detail.</span>}</section>}
    {result && sourceUrl && svgUrl && <section className="comparison card"><div className="cardHead"><span>BEFORE / VECTOR COMPARISON</span><span className="score">{compare}% vector reveal</span></div><div className="compareCanvas checker"><img src={sourceUrl} alt="Original comparison" /><div className="vectorReveal" style={{ width: `${compare}%` }}><img src={svgUrl} alt="Vector comparison" /></div><div className="compareLine" style={{ left: `${compare}%` }} /></div><label className="compareControl"><span>Original</span><input aria-label="Compare original and vector" type="range" min="0" max="100" value={compare} onChange={(e) => setCompare(Number(e.target.value))} /><span>Vector</span></label></section>}
    {file && <section className="analysisBar" aria-live="polite" data-analysis={analysis ? JSON.stringify(analysis.signals) : undefined}>{analyzing ? <span className="analysisLoading">Inspecting artwork locally…</span> : analysis && <><span className="analysisBadge">{artworkOrigin === 'describe' ? <><b>{DESCRIBE_STYLE_LABEL[describeStyle]}</b> · traced on this device</> : <>Recommended: <b>{PRESETS.find((item) => item.id === analysis.likelyKind)?.label}</b> · {analysis.confidence}% confidence</>}</span><span>{analysis.width}×{analysis.height} · {analysis.megapixels.toFixed(1)} MP{analysis.hasAlpha ? ' · transparency detected' : ''}</span>{analysis.warnings[0] && <span className="analysisWarning">{analysis.warnings[0]}</span>}</>}</section>}
    {recommendation && artworkOrigin !== 'describe' && <section className="analysisBar"><span className="analysisBadge"><b>Smart setup applied:</b> {PRESETS.find((item) => item.id === recommendation.preset)?.label} tracing · {purposeLabel(recommendation.purpose)}{recommendation.logoRescue ? ' · Logo Rescue' : ''}</span>{recommendation.reasons.map((reason) => <span key={reason}>{reason}</span>)}</section>}
    <section className="controls"><div><label>Optimize tracing for {analysis && artworkOrigin !== 'describe' ? '· smart setup applied, adjust anytime' : ''}</label><div className="pills">{PRESETS.map((item) => <button key={item.id} className={preset === item.id && !logoRescue ? 'selected' : ''} onClick={() => { const next = DEFAULT_OPTIONS[item.id]; setPreset(item.id); setLogoRescue(false); setDetail(next.detail); setSmoothing(next.smoothing); setColors(next.colors); }}>{item.label}{analysis?.likelyKind === item.id ? ' · Recommended' : ''}</button>)}{analysis?.likelyKind === 'logo' && artworkOrigin !== 'describe' && <button className={logoRescue ? 'selected' : ''} onClick={() => setLogoRescue((value) => !value)}>Logo Rescue · clean poor JPG</button>}</div><div className="tuning"><label>Colours <b>{colors}</b><input aria-label="Colour count" type="range" min={2} max={32} value={colors} onChange={(event) => setColors(Number(event.target.value))} /></label><div className="swatches" aria-label={result ? 'Colours in this SVG' : 'Detected colours'}>{(result ? svgPalette(result.svg) : (analysis?.palette ?? []).slice(0, colors)).map((swatch) => <i key={swatch} style={{ background: swatch }} title={swatch} />)}</div><label>Detail <b>{detail}</b><input aria-label="Detail" type="range" min={0} max={100} value={detail} onChange={(event) => setDetail(Number(event.target.value))} /></label><label>Smoothing <b>{smoothing}</b><input aria-label="Smoothing" type="range" min={0} max={100} value={smoothing} onChange={(event) => setSmoothing(Number(event.target.value))} /></label></div></div><div className="actions"><button className="primary" disabled={!file || running || analyzing || describing || !capabilities.supported} onClick={() => void vectorize()}>{running ? 'Finding best vector…' : analyzing ? 'Analyzing…' : logoRescue ? 'Rescue & Vectorize' : 'Make Best Vector'}</button><button className="secondary" data-export-gate={artworkOrigin} disabled={!result} onClick={download}>Download SVG</button><button className="secondary" type="button" disabled={!result} onClick={() => void copySvg()}>Copy SVG</button>{batchFiles.length > 1 && <button className="secondary" type="button" disabled={batchResults.length < 2 || running} onClick={downloadBatch}>Download batch ZIP</button>}</div></section>
    {batchFiles.length > 1 && <section className="analysisBar" aria-live="polite"><span className="analysisBadge"><b>Batch</b> · {batchDone || 0} of {batchFiles.length} converted on this device</span></section>}
    {result && <section className="toolNext exportExtras"><span className="sectionKicker">AFTER YOU VECTORIZE</span><nav><button className="secondary" type="button" onClick={() => void downloadRaster('png')}>Download as PNG</button><button className="secondary" type="button" onClick={() => void downloadRaster('pdf')}>Download as PDF</button><button className="secondary" type="button" onClick={() => void downloadRaster('dxf')}>Download DXF</button><a href="/svg-to-dxf">SVG to DXF</a><a href="/svg-to-png">SVG to PNG</a><a href="/svg-to-pdf">SVG to PDF</a><a href="/svg-editor">SVG editor</a><a href="/svg-compressor">SVG compressor</a></nav></section>}
    {logoRescue && <div className="analysisBar"><span className="analysisBadge"><b>Logo Rescue on</b> · local denoise, contrast cleanup, color simplification and near-white background removal before tracing</span></div>}
    {describeNote && <p className="describeNote" role="status">{describeNote}</p>}
    {error && <div role="alert" className="error">{error}</div>}
    {result && benchmark && <section className="metrics">{fidelity && <span><b>{fidelity.score}/100</b> visual fidelity</span>}<span><b>{benchmark.overallScore}/100</b> vector health</span>{selectedPass && <span><b>{selectedPass}</b> winning pass · best of {passCount}</span>}<span><b>{result.quality.paths}</b> paths</span><span><b>{result.quality.nodesApprox}</b> approx. nodes</span><span><b>{Math.round(result.quality.bytes / 1024)}</b> KB SVG</span><span><b>{ENGINE_BUILD}</b> engine build</span></section>}
    {result && <section className="purposePanel"><div className="purposeIntro"><span className="sectionKicker">PREPARE FOR USE</span><h2>What will you use this vector for?</h2><p>Vectraa checks the SVG for workflow-specific risks. These presets guide preparation; they do not replace vendor or machine-specific production checks.</p></div><div className="purposeGrid">{PURPOSES.map((item) => <button key={item.id} className={purpose === item.id ? 'purposeCard selected' : 'purposeCard'} onClick={() => setPurpose(item.id)}><strong>{item.label}</strong><span>{item.description}</span></button>)}</div><div className="purposeReport"><div><strong>{purposeProfile.label}</strong><span>{purposeProfile.description}</span></div>{purposeAssessment?.warnings.map((warning) => <p className="purposeWarning" key={warning}>⚠ {warning}</p>)}{purposeAssessment?.notes.map((note) => <p key={note}>✓ {note}</p>)}{purposeProfile.disclaimer && <p className="purposeDisclaimer">{purposeProfile.disclaimer}</p>}<button className="primary" data-export-gate={artworkOrigin} onClick={download}>Download {purposeProfile.label} SVG</button></div></section>}
    <WorkspacePanel items={history} onClear={clearHistory} />
    <section className="trust"><div><b>01</b><strong>Local processing</strong><p>Your image is never uploaded.</p></div><div><b>02</b><strong>Smart adaptive tracing</strong><p>Vectraa spends extra passes only when the quality data says they are useful.</p></div><div><b>03</b><strong>No account. No watermark.</strong><p>Convert and download without creating an account.</p></div></section>
    <section id="how-it-works" className="contentSection"><span className="sectionKicker">HOW IT WORKS</span><h2>From raster image to genuine SVG paths.</h2><div className="contentGrid"><article><b>1</b><h3>Analyze</h3><p>Vectraa inspects the image locally and recommends a tracing workflow based on detail, colors, transparency and edge structure.</p></article><article><b>2</b><h3>Trace intelligently</h3><p>Adaptive passes balance visual similarity against clean, editable vector structure instead of blindly returning the first trace.</p></article><article><b>3</b><h3>Inspect and export</h3><p>Compare the original with the SVG. The vector health score tells you if the file is clean before you download.</p></article></div></section>
    <section id="privacy" className="contentSection privacySection"><span className="sectionKicker">PRIVACY</span><h2>Your artwork stays in your browser.</h2><p className="sectionLead">{HOME_PRIVACY_LEAD} <a href="/privacy">Read the privacy policy</a>.</p><div className="privacyFacts"><span>No account required</span><span>No watermark</span><span>{UPLOADED_IMAGES_STAY}</span></div></section>
    <HowToBlock path={landingPage?.path ?? '/'} />
    <section id="faq" className="contentSection"><span className="sectionKicker">FAQ</span><h2>Useful answers before you export.</h2><FaqList items={landingPage?.faqs ?? HOME_FAQS} /></section>
    {landingPage && <section className="contentSection landingContent"><span className="sectionKicker">BUILT FOR THIS WORKFLOW</span><h2>{landingPage.heading}</h2><p className="sectionLead">{landingPage.intro}</p><div className="contentGrid">{landingPage.benefits.map((benefit, index) => <article key={benefit.title}><b>0{index + 1}</b><h3>{benefit.title}</h3><p>{benefit.body}</p></article>)}</div><LandingStory page={landingPage} /></section>}
    {landingPage && <RelatedConverters page={landingPage} />}
    <GuideDirectory />
    <ToolkitDirectory />
    <HeicDirectory />
    <ImagePdfDirectory />
    <PassportDirectory />
    <ResizerDirectory />
    <section className="contentSection converterDirectory"><span className="sectionKicker">EXPLORE CONVERTERS</span><h2>Start with the workflow that matches your artwork.</h2><nav>{LANDING_PAGES.map((page) => <a key={page.path} href={page.path}>{page.heading}</a>)}</nav></section>
    <SiteFooter extra={<button className="shareButton" onClick={() => void shareSite()}>Share Vectraa</button>} />
  </main>;
}

function svgPalette(svg: string): string[] {
  const found: string[] = [];
  const seen = new Set<string>();
  for (const match of svg.matchAll(/(?:fill|stroke)="(rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)|#[0-9a-fA-F]{3,8})"/g)) {
    const value = match[1].replace(/\s+/g, '');
    if (value === 'none' || /rgb\(255,255,255\)/i.test(value) || /^#f{3}(?:f{3})?$/i.test(value)) continue;
    if (seen.has(value)) continue;
    seen.add(value);
    found.push(value);
    if (found.length === 12) break;
  }
  return found;
}

function HeroLinks({ source }: { source: string }) {
  return <p className="heroLinks">{inlineLinkSegments(source).map((segment, index) => segment.href ? <a key={`${segment.href}-${index}`} href={segment.href}>{segment.text}</a> : <span key={index}>{segment.text}</span>)}</p>;
}

function GuideTools({ tools }: { tools: GuidePage['tools'] }) {
  return <section className="guideTools"><h2>Tools I use</h2><p className="affiliateDisclosure">{AFFILIATE_DISCLOSURE}</p><ul>{tools.map((tool) => <li key={tool.name}><a href={tool.href} rel="sponsored nofollow noopener" target="_blank">{tool.name}</a> {tool.reason}</li>)}</ul></section>;
}

function GuideDirectory() {
  return <section className="contentSection guideDirectory"><span className="sectionKicker">VECTOR LEARNING CENTER</span><h2>Get a better result before you export.</h2><p className="sectionLead">Practical guidance for logo cleanup, printing, cutting machines and manageable SVG files.</p><div className="guideCards">{GUIDE_PAGES.map((guide) => <a key={guide.path} href={guide.path}><span>{guide.eyebrow}</span><strong>{guide.heading}</strong><small>{guide.readingTime}</small></a>)}</div></section>;
}

function GuideView({ page }: { page: GuidePage }) {
  return <main>
    <header className="nav"><a className="brand" href="/">Vectraa<span>.</span></a><nav className="navLinks"><a href="/">Converter</a><a href="/svg-to-png">SVG to PNG</a><a href="#guide">Guide</a><a href="/about">About</a><a href="/privacy">Privacy</a></nav><div className="privacy">Free vector tools · private by design</div></header>
    <article id="guide" className="guidePage">
      <header className="guideHero"><p className="eyebrow">{page.eyebrow}</p><h1>{page.heading}</h1><p className="lead">{page.lead}</p><div className="guideMeta"><span>Updated {page.updated}</span><span>{page.readingTime}</span></div><GuideCtas links={page.relatedConverters} /></header>
      <div className="guideBody">{page.sections.map((section) => <section key={section.heading}><h2>{section.heading}</h2>{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}{section.tips && <ul>{section.tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>}</section>)}<GuideTools tools={page.tools} /></div>
      <section className="guideFaq"><h2>Questions before you export</h2><FaqList items={page.faqs} /></section>
      <aside className="guideConversion"><span className="sectionKicker">TRY IT ON YOUR ARTWORK</span><h2>Turn the advice into a cleaner vector.</h2><p>Vectraa analyzes the source, compares trace candidates and lets you inspect the SVG before downloading.</p><GuideCtas links={page.relatedConverters} /></aside>
    </article>
    <div id="related-guides"><GuideDirectory /></div>
    <ToolkitDirectory />
    <HeicDirectory />
    <ImagePdfDirectory />
    <PassportDirectory />
    <ResizerDirectory />
    <section className="contentSection converterDirectory"><span className="sectionKicker">EXPLORE CONVERTERS</span><h2>Choose a converter for your source artwork.</h2><nav>{LANDING_PAGES.map((converter) => <a key={converter.path} href={converter.path}>{converter.heading}</a>)}</nav></section>
    <SiteFooter />
  </main>;
}
