import { ImageFailure, mime } from './types';

// BI_RGB compatibility output or BITMAPV5HEADER with explicit RGBA masks.
// Read the canvas in bands to avoid a second full-size ImageData.
export function encodeBmp(context: CanvasRenderingContext2D, width: number, height: number, alpha: boolean) {
  const offset = alpha ? 138 : 54;
  const stride = Math.ceil(width * (alpha ? 4 : 3) / 4) * 4;
  const length = stride * height;
  if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) ||
      width < 1 || height < 1 || length + offset > 0xffffffff) throw new ImageFailure('dimensions');
  const head = new DataView(new ArrayBuffer(offset));
  head.setUint16(0, 0x4d42, true);
  head.setUint32(2, length + offset, true);
  head.setUint32(10, offset, true);
  head.setUint32(14, offset - 14, true);
  head.setInt32(18, width, true);
  head.setInt32(22, height, true);
  head.setUint16(26, 1, true);
  head.setUint16(28, alpha ? 32 : 24, true);
  head.setUint32(34, length, true);
  if (alpha) {
    head.setUint32(30, 3, true);
    [0xff0000, 0xff00, 0xff, 0xff000000].forEach((mask, i) => head.setUint32(54 + i * 4, mask, true));
    head.setUint32(70, 0x73524742, true); // LCS_sRGB
    head.setUint32(122, 4, true); // LCS_GM_IMAGES
  }
  const parts: BlobPart[] = [head];
  for (let end = height; end > 0; end -= 128) {
    const rows = Math.min(128, end);
    const { data } = context.getImageData(0, end - rows, width, rows);
    const band = new Uint8Array(rows * stride);
    for (let y = 0; y < rows; y++) {
      let p = (rows - 1 - y) * stride;
      for (let i = y * width * 4; i < (y + 1) * width * 4; i += 4) {
        band[p++] = data[i + 2];
        band[p++] = data[i + 1];
        band[p++] = data[i];
        if (alpha) band[p++] = data[i + 3];
      }
    }
    parts.push(new Blob([band]));
  }
  return new Blob(parts, { type: mime.bmp });
}
