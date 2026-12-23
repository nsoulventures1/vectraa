/** Form portals in India almost always count 1 KB as 1024 bytes. Using 1000 would undershoot those checkers. */
export const BYTES_PER_KB = 1024;

export function kbToBytes(kb: number): number {
  return Math.round(kb * BYTES_PER_KB);
}

export function bytesToKb(bytes: number): number {
  return bytes / BYTES_PER_KB;
}

export function formatKb(bytes: number): string {
  const kb = bytesToKb(bytes);
  return `${kb >= 10 ? kb.toFixed(1) : kb.toFixed(2)} KB`;
}

export function lengthToPixels(value: number, unit: 'px' | 'cm' | 'mm', dpi: number): number {
  if (!Number.isFinite(value) || value <= 0) throw new Error('Enter a size greater than zero.');
  if (unit === 'px') return Math.max(1, Math.round(value));
  const inches = unit === 'cm' ? value / 2.54 : value / 25.4;
  const safeDpi = Number.isFinite(dpi) && dpi > 0 ? dpi : 200;
  return Math.max(1, Math.round(inches * safeDpi));
}
