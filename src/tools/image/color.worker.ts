import { changedMaskTiles, editMaskByColor, type Mask, type MaskTile } from './mask-edits';

export type ColorQuery = Parameters<typeof editMaskByColor>[3];
export type ColorRequest = { source: Blob | ImageBitmap } | { id: number; mask: Mask; query: ColorQuery; tiles: boolean };
export type ColorResponse = {
  id: number;
} & ({ mask: Mask } | { tiles: MaskTile[] } | { error: 'transparent' | 'pixels' });

async function readOriginal(input: Blob | ImageBitmap) {
  const bitmap = input instanceof Blob ? await createImageBitmap(input, { imageOrientation: 'from-image' }) : input;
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
async function edit({ id, mask, query, tiles }: Extract<ColorRequest, { id: number }>) {
  const send = (response: ColorResponse, transfer: Transferable[] = []) => self.postMessage(response, { transfer });
  try {
    const original = await source;
    if (!original) { send({ id, error: 'pixels' }); return; }
    const { pixels, width } = original;
    const { seed } = query;
    if (!pixels[seed * 4 + 3]) {
      send({ id, error: 'transparent' });
      return;
    }
    const result = editMaskByColor(mask, pixels, width, query);
    if (tiles) {
      const changed = changedMaskTiles(mask, result, { width, height: mask.length / width }, query.crop);
      send({ id, tiles: changed }, changed.map(tile => tile.values.buffer));
    } else {
      send({ id, mask: result }, [result.buffer]);
    }
  } catch {
    send({ id, error: 'pixels' });
  }
}

self.onmessage = ({ data }: MessageEvent<ColorRequest>) => {
  if ('source' in data) {
    source = readOriginal(data.source).catch(() => undefined);
  } else {
    void edit(data);
  }
};
