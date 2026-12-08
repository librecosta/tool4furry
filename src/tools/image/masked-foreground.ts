import type { CropRect } from '../image-resize-crop/geometry';
import type { Mask } from './mask-edits';

const stripeHeight = 128;

export function paintMaskedForeground(ctx: CanvasRenderingContext2D, source: CanvasImageSource,
  mask: Mask, width: number, rect: CropRect) {
  const stripe = document.createElement('canvas');
  stripe.width = rect.width;
  stripe.height = Math.min(stripeHeight, rect.height);
  const alphaCtx = stripe.getContext('2d')!;
  try {
    // Cache the source-alpha product at original resolution before scaling for preview.
    const pixels = alphaCtx.createImageData(stripe.width, stripe.height);
    ctx.save();
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.width, rect.height);
    ctx.clip();
    ctx.clearRect(rect.x, rect.y, rect.width, rect.height);
    ctx.drawImage(source, rect.x, rect.y, rect.width, rect.height, rect.x, rect.y, rect.width, rect.height);
    ctx.globalCompositeOperation = 'destination-in';
    for (let y = rect.y; y < rect.y + rect.height; y += stripeHeight) {
      const rows = Math.min(stripeHeight, rect.y + rect.height - y);
      for (let row = 0; row < rows; row++) {
        const base = (y + row) * width + rect.x;
        for (let x = 0; x < rect.width; x++) pixels.data[(row * rect.width + x) * 4 + 3] = mask[base + x];
      }
      alphaCtx.putImageData(pixels, 0, 0);
      ctx.save();
      // destination-in clears outside the incoming stripe unless the stripe is clipped.
      ctx.beginPath();
      ctx.rect(rect.x, y, rect.width, rows);
      ctx.clip();
      ctx.drawImage(stripe, rect.x, y);
      ctx.restore();
    }
  } finally {
    ctx.restore();
    stripe.width = stripe.height = 0;
  }
}
