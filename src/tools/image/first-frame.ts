import { toBlob } from './browser-codec';
import { ImageFailure, type ImageInfo } from './types';
import { desktopImageLimits, type ImageLimits } from './limits';
import { ImageResources } from './resources';

// Decode a single complete frame, never an <img> sampled at playback time.
// An APNG can include an unrelated default image. Require an animation track.
export async function firstFrame(blob: Blob, info: ImageInfo, limits: ImageLimits) {
  const { width, height } = info;
  if (info.orientation !== 1) throw new ImageFailure('orientation');
  if (width * height > desktopImageLimits.pixels || blob.size > desktopImageLimits.bytes)
    throw new ImageFailure('dimensions');
  const resources = new ImageResources();
  const canvas = resources.canvas(width, height);
  try {
    const context = canvas.getContext('2d');
    if (!context) throw new ImageFailure('decode');
    if (typeof ImageDecoder !== 'undefined' && await ImageDecoder.isTypeSupported(blob.type)) {
      const decoder = new ImageDecoder({ type: blob.type, data: blob.stream(), preferAnimation: true });
      try {
        const { image, complete } = await decoder.decode({ frameIndex: 0, completeFramesOnly: true });
        try {
          if (!complete || image.displayWidth !== width || image.displayHeight !== height ||
              (info.format === 'png' && !decoder.tracks.selectedTrack?.animated))
            throw new ImageFailure('animated');
          context.drawImage(image, 0, 0);
        } finally { image.close(); }
      } finally { decoder.close(); }
    } else {
      if (info.format === 'png') throw new ImageFailure('animated');
      const bitmap = await resources.bitmap(blob);
      try {
        if (bitmap.width !== width || bitmap.height !== height) throw new ImageFailure('decode');
        context.drawImage(bitmap, 0, 0);
      } finally { resources.close(bitmap); }
    }
    const still = await toBlob(canvas, 'image/png');
    if (still.size > limits.bytes) throw new ImageFailure('bytes');
    return still;
  } catch (error) {
    if (error instanceof ImageFailure) throw error;
    throw new ImageFailure('decode');
  } finally { resources.release(canvas); }
}
