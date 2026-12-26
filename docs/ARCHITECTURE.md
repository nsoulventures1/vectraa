# Vectraa architecture — V1

## Goal

Ship a genuinely useful, free raster-to-vector web application without requiring a paid conversion backend.

## Processing boundary

Basic JPG/PNG/WebP conversion is local-first:

1. Browser validates the file.
2. Browser decodes it locally.
3. Lightweight analysis chooses/suggests a preset.
4. CPU-heavy tracing executes away from the main UI thread.
5. Vectraa validates the returned SVG before rendering it.
6. Structural quality metrics are computed.
7. User previews and downloads the SVG.
8. Object URLs, decoded bitmaps and worker resources are released.

No normal conversion requires a Vectraa image-storage service.

## Vector engine boundary

UI code depends only on the `VectorEngine` interface. The first adapter will target the browser/WASM VTracer ecosystem. This avoids coupling product UX to one tracing implementation.

## Safety

Generated SVG is treated as untrusted markup until inspected. The application must never inject arbitrary uploaded SVG into the page. Raster input is restricted to supported MIME types and bounded sizes.

## Describe → Vector

Describe what you want sends only the typed description to the Worker. The Worker first calls the self-hosted FLUX.1-schnell server when `MODAL_DESCRIBE_TOKEN` is set. If that server is missing, errors, times out, or returns 429, the Worker falls back to Cloudflare Workers AI (`@cf/black-forest-labs/flux-1-schnell`) and returns a raster image. The browser traces that image with the same on-device pipeline as an upload, so the SVG is real paths.

Uploaded images still never leave the device. The description is not logged or stored.

The preview and the download are separate. `decideExport` in `src/describe/downloadGate.ts` is the only check before `downloadSvg`. It allows the download today. A later paywall should change `allowDescribeDownload` and leave the preview alone. The free-generation count is in localStorage under `vectraa.describe.freeGenerations`. The Worker also caps each network address.

## Hosting

The site is static assets plus a Worker. Tracing still runs on the visitor's device. Drawing prefers the Modal FLUX.1-schnell endpoint, then the Workers AI binding, with per-address limits in front of the model.
