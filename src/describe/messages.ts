/** User-facing copy for Describe. The server never echoes the typed description. */

export const DESCRIBE_LIMITS = {
  perMinute: 3,
  perDay: 15,
  minPromptLength: 3,
  maxPromptLength: 200,
} as const;

export const DESCRIBE_MESSAGES = {
  tooShort: 'Describe what you want in at least 3 characters.',
  tooLong: 'Keep the description to 200 characters or fewer.',
  badJson: 'Send a short description of the image you want.',
  badStyle: 'Choose Logo, Icon, Stamp or Line art.',
  blocked: 'That description is not something Vectraa can draw. Try a logo, icon, stamp or simple object.',
  minute: 'Please wait a minute before drawing another image.',
  day: 'You have reached today’s free drawing limit for this network. It resets at midnight UTC. You can still upload an image, and that picture stays on your device.',
  unavailable: 'Image drawing is unavailable right now. Try again later, or upload an image. Uploaded pictures stay on your device.',
  failed: 'Vectraa could not draw that image. Try a simpler description, or upload an image instead.',
  fallback: 'A simpler version was drawn on this device.',
} as const;

export type DescribeErrorCode = 'invalid' | 'blocked' | 'minute' | 'day' | 'unavailable' | 'failed';
