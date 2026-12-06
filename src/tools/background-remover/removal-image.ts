import { toBlob } from '../image/browser-codec';
import { mime, type NativeImageFormat } from '../image/types';
import { fullCrop, type CropRect, type Size } from '../image-resize-crop/geometry';
import { backgroundRect, frameFor, mapRect, type Composition } from './composition';
import { RemovalEditor } from './editor';
import { alphaBounds, type Mask } from './mask-edits';

export type ImagePreview = 'original' | 'result' | 'mask';
export type PreviewMode = ImagePreview | 'compare';
export type ExportSettings = { format: NativeImageFormat; quality: number; scale: number; trim: boolean };

export function canTrimExport(composition: Composition, format: NativeImageFormat) {
  return composition.background.kind === 'transparent' && format !== 'jpeg';
}

export function scaledExportSize({ width, height }: Size, percent: number): Size {
  return { width: Math.max(1, Math.round(width * percent / 100)), height: Math.max(1, Math.round(height * percent / 100)) };
}

const stripeHeight = 128;

function context(canvas: HTMLCanvasElement, read = false) {
  const ctx = canvas.getContext('2d', { willReadFrequently: read });
  if (!ctx) throw new Error('The browser could not allocate an image canvas.');
  return ctx;
}

function surface(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function allOpaque(ctx: CanvasRenderingContext2D, width: number, height: number) {
  for (let y = 0; y < height; y += stripeHeight) {
    const data = ctx.getImageData(0, y, width, Math.min(stripeHeight, height - y)).data;
    for (let i = 3; i < data.length; i += 4) if (data[i] !== 255) return false;
  }
  return true;
}

export class RemovalImage {
  readonly editor: RemovalEditor;
  private foreground?: HTMLCanvasElement;
  private renderedMask?: Mask;
  private sourceAlpha?: Mask;
  private measuredAlpha = false;

  constructor(readonly file: File, readonly bitmap: ImageBitmap) {
    this.editor = new RemovalEditor({ width: bitmap.width, height: bitmap.height });
  }

  get size() { return this.editor.size; }

  dispose() {
    this.bitmap.close();
    if (this.foreground) this.foreground.width = this.foreground.height = 0;
    this.renderedMask = undefined;
    this.sourceAlpha = undefined;
  }

  private foregroundBounds(crop: CropRect) {
    if (!this.measuredAlpha) {
      const { width, height } = this.size;
      const canvas = surface(width, Math.min(stripeHeight, height));
      try {
        const ctx = context(canvas, true);
        let alpha: Mask | undefined;
        for (let y = 0; y < height; y += stripeHeight) {
          const rows = Math.min(stripeHeight, height - y);
          ctx.clearRect(0, 0, width, rows);
          ctx.drawImage(this.bitmap, 0, y, width, rows, 0, 0, width, rows);
          const data = ctx.getImageData(0, 0, width, rows).data;
          for (let i = 3; i < data.length; i += 4) {
            if (!alpha && data[i] !== 255) alpha = new Uint8ClampedArray(width * height).fill(255);
            if (alpha) alpha[y * width + (i - 3) / 4] = data[i];
          }
        }
        this.sourceAlpha = alpha;
        this.measuredAlpha = true;
      } finally {
        canvas.width = canvas.height = 0;
      }
    }
    return alphaBounds(this.editor.mask, this.sourceAlpha, this.size.width, crop);
  }

  private updateForeground(mask: Mask) {
    const { width, height } = this.size;
    const canvas = this.foreground ??= surface(width, height);
    const damage = this.editor.takeDamage();
    const rect = this.renderedMask === mask ? damage : fullCrop(this.size);
    if (!rect) return canvas;

    const ctx = context(canvas);
    const stripe = surface(rect.width, Math.min(stripeHeight, rect.height));
    const alphaCtx = context(stripe);
    try {
      // Cache the source-alpha product at original resolution before scaling for preview.
      const pixels = alphaCtx.createImageData(stripe.width, stripe.height);
      ctx.save();
      ctx.beginPath();
      ctx.rect(rect.x, rect.y, rect.width, rect.height);
      ctx.clip();
      ctx.clearRect(rect.x, rect.y, rect.width, rect.height);
      ctx.drawImage(this.bitmap, rect.x, rect.y, rect.width, rect.height, rect.x, rect.y, rect.width, rect.height);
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
      this.renderedMask = mask;
    } finally {
      ctx.restore();
      stripe.width = stripe.height = 0;
    }
    return canvas;
  }

  paint(ctx: CanvasRenderingContext2D, mode: ImagePreview, composition: Composition,
    backgroundImage: ImageBitmap | undefined, mask: Mask, target: { x: number; y: number; scale: number }) {
    const frame = frameFor(composition);
    const { width, height } = frame;
    const { crop, background } = composition;
    const media = mode === 'original' ? this.bitmap : this.updateForeground(mask);
    ctx.save();
    try {
      ctx.translate(target.x, target.y);
      ctx.scale(target.scale, target.scale);
      ctx.beginPath();
      ctx.rect(0, 0, width, height);
      ctx.clip();

      ctx.save();
      ctx.transform(...frame.matrix);
      ctx.drawImage(media, crop.x, crop.y, crop.width, crop.height, crop.x, crop.y, crop.width, crop.height);
      ctx.restore();

      if (mode === 'mask') {
        ctx.globalCompositeOperation = 'source-in';
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, width, height);
      } else if (mode === 'result') {
        ctx.globalCompositeOperation = 'destination-over';
        if (background.kind === 'solid') {
          ctx.fillStyle = background.color;
          ctx.fillRect(0, 0, width, height);
        } else if (background.kind === 'image' && backgroundImage) {
          const box = backgroundRect(backgroundImage, frame, background.fit);
          ctx.drawImage(backgroundImage, box.x, box.y, box.width, box.height);
        } else if (background.kind === 'blur') {
          ctx.filter = `blur(${background.radius * target.scale}px)`;
          ctx.transform(...frame.matrix);
          ctx.drawImage(this.bitmap, 0, 0);
        }
      }
    } finally {
      ctx.restore();
    }
  }

  outputRect(composition: Composition, { format, trim }: Pick<ExportSettings, 'format' | 'trim'>) {
    const frame = frameFor(composition);
    const bounds = trim && canTrimExport(composition, format) && this.foregroundBounds(composition.crop);
    return bounds ? mapRect(bounds, frame.outputPoint) : fullCrop(frame);
  }

  async export(composition: Composition, background: ImageBitmap | undefined, options: ExportSettings) {
    const frame = this.outputRect(composition, options);
    const size = scaledExportSize(frame, options.scale);
    const composite = surface(frame.width, frame.height);
    let output = composite;
    try {
      const ctx = context(composite, options.format === 'jpeg');
      this.paint(ctx, 'result', composition, background, this.editor.mask,
        { x: -frame.x, y: -frame.y, scale: 1 });
      if (options.format === 'jpeg' && !allOpaque(ctx, frame.width, frame.height)) {
        throw new TransparentJpegError();
      }
      if (size.width !== frame.width || size.height !== frame.height) {
        output = surface(size.width, size.height);
        const scaled = context(output);
        scaled.imageSmoothingQuality = 'high';
        scaled.drawImage(composite, 0, 0, size.width, size.height);
        composite.width = composite.height = 0;
      }
      const blob = await toBlob(output, mime[options.format], options.format === 'png' ? undefined : options.quality / 100);
      if (blob.type !== mime[options.format]) throw new Error('The requested image encoding is unavailable.');
      return blob;
    } finally {
      output.width = output.height = 0;
      if (output !== composite && composite.width) composite.width = composite.height = 0;
    }
  }
}

export class TransparentJpegError extends Error {}
