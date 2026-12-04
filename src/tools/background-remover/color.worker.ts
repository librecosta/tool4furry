import { eraseColor, type Mask } from './mask-edits';

export type ColorQuery = { seed: number; tolerance: number; connected: boolean };
export type ColorRequest = { file: File; mask: Mask } | { id: number; query: ColorQuery };
export type ColorResponse = {
  id: number;
} & ({ mask: Mask; color: string } | { error: 'transparent' | 'pixels' });

async function readOriginal(file: File) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
  try {
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(bitmap, 0, 0);
    return { width: bitmap.width, pixels: ctx.getImageData(0, 0, bitmap.width, bitmap.height).data };
  } finally {
    bitmap.close();
    canvas.width = canvas.height = 0;
  }
}

let source: Promise<Awaited<ReturnType<typeof readOriginal>> | undefined> | undefined;
let originalMask: Mask;

async function preview({ id, query }: Extract<ColorRequest, { id: number }>) {
  const send = (response: ColorResponse, transfer: Transferable[] = []) => self.postMessage(response, { transfer });
  try {
    const original = await source;
    if (!original) { send({ id, error: 'pixels' }); return; }
    const { pixels, width } = original;
    const { seed, tolerance, connected } = query;
    if (!pixels[seed * 4 + 3]) {
      send({ id, error: 'transparent' });
      return;
    }
    const color = '#' + Array.from(pixels.subarray(seed * 4, seed * 4 + 3), byte => byte.toString(16).padStart(2, '0')).join('').toUpperCase();
    const mask = eraseColor(originalMask, pixels, width, seed, tolerance, connected);
    send({ id, mask, color }, [mask.buffer]);
  } catch {
    send({ id, error: 'pixels' });
  }
}

self.onmessage = ({ data }: MessageEvent<ColorRequest>) => {
  if ('file' in data) {
    originalMask = data.mask;
    source = readOriginal(data.file).catch(() => undefined);
  } else {
    void preview(data);
  }
};
