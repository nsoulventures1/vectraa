import type { DescribeStyle } from './styles';

export async function loadDescribeComposer() {
  const module = await import('./DescribeComposer');
  return module.DescribeComposer;
}

export async function drawDescribedMark(prompt: string, style: DescribeStyle) {
  const [{ composeDescribedMark }, { composeDescribedSubject }] = await Promise.all([
    import('./letterMark'),
    import('./subjectMark'),
  ]);
  return composeDescribedMark(prompt, style) ?? composeDescribedSubject(prompt, style);
}

export async function rasterizeMark(svg: string) {
  const { rasterizeDescribedMark } = await import('./letterMark');
  return rasterizeDescribedMark(svg);
}

export async function requestImage(prompt: string, style: DescribeStyle) {
  const { requestDescribedImage } = await import('./client');
  return requestDescribedImage(prompt, style);
}

export async function prepareImage(file: File, style: DescribeStyle, prompt: string) {
  const { prepareDescribedFile } = await import('./prepareArtwork');
  return prepareDescribedFile(file, style, prompt);
}

export async function fallbackMark(prompt: string, style: DescribeStyle) {
  const { composeDescribeFallback } = await import('./fallbackMark');
  return composeDescribeFallback(prompt, style);
}

export async function isDescribeLimit(error: unknown): Promise<boolean> {
  const { DescribeLimitError } = await import('./client');
  return error instanceof DescribeLimitError;
}
