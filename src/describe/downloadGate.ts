import type { DescribeUsage } from './usage';

export type ExportOrigin = 'upload' | 'describe';

export type ExportDecision = { proceed: true } | { proceed: false; message: string };

/**
 * The only paywall decision for exporting an SVG.
 * Upload conversions always proceed. Describe conversions call allowDescribeDownload.
 * Downloads are free today. When payments exist, change allowDescribeDownload and nowhere else.
 */
export function decideExport(request: { origin: ExportOrigin; freeGenerations: number }): ExportDecision {
  if (request.origin !== 'describe') return { proceed: true };
  const decision = allowDescribeDownload({ freeGenerations: request.freeGenerations });
  if (!decision.allowed) return { proceed: false, message: decision.message };
  return { proceed: true };
}

export type DescribeDownloadDecision = { allowed: true } | { allowed: false; message: string };

/**
 * Preview is already on screen before this runs. A later paywall returns
 * `{ allowed: false, message }` once freeGenerations is past the included drawing
 * (the first one) and the visitor has not paid. Do not download a describe result without this check.
 */
export function allowDescribeDownload(_usage: DescribeUsage): DescribeDownloadDecision {
  return { allowed: true };
}
