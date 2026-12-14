/**
 * Free-generation count for a later paywall.
 * The server still caps each network address. This count is what the download gate will read.
 * It stores a number only — never the description, the image, or the SVG.
 */

export const DESCRIBE_USAGE_KEY = 'vectraa.describe.freeGenerations';

export type DescribeUsage = { freeGenerations: number };

type DescribeStorage = Pick<Storage, 'getItem' | 'setItem'>;

let sessionCount = 0;

function browserStorage(): DescribeStorage | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage;
  } catch {
    return null;
  }
}

export function readDescribeGenerations(storage: DescribeStorage | null = browserStorage()): number {
  if (!storage) return sessionCount;
  try {
    const raw = storage.getItem(DESCRIBE_USAGE_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as { freeGenerations?: unknown };
    const count = parsed.freeGenerations;
    if (typeof count !== 'number' || !Number.isFinite(count) || count < 0) return 0;
    return Math.floor(count);
  } catch {
    return 0;
  }
}

export function recordDescribeGeneration(storage: DescribeStorage | null = browserStorage()): number {
  const next = readDescribeGenerations(storage) + 1;
  sessionCount = next;
  if (!storage) return next;
  try {
    storage.setItem(DESCRIBE_USAGE_KEY, JSON.stringify({ freeGenerations: next } satisfies DescribeUsage));
  } catch {
    // Private mode can refuse storage. The session count still moves for this tab.
  }
  return next;
}
