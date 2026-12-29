import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { FaqList, SiteFooter , AllToolsDirectory, HowToBlock } from '../marketing/SiteChrome';
import { applyPageMetadata } from '../marketing/metadata';
import type { PassportPage } from '../marketing/passport';
import { replacePlainBackground } from '../passport/background';
import { clampOffset, coverScale, cropSourceRect } from '../passport/crop';
import { sheetSlots } from '../passport/sheet';
import { PASSPORT_SPECS, passportSpec, pixelsFor } from '../passport/specs';

const FRAME_WIDTH = 280;

export function PassportPhotoPage({ page }: { page: PassportPage }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const dragRef = useRef<{ x: number; y: number; offsetX: number; offsetY: number } | null>(null);
  const [specId, setSpecId] = useState(page.defaultSpec);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ offsetX: 0, offsetY: 0 });
  const [whiteBackground, setWhiteBackground] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const spec = passportSpec(specId);
  const frameHeight = Math.round(FRAME_WIDTH * (spec.heightMm / spec.widthMm));

  useEffect(() => {
    applyPageMetadata({ passport: page });
  }, [page]);

  useEffect(() => {
    drawPreview();
  });

  function view() {
    const image = imageRef.current;
    if (!image) return null;
    return { imageWidth: image.naturalWidth, imageHeight: image.naturalHeight, frameWidth: FRAME_WIDTH, frameHeight, zoom, ...offset };
  }

  function drawPreview() {
    const canvas = canvasRef.current;
    const image = imageRef.current;
    const current = view();
    if (!canvas || !image || !current) return;
    canvas.width = FRAME_WIDTH;
    canvas.height = frameHeight;
    const context = canvas.getContext('2d');
    if (!context) return;
    const scale = coverScale(current) * zoom;
    const drawWidth = image.naturalWidth * scale;
    const drawHeight = image.naturalHeight * scale;
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, FRAME_WIDTH, frameHeight);
    context.drawImage(image, (FRAME_WIDTH - drawWidth) / 2 + offset.offsetX, (frameHeight - drawHeight) / 2 + offset.offsetY, drawWidth, drawHeight);
  }

  async function openFile(file: File) {
    setError(null);
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      imageRef.current = image;
      setZoom(1);
      setOffset({ offsetX: 0, offsetY: 0 });
      setReady(true);
      URL.revokeObjectURL(url);
    };
    image.onerror = () => {
      setError('Could not read that image.');
      URL.revokeObjectURL(url);
    };
    image.src = url;
  }

  function renderPhoto(): HTMLCanvasElement | null {
    const image = imageRef.current;
    const current = view();
    if (!image || !current) return null;
    const size = pixelsFor(spec);
    const canvas = document.createElement('canvas');
    canvas.width = size.width;
    canvas.height = size.height;
    const context = canvas.getContext('2d');
    if (!context) return null;
    const source = cropSourceRect(current);
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, size.width, size.height);
    context.drawImage(image, source.x, source.y, source.width, source.height, 0, 0, size.width, size.height);
    if (whiteBackground) {
      const pixels = context.getImageData(0, 0, size.width, size.height);
      replacePlainBackground(pixels.data, size.width, size.height);
      context.putImageData(pixels, 0, 0);
    }
    return canvas;
  }

  async function downloadPhoto() {
    const canvas = renderPhoto();
    if (!canvas) return;
    const blob = await canvasBlob(canvas);
    save(blob, `${spec.id}-passport-photo.jpg`);
  }

  async function downloadSheet() {
    const photo = renderPhoto();
    if (!photo) return;
    const layout = sheetSlots(photo.width, photo.height);
    if (layout.slots.length === 0) {
      setError('This photo size does not fit on a 4 × 6 inch sheet.');
      return;
    }
    const sheet = document.createElement('canvas');
    sheet.width = layout.width;
    sheet.height = layout.height;
    const context = sheet.getContext('2d');
    if (!context) return;
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, sheet.width, sheet.height);
    for (const slot of layout.slots) {
      context.drawImage(photo, slot.x, slot.y, slot.width, slot.height);
      context.strokeStyle = '#cccccc';
      context.strokeRect(slot.x + 0.5, slot.y + 0.5, slot.width - 1, slot.height - 1);
    }
    save(await canvasBlob(sheet), 'passport-photo-4x6.jpg');
  }

  function onPointerDown(event: PointerEvent<HTMLCanvasElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { x: event.clientX, y: event.clientY, offsetX: offset.offsetX, offsetY: offset.offsetY };
  }

  function onPointerMove(event: PointerEvent<HTMLCanvasElement>) {
    const drag = dragRef.current;
    const current = view();
    if (!drag || !current) return;
    const next = clampOffset({ ...current, offsetX: drag.offsetX + event.clientX - drag.x, offsetY: drag.offsetY + event.clientY - drag.y });
    setOffset(next);
  }

  return <main>
    <header className="nav"><a className="brand" href="/">Vectraa<span>.</span></a><nav className="navLinks"><a href="/">Converter</a><a href="/passport-photo-maker">Passport photo</a><a href="/india-passport-photo">India</a><a href="/us-passport-photo">US</a><a href="/image-resizer-kb">Resize in KB</a><a href="/privacy">Privacy</a></nav><div className="privacy">Private by design · processed on your device</div></header>
    <section className="hero toolHero"><p className="eyebrow">{page.eyebrow}</p><h1>{page.heading}</h1><p className="lead">{page.lead}</p></section>
    <section className="toolStudio" aria-label={page.heading}>
      <div className="toolCard">
        <div className="cardHead"><span>PHOTO</span></div>
        <input ref={inputRef} hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => { const file = event.target.files?.[0]; if (file) void openFile(file); event.currentTarget.value = ''; }} />
        <button className="drop" type="button" onClick={() => inputRef.current?.click()}><span className="uploadIcon">↑</span><strong>{ready ? 'Choose another photo' : 'Drop a portrait photo here'}</strong><small>JPG, PNG or WebP. The crop stays in your browser. There is no upload and no daily cap.</small></button>
      </div>
      <div className="toolCard">
        <div className="cardHead"><span>CROP</span><span className="score">{spec.widthMm} × {spec.heightMm} mm</span></div>
        {ready ? <canvas ref={canvasRef} className="passportCrop" aria-label="Passport crop preview" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={() => { dragRef.current = null; }} /> : <div className="empty"><span>◇</span><strong>The crop will appear here</strong><small>Drag the photo to place the face.</small></div>}
      </div>
    </section>
    <section className="toolControls">
      <label>Photo size<select aria-label="Photo size" value={specId} onChange={(event) => { setSpecId(event.target.value); setOffset({ offsetX: 0, offsetY: 0 }); }}>{PASSPORT_SPECS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
      <label>Zoom <b>{zoom.toFixed(2)}</b><input aria-label="Crop zoom" type="range" min={1} max={3} step={0.05} value={zoom} onChange={(event) => setZoom(Number(event.target.value))} /></label>
      <label className="checkLabel"><input type="checkbox" checked={whiteBackground} onChange={(event) => setWhiteBackground(event.target.checked)} /> Replace a plain background with white</label>
      <div className="actions"><button className="primary" type="button" disabled={!ready} onClick={() => void downloadPhoto()}>Download photo</button><button className="secondary" type="button" disabled={!ready} onClick={() => void downloadSheet()}>Download 4×6 sheet</button></div>
      <p className="toolMeta">{spec.verified ? 'Checked against an official source. ' : 'Typical size, not confirmed for every mission. '}{spec.source} {spec.note}</p>
      <p className="toolMeta">The white background option only replaces a plain backdrop that touches the edges. It is not a studio cut-out. After cropping, <a href="/image-resizer-kb">resize the photo to a KB limit</a> if a form asks for one.</p>
      {error && <div role="alert" className="error">{error}</div>}
    </section>
    <section className="contentSection landingContent"><span className="sectionKicker">HOW THIS TOOL WORKS</span><h2>{page.heading}</h2><p className="sectionLead">{page.intro}</p><div className="contentGrid">{page.benefits.map((benefit, index) => <article key={benefit.title}><b>0{index + 1}</b><h3>{benefit.title}</h3><p>{benefit.body}</p></article>)}</div><div className="guideBody landingArticle">{page.sections.map((section) => <section key={section.heading}><h2>{section.heading}</h2>{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>)}</div></section>
    <HowToBlock path={page.path} /><section id="faq" className="contentSection"><span className="sectionKicker">FAQ</span><h2>Useful answers before you crop.</h2><FaqList items={page.faqs} /></section>
    <section className="contentSection converterDirectory"><span className="sectionKicker">PASSPORT PHOTO</span><h2>Related tools</h2><nav>{page.related.map((link) => <a key={link.path} href={link.path}>{link.label}</a>)}</nav></section>
    <AllToolsDirectory currentPath={page.path} />
    <SiteFooter />
  </main>;
}

function canvasBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Could not write the photo.')), 'image/jpeg', 0.92));
}

function save(blob: Blob, name: string) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  URL.revokeObjectURL(link.href);
}
