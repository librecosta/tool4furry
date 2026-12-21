import { acceptImage, encodeImage } from '../image/browser-codec';
import type { EncodeOperation } from '../image/avif-output';
import type { ImageLimits } from '../image/limits';
import type { ImageResources } from '../image/resources';
import type { IconSource } from '../image/ico-reader';
import { imageBudget, ImageFailure, type ImageSource } from '../image/types';
import type { EncodeSettings } from './presets';

export async function acceptConversion(...args: Parameters<typeof acceptImage>): Promise<IconSource> {
  try {
    return await acceptImage(...args);
  } catch (error) {
    if (!(error instanceof ImageFailure && error.code === 'unsupported' && error.detail === 'ico')) throw error;
    const { readIcon } = await import('../image/ico-reader');
    return readIcon(args[0], args[1], args[2] ?? imageBudget);
  }
}

export async function encodeConversion(
  source: ImageSource, settings: EncodeSettings,
  resources: ImageResources, limits: ImageLimits = imageBudget,
  operation?: EncodeOperation,
) {
  const { format } = settings;
  if (format !== 'ico' && format !== 'bmp') return encodeImage(source, { ...settings, format }, resources, limits, operation);
  const { encodeWindowsImage } = await import('../image/windows-output');
  return encodeWindowsImage(source, { ...settings, format }, resources, limits, operation?.signal);
}
