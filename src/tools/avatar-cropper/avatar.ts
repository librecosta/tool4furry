import { zipBlob } from '../archive/stream-zip';
import { sourceFilenameStem } from '../file-naming';
import { encodeRenderedImage } from '../image/browser-codec';
import { AvifEncoder } from '../image/avif-encoder';
import { avifFits, deviceImageLimits, desktopImageLimits, zipOutputBytes } from '../image/limits';
import { rotatedSize } from '../image/placement';
import { clamp, fitScale, type PreviewSize, type PreviewView } from '../image/preview-geometry';
import type { ImageResources } from '../image/resources';
import { checkDimensions, extension, ImageFailure, type ImageFormat } from '../image/types';

export const shapes = ['square', 'rounded', 'circle'] as const;
export type AvatarShape = typeof shapes[number];
export const quickSizes = [64, 128, 256, 512, 1024] as const;
export const avatarSizes = [32, 48, 64, 96, 128, 184, 256, 320, 400, 500, 512, 800, 1024] as const;
export const previewSizes = [24, 32, 48, 64, 96, 128, 184] as const;
export const packSizes = { standard: quickSizes, small: [32, 48, 64, 96, 128], large: [512, 1024] } as const;
export const avatarLimits = desktopImageLimits;
export const maxAvatarSize = Math.min(avatarLimits.edge, Math.floor(Math.sqrt(avatarLimits.pixels)));
export type AvatarTransform = PreviewView & { composition: 'cover' | 'padding'; angle: number; flipX: boolean; flipY: boolean };
export type Framing = AvatarTransform;
export type AvatarStyle = {
  shape: AvatarShape;
  rounding: number;
  border: boolean;
  borderWidth: number;
  borderColor: string;
  solid: boolean;
  background: string;
  format: ImageFormat;
  quality: number;
};
export const initialFraming: Framing = { composition: 'cover', x: 0, y: 0, scale: 1, angle: 0, flipX: false, flipY: false };
export const initialStyle: AvatarStyle = {
  shape: 'square', rounding: 20, border: false, borderWidth: 3, borderColor: '#FFFFFF',
  solid: false, background: '#FFFFFF', format: 'png', quality: 90,
};

export function normalizedAngle(angle: number) {
  return ((angle + 180) % 360 + 360) % 360 - 180;
}

export function coverScale(angle: number) {
  const radians = angle * Math.PI / 180;
  return Math.abs(Math.sin(radians)) + Math.abs(Math.cos(radians));
}

export function avatarZoomRange({ composition }: Framing) {
  return composition === 'cover' ? { min: 1, max: 1024 } : { min: .01, max: 1 };
}

export function avatarBase(source: PreviewSize, view: Framing) {
  return view.composition === 'padding'
    ? fitScale(rotatedSize(source, view.angle), {width: 1, height: 1})
    : coverScale(view.angle) / Math.min(source.width, source.height);
}

// Keep the same point of the source under the center when the image turns or flips.
export function orientFraming(previous: Framing, next: Framing): Framing {
  if (previous.angle === next.angle && previous.flipX === next.flipX && previous.flipY === next.flipY) return next;
  const before = previous.angle * Math.PI / 180, after = next.angle * Math.PI / 180;
  const u = (previous.x * Math.cos(before) + previous.y * Math.sin(before)) * (previous.flipX === next.flipX ? 1 : -1);
  const v = (previous.y * Math.cos(before) - previous.x * Math.sin(before)) * (previous.flipY === next.flipY ? 1 : -1);
  return { ...next, x: u * Math.cos(after) - v * Math.sin(after), y: u * Math.sin(after) + v * Math.cos(after) };
}

export function constrainFraming(source: PreviewSize, framing: Framing): Framing {
  const { min, max } = avatarZoomRange(framing);
  const scale = clamp(framing.scale, min, max);
  const { width, height } = avatarImageRect(source, { ...framing, scale });
  if (framing.composition === 'padding') {
    const bounds = rotatedSize({ width, height }, framing.angle);
    const dx = Math.max(0, 1 - bounds.width) / 2, dy = Math.max(0, 1 - bounds.height) / 2;
    return { ...framing, scale, x: clamp(framing.x, -dx, dx), y: clamp(framing.y, -dy, dy) };
  }

  const radians = framing.angle * Math.PI / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  const projected = coverScale(framing.angle);
  // Project the square onto the image's local axes. Clamping the image center
  // in this rotated rectangle gives the closest center that still covers it.
  const maxU = Math.max(0, width - projected) / 2;
  const maxV = Math.max(0, height - projected) / 2;
  const u = clamp(framing.x * cos + framing.y * sin, -maxU, maxU);
  const v = clamp(-framing.x * sin + framing.y * cos, -maxV, maxV);
  return { ...framing, scale, x: u * cos - v * sin, y: u * sin + v * cos };
}

