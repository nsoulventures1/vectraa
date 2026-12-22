import { composeFallbackLetterMark, type DescribedMark } from './letterMark';
import { composeDescribedSubjectMention } from './subjectMark';
import type { DescribeStyle } from './styles';

/** Device drawing used when the image service is unavailable, fails, or times out. */
export function composeDescribeFallback(prompt: string, style: DescribeStyle): DescribedMark {
  return composeDescribedSubjectMention(prompt, style) ?? composeFallbackLetterMark(prompt, style);
}
