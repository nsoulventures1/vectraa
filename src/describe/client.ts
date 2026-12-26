import { detectRasterMime } from '../vector/fileSignature';
import { DESCRIBE_MESSAGES } from './messages';
import type { DescribeStyle } from './styles';

// Modal may use most of a 60 s attempt before Workers AI draws the fallback.
const DESCRIBE_TIMEOUT_MS = 120_000;

export class DescribeLimitError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DescribeLimitError';
  }
}

export class DescribeUnavailableError extends Error {
  constructor() {
    super(DESCRIBE_MESSAGES.unavailable);
    this.name = 'DescribeUnavailableError';
  }
}

export async function requestDescribedImage(prompt: string, style: DescribeStyle): Promise<File> {
  let response: Response;
  try {
    response = await fetch('/api/describe', {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'image/jpeg,image/png,image/webp' },
      body: JSON.stringify({ prompt, style }),
      cache: 'no-store',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(DESCRIBE_TIMEOUT_MS),
    });
  } catch {
    throw new DescribeUnavailableError();
  }
  if (response.status === 429) throw new DescribeLimitError(await errorMessage(response, prompt));
  if (!response.ok) throw new DescribeUnavailableError();

  const bytes = new Uint8Array(await response.arrayBuffer());
  const mime = detectRasterMime(bytes);
  if (!mime) throw new DescribeUnavailableError();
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
  return DESCRIBE_MESSAGES.minute;
}
