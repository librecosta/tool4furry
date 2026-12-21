import { qualifyCanvasAvif } from './inspect-avif';
import { avifFits, type ImageLimits } from './limits';
import { ImageFailure, mime } from './types';
import type { AvifEncoder } from './avif-encoder';

export type EncodeOperation = { signal?: AbortSignal; avif: AvifEncoder };

export async function encodeAvifPixels(
  pixels: ImageData, width: number, height: number, quality: number,
  limits: ImageLimits, operation: EncodeOperation, fullChroma = false,
) {
  if (!avifFits(width, height, limits, fullChroma)) throw new ImageFailure('avifBudget');
  const buffer = await operation.avif.encode(pixels.data.buffer as ArrayBuffer, width, height, quality, fullChroma, operation.signal);
  if (operation.signal?.aborted) throw new ImageFailure('cancelled');
  return qualifyCanvasAvif(new Blob([buffer], { type: mime.avif }), limits);
}
