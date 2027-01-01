export type VectorPreset = 'logo' | 'illustration' | 'line-art' | 'signature' | 'high-detail';

export interface VectorizeOptions {
  preset: VectorPreset;
  detail: number;
  smoothing: number;
  colors: number;
  transparentBackground: boolean;
  /** Keep white enclosed by the artwork as a filled shape. Describe uses this so interiors survive on a non-white page. */
  keepEnclosedWhite?: boolean;
  /** Keep a full-bleed illustration canvas instead of knocking it out as logo paper. */
  keepCanvas?: boolean;
}

export interface ImageAnalysis {
  width: number;
  height: number;
  megapixels: number;
  hasAlpha: boolean;
  likelyKind: VectorPreset;
  confidence: number;
  signals: {
    edgeDensity: number;
    colorComplexity: number;
    lightBackground: number;
    alphaCoverage: number;
    midtoneCoverage: number;
    paletteConcentration: number;
    significantColors?: number;
    majorColors?: number;
  };
  palette?: string[];
  warnings: string[];
}

export interface VectorQuality {
  validSvg: boolean;
  paths: number;
  nodesApprox: number;
  bytes: number;
  score: number;
  /** 0–100 edge smoothness. Set for logo traces; rough outlines score lower. */
  edgeSmoothness?: number;
  warnings: string[];
}

export interface VectorResult {
  svg: string;
  quality: VectorQuality;
  elapsedMs: number;
}

export interface VectorEngine {
  readonly id: string;
  vectorize(file: File, options: VectorizeOptions): Promise<VectorResult>;
}
