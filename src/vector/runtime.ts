import type { ImageAnalysis, VectorizeOptions } from './types';
import type { VectorEngine } from './types';

let enginePromise: Promise<VectorEngine> | null = null;

/** Load the tracer only when a file is analysed or converted. */
export async function loadVectorEngine(): Promise<VectorEngine> {
  if (!enginePromise) {
    enginePromise = import('./JsVectorEngine').then(({ JsVectorEngine }) => new JsVectorEngine());
  }
  return enginePromise;
}

export async function analyzeImageFile(file: File): Promise<ImageAnalysis> {
  const { analyzeImage } = await import('./analyzeImage');
  return analyzeImage(file);
}

export async function recommendForAnalysis(analysis: ImageAnalysis) {
  const { recommendVectorWorkflow } = await import('./recommendation');
  return recommendVectorWorkflow(analysis);
}

export async function rescueLogoFile(file: File, analysis: ImageAnalysis): Promise<File> {
  const { preprocessLogoForRescue, recommendedLogoRescueOptions } = await import('./logoRescue');
  return preprocessLogoForRescue(file, recommendedLogoRescueOptions(analysis));
}

export async function traceBestOf(file: File, options: VectorizeOptions, passes: number) {
  const [{ vectorizeBestOf }, engine] = await Promise.all([import('./multipass'), loadVectorEngine()]);
  return vectorizeBestOf(engine, file, options, passes);
}
