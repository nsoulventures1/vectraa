export type CropView = {
  imageWidth: number;
  imageHeight: number;
  frameWidth: number;
  frameHeight: number;
  zoom: number;
  offsetX: number;
  offsetY: number;
};

export function coverScale(view: Pick<CropView, 'imageWidth' | 'imageHeight' | 'frameWidth' | 'frameHeight'>): number {
  return Math.max(view.frameWidth / view.imageWidth, view.frameHeight / view.imageHeight);
}

export function cropSourceRect(view: CropView): { x: number; y: number; width: number; height: number } {
  const scale = coverScale(view) * view.zoom;
  const drawWidth = view.imageWidth * scale;
  const drawHeight = view.imageHeight * scale;
  const left = (view.frameWidth - drawWidth) / 2 + view.offsetX;
  const top = (view.frameHeight - drawHeight) / 2 + view.offsetY;
  return {
    x: (0 - left) / scale,
    y: (0 - top) / scale,
    width: view.frameWidth / scale,
    height: view.frameHeight / scale,
  };
}

export function clampOffset(view: CropView): { offsetX: number; offsetY: number } {
  const scale = coverScale(view) * view.zoom;
  const drawWidth = view.imageWidth * scale;
  const drawHeight = view.imageHeight * scale;
  const maxX = Math.max(0, (drawWidth - view.frameWidth) / 2);
  const maxY = Math.max(0, (drawHeight - view.frameHeight) / 2);
  return {
    offsetX: Math.min(maxX, Math.max(-maxX, view.offsetX)),
    offsetY: Math.min(maxY, Math.max(-maxY, view.offsetY)),
  };
}
