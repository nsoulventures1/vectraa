import { detectRasterMime } from '../vector/fileSignature';
import { DESCRIBE_MESSAGES } from './messages';
import type { DescribeStyle } from './styles';

export async function requestDescribedImage(prompt: string, style: DescribeStyle): Promise<File> {
  const response = await fetch('/api/describe', {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'image/jpeg,image/png,image/webp' },
    body: JSON.stringify({ prompt, style }),
    cache: 'no-store',
    referrerPolicy: 'no-referrer',
  });
  if (!response.ok) throw new Error(await errorMessage(response, prompt));

  const bytes = new Uint8Array(await response.arrayBuffer());
  const mime = detectRasterMime(bytes);
  if (!mime) throw new Error(DESCRIBE_MESSAGES.failed);
  const extension = mime === 'image/jpeg' ? 'jpg' : mime === 'image/png' ? 'png' : 'webp';
  return new File([bytes], `described-${style}.${extension}`, { type: mime });
}

async function errorMessage(response: Response, prompt: string): Promise<string> {
  try {
    const data = await response.json() as { error?: unknown };
    if (
      typeof data.error === 'string'
      && data.error.length > 0
      && data.error.length < 300
      && !data.error.includes('<')
      && !data.error.includes(prompt)
    ) return data.error;
  } catch {
    // Fall through to a generic message. Never surface a raw body.
  }
  if (response.status === 429) return DESCRIBE_MESSAGES.minute;
  if (response.status === 503) return DESCRIBE_MESSAGES.unavailable;
  return DESCRIBE_MESSAGES.failed;
}
