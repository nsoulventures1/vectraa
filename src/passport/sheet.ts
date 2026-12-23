export const SHEET_WIDTH_IN = 6;
export const SHEET_HEIGHT_IN = 4;
export const SHEET_DPI = 300;

export type SheetSlot = { x: number; y: number; width: number; height: number };

export function sheetSlots(photoWidth: number, photoHeight: number, gap = 24, margin = 36): { width: number; height: number; slots: SheetSlot[] } {
  const width = SHEET_WIDTH_IN * SHEET_DPI;
  const height = SHEET_HEIGHT_IN * SHEET_DPI;
  const slots: SheetSlot[] = [];
  for (let y = margin; y + photoHeight <= height - margin; y += photoHeight + gap) {
    for (let x = margin; x + photoWidth <= width - margin; x += photoWidth + gap) {
      slots.push({ x, y, width: photoWidth, height: photoHeight });
    }
  }
  return { width, height, slots };
}
