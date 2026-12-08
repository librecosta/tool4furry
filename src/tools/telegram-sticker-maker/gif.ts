import { Reader } from '../image/inspect-image';
import { checkDimensions, imageBudget, ImageFailure } from '../image/types';

export async function inspectGif(blob: Blob) {
  if (blob.size > imageBudget.bytes) throw new ImageFailure('bytes');
  const reader = new Reader(blob);
  const header = await reader.read(0, 13);
  const width = header[6] + 256 * header[7], height = header[8] + 256 * header[9];
  checkDimensions(width, height, imageBudget);
  const table = (flags: number) => flags & 128 ? 3 * 2 ** ((flags & 7) + 1) : 0;
  let cursor = 13 + table(header[10]);
  let frames = 0;
  while (cursor < blob.size) {
    const marker = await reader.byte(cursor++);
    if (marker === 0x3b && frames) return { width, height, animated: false };
    if (marker === 0x2c) {
      const descriptor = await reader.read(cursor, 9);
      if (++frames === 2) return { width, height, animated: true };
      cursor += 10 + table(descriptor[8]);
    } else if (marker === 0x21) {
      cursor++; // Extension label followed by length-prefixed blocks.
    } else throw new ImageFailure('corrupt');
    let length: number;
    do {
      length = await reader.byte(cursor++);
      cursor += length;
    } while (length);
  }
  throw new ImageFailure('corrupt');
}

export function isGif(header: string) {
  return header.startsWith('GIF87a') || header.startsWith('GIF89a');
}

export function looksLikeVideo(bytes: Uint8Array) {
  const box = String.fromCharCode(...bytes.subarray(4, 8));
  const brand = String.fromCharCode(...bytes.subarray(8, 12));
  if (box === 'ftyp' && ['avif', 'avis', 'mif1', 'miaf'].includes(brand)) return false;
  return ['ftyp', 'moov', 'mdat', 'wide', 'free', 'skip'].includes(box) ||
    (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3);
}
