import { inspectImage } from '../image/inspect-image';
import { ImageFailure, type ImageInfo } from '../image/types';
import { inspectGif, isGif } from '../image/gif';
import { looksLikeVideo } from './gif';

export type StickerInput =
  | { kind: 'static'; info: ImageInfo }
  | { kind: 'singleGif'; width: number; height: number }
  | { kind: 'animation'; format: 'gif' | 'webp' | 'png' | 'video' | 'unknown' }
  | { kind: 'unknown' };

export async function inspectStickerInput(blob: Blob): Promise<StickerInput> {
  const header = new Uint8Array(await blob.slice(0, 12).arrayBuffer());
  const signature = String.fromCharCode(...header);
  if (isGif(signature)) {
    const { width, height, animated } = await inspectGif(blob);
    return animated ? { kind: 'animation', format: 'gif' } : { kind: 'singleGif', width, height };
  }
  try {
    return { kind: 'static', info: await inspectImage(blob) };
  } catch (error) {
    if (!(error instanceof ImageFailure)) throw error;
    if (error.code === 'animated') {
      const format = signature.startsWith('RIFF') && signature.endsWith('WEBP')
        ? 'webp' : signature.startsWith('\x89PNG') ? 'png' : 'unknown';
      return { kind: 'animation', format };
    }
    if (looksLikeVideo(header)) return { kind: 'animation', format: 'video' };
    if (error.code === 'unsupported') return { kind: 'unknown' };
    throw error;
  }
}