/** Positions and scale are relative to the fixed square, independent of output size. */
export function avatarImageRect(source: PreviewSize, view: Framing) {
  const factor = view.scale * avatarBase(source, view);
  const width = source.width * factor;
  const height = source.height * factor;
  return { x: -width / 2, y: -height / 2, width, height };
}

export function avatarAppearance(style: AvatarStyle) {
  const radius = style.shape === 'circle' ? .5 : style.shape === 'rounded' ? clamp(style.rounding / 100, 0, .5) : 0;
  return {
    radius,
    borderWidth: style.border ? style.borderWidth : 0,
    borderColor: style.border ? style.borderColor : undefined,
    background: style.solid ? style.background : undefined,
    matte: style.format === 'jpeg' ? style.background : undefined,
  };
}

export type AvatarAppearance = ReturnType<typeof avatarAppearance>;

export function drawAvatar(
  context: CanvasRenderingContext2D,
  source: ImageBitmap,
  view: AvatarTransform,
  appearance: AvatarAppearance,
  size: number,
) {
  context.save();
  context.setTransform(size, 0, 0, size, 0, 0);
  context.clearRect(0, 0, 1, 1);
  if (appearance.background) {
    context.fillStyle = appearance.background;
    context.fillRect(0, 0, 1, 1);
  }
  context.save();
  context.translate(.5 + view.x, .5 + view.y);
  context.rotate(view.angle * Math.PI / 180);
  context.scale(view.flipX ? -1 : 1, view.flipY ? -1 : 1);
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  const rect = avatarImageRect(source, view);
  context.drawImage(source, rect.x, rect.y, rect.width, rect.height);
  context.restore();
  context.beginPath();
  context.roundRect(0, 0, 1, 1, appearance.radius);
  if (appearance.borderColor) {
    context.strokeStyle = appearance.borderColor;
    context.lineWidth = appearance.borderWidth / 50;
    context.stroke();
  }
  // Apply the shape to the merged layers once, including the inner half of the stroke.
  context.globalCompositeOperation = 'destination-in';
  context.fillStyle = '#fff';
  context.fill();
  if (appearance.matte) {
    context.globalCompositeOperation = 'destination-over';
    context.fillStyle = appearance.matte;
    context.fillRect(0, 0, 1, 1);
  }
  context.restore();
}

export async function encodeAvatar(source: ImageBitmap, framing: Framing, style: AvatarStyle,
  size: number, resources: ImageResources, signal?: AbortSignal, avif?: AvifEncoder) {
  checkDimensions(size, size, avatarLimits);
  const limits = style.format === 'avif' ? deviceImageLimits() : avatarLimits;
  if (style.format === 'avif' && !avifFits(size, size, limits)) throw new ImageFailure('avifBudget');
  const canvas = resources.canvas(size, size);
  try {
    const context = canvas.getContext('2d');
    if (!context) throw new ImageFailure('encode');
    drawAvatar(context, source, framing, avatarAppearance(style), size);
  } catch (error) {
    resources.release(canvas);
    throw error;
  }
  return encodeRenderedImage(canvas, { width: size, height: size, format: style.format, quality: style.quality }, resources, limits, { avif, signal });
}

export function avatarFilename(stem: string, shape: AvatarShape, size: number, format: ImageFormat) {
  return `${stem}-${shape}-${size}.${extension[format]}`;
}

export async function exportAvatarPack({ source, sourceName, framing, style, selectedShapes, sizes, resources, signal }: {
  source: ImageBitmap; sourceName: string; framing: Framing; style: AvatarStyle;
  selectedShapes: readonly AvatarShape[]; sizes: readonly number[];
  resources: ImageResources; signal: AbortSignal;
}) {
  const stem = sourceFilenameStem(sourceName, 120);
  const avif = style.format === 'avif' ? new AvifEncoder() : undefined;
  try {
    const entries = shapes.filter(shape => selectedShapes.includes(shape)).flatMap(shape =>
      [...new Set(sizes)].sort((a, b) => a - b).map(size => ({
        shape,
        name: avatarFilename(stem, shape, size, style.format),
        blob: () => encodeAvatar(source, framing, { ...style, shape }, size, resources, signal, avif),
      })),
    );
    if (entries.length === 1) return { name: entries[0].name, blob: await entries[0].blob() };
    return {
      name: `${stem}-avatars.zip`,
      blob: await zipBlob(entries.map(entry => ({ name: `${entry.shape}/${entry.name}`, blob: entry.blob })),
        { signal, maxBytes: zipOutputBytes, allowDirectories: true }),
    };
  } finally { avif?.dispose(); }
}
