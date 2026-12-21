import { ImageFailure, mime } from './types';

export const icoSizes = [16, 24, 32, 48, 64, 128, 256] as const;
export type IconSize = (typeof icoSizes)[number];
export const websiteSizes: readonly IconSize[] = [16, 32, 48];

export interface IconImage { size: IconSize; png: Uint8Array<ArrayBuffer> }
export function packIco(images: IconImage[]) {
  const allowed = new Set<number>(icoSizes);
  if (!images.length || images.length > icoSizes.length || new Set(images.map(image => image.size)).size !== images.length)
    throw new ImageFailure('encode');
  const head = 6 + 16 * images.length;
  let offset = head;
  const bytes = new Uint8Array(head + images.reduce((sum, image) => sum + image.png.length, 0));
  const header = new DataView(bytes.buffer);
  header.setUint16(2, 1, true);
  header.setUint16(4, images.length, true);
  images.forEach(({ size, png }, index) => {
    const view = new DataView(png.buffer, png.byteOffset, png.byteLength);
    if (!allowed.has(size) || png.length < 33 || view.getUint32(0) !== 0x89504e47 ||
      view.getUint32(4) !== 0x0d0a1a0a || view.getUint32(12) !== 0x49484452 ||
      view.getUint32(16) !== size || view.getUint32(20) !== size)
      throw new ImageFailure('output');
    const entry = 6 + index * 16;
    bytes[entry] = bytes[entry + 1] = size & 255;
    header.setUint16(entry + 4, 1, true);
    header.setUint16(entry + 6, 32, true);
    header.setUint32(entry + 8, png.length, true);
    header.setUint32(entry + 12, offset, true);
    bytes.set(png, offset);
    offset += png.length;
  });
  return new Blob([bytes], { type: mime.ico });
}
