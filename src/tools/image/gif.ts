import { Reader } from './inspect-image';
import { checkDimensions, imageBudget, ImageFailure } from './types';

export async function inspectGif(blob: Blob, limits = imageBudget) {
  if (blob.size > limits.bytes) throw new ImageFailure('bytes');
  const reader = new Reader(blob);
  const header = await reader.read(0, 13);
  const width = header[6] + 256 * header[7], height = header[8] + 256 * header[9];
  checkDimensions(width, height, limits);
  const table = (flags: number) => flags & 128 ? 3 * 2 ** ((flags & 7) + 1) : 0;
  let cursor = 13 + table(header[10]);
  let frames = 0;
  let blocks = 0;
  while (cursor < blob.size) {
    const marker = await reader.byte(cursor++);
    if (marker === 0x3b && frames) return { width, height, animated: false };
    if (marker === 0x2c) {
      const descriptor = await reader.read(cursor, 9);
      const rect = new DataView(descriptor.buffer, descriptor.byteOffset, 8);
      const w = rect.getUint16(4, true), h = rect.getUint16(6, true);
      if (!w || !h || rect.getUint16(0, true) + w > width || rect.getUint16(2, true) + h > height)
        throw new ImageFailure('corrupt');
      if (++frames === 2) return { width, height, animated: true };
      cursor += 10 + table(descriptor[8]);
    } else if (marker === 0x21) {
      cursor++; // Extension label followed by length-prefixed blocks.
    } else throw new ImageFailure('corrupt');
    let length: number;
    do {
      if (++blocks > 4096 + Math.ceil(blob.size / 16)) throw new ImageFailure('corrupt');
      length = await reader.byte(cursor++);
      cursor += length;
    } while (length);
  }
  throw new ImageFailure('corrupt');
}

export function isGif(header: string) {
  return header.startsWith('GIF87a') || header.startsWith('GIF89a');
}
