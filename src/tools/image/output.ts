import type { Capabilities } from './browser-codec';
import { formats } from './types';

export const conversionFormats = [...formats, 'ico', 'bmp'] as const;
export type ConversionFormat = (typeof conversionFormats)[number];

// Static delivery capabilities. Encoders still check device and size at runtime.
export const outputs = {
  png:  { encoder: 'canvas', alpha: 'preserve', quality: false },
  jpeg: { encoder: 'canvas', alpha: 'none', quality: true },
  webp: { encoder: 'canvas', alpha: 'preserve', quality: true },
  avif: { encoder: 'worker', alpha: 'preserve', quality: true },
  ico:  { encoder: 'png-container', alpha: 'opt-out', quality: false },
  bmp:  { encoder: 'bitmap', alpha: 'opt-in', quality: false },
} as const;

export function outputAvailable(capabilities: Capabilities | undefined, format: ConversionFormat) {
  if (!capabilities) return false;
  if (format === 'bmp') return !!capabilities.bmp?.supported;
  return !!capabilities[format === 'ico' ? 'png' : format]?.supported;
}
