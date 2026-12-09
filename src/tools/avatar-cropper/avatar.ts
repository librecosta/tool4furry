import { zipBlob } from '../archive/stream-zip';
import { sourceFilenameStem } from '../file-naming';
import { encodeRenderedImage } from '../image/browser-codec';
import { desktopImageLimits, zipOutputBytes } from '../image/limits';
import { clamp, type PreviewSize, type PreviewView } from '../image/preview-geometry';
import type { ImageResources } from '../image/resources';
import { checkDimensions, extension, ImageFailure, type NativeImageFormat } from '../image/types';

export const shapes = ['square', 'rounded', 'circle'] as const;
export type AvatarShape = typeof shapes[number];
export const quickSizes = [64, 128, 256, 512, 1024] as const;
export const avatarSizes = [32, 48, 64, 96, 128, 184, 256, 320, 400, 500, 512, 800, 1024] as const;
export const previewSizes = [24, 32, 48, 64] as const;
export const packSizes = { standard: quickSizes, small: [32, 48, 64, 96, 128], large: [512, 1024] } as const;
export const platformSizes = { X: 400, Slack: 512, LinkedIn: 400 } as const;
export const avatarLimits = desktopImageLimits;
export const maxAvatarSize = Math.min(avatarLimits.edge, Math.floor(Math.sqrt(avatarLimits.pixels)));
export type Framing = PreviewView & { angle: number; flipX: boolean; flipY: boolean };
export type AvatarStyle = {
  shape: AvatarShape;
  rounding: number;
  border: boolean;
  borderWidth: number;
  borderColor: string;
  solid: boolean;
  background: string;
  format: NativeImageFormat;
  quality: number;
};
export const initialFraming: Framing = { x: 0, y: 0, scale: 1, angle: 0, flipX: false, flipY: false };
export const initialStyle: AvatarStyle = {
  shape: 'square', rounding: 20, border: false, borderWidth: 3, borderColor: '#FFFFFF',
  solid: false, background: '#FFFFFF', format: 'png', quality: 90,
};

export function normalizedAngle(angle: number) {
  return ((angle + 180) % 360 + 360) % 360 - 180;
}

export function fitFraming(angle: number): PreviewView {
  const radians = angle * Math.PI / 180;
  return { x: 0, y: 0, scale: Math.abs(Math.sin(radians)) + Math.abs(Math.cos(radians)) };
}

/** Positions and scale are relative to the fixed square, independent of output size. */
export function avatarImageRect(source: PreviewSize, view: PreviewView) {
  const scale = view.scale / Math.min(source.width, source.height);
  const width = source.width * scale;
  const height = source.height * scale;
  return { x: -width / 2, y: -height / 2, width, height };
}

export function drawAvatar(
  context: CanvasRenderingContext2D,
  source: ImageBitmap,
  view: Framing,
  settings: AvatarStyle,
  size: number,
) {
  context.save();
  context.setTransform(size, 0, 0, size, 0, 0);
  context.clearRect(0, 0, 1, 1);
  // JPEG has no alpha. Fill even the area outside a round or rounded mask.
  if (settings.format === 'jpeg') {
    context.fillStyle = settings.background;
    context.fillRect(0, 0, 1, 1);
  }
  const radius = settings.shape === 'circle' ? .5 :
    settings.shape === 'rounded' ? clamp(settings.rounding / 100, 0, .5) : 0;
  context.beginPath();
  context.roundRect(0, 0, 1, 1, radius);
  context.clip();
  if (settings.solid && settings.format !== 'jpeg') {
    context.fillStyle = settings.background;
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
  if (settings.border) {
    context.strokeStyle = settings.borderColor;
    context.lineWidth = settings.borderWidth / 50;
    context.stroke();
  }
  context.restore();
}

export async function encodeAvatar(source: ImageBitmap, framing: Framing, style: AvatarStyle,
  size: number, resources: ImageResources) {
  checkDimensions(size, size, avatarLimits);
  const canvas = resources.canvas(size, size);
  try {
    const context = canvas.getContext('2d');
    if (!context) throw new ImageFailure('encode');
    drawAvatar(context, source, framing, style, size);
  } catch (error) {
    resources.release(canvas);
    throw error;
  }
  return encodeRenderedImage(canvas, { width: size, height: size, format: style.format, quality: style.quality }, resources, avatarLimits);
}

export function avatarFilename(stem: string, shape: AvatarShape, size: number, format: NativeImageFormat) {
  return `${stem}-${shape}-${size}.${extension[format]}`;
}

export async function exportAvatarPack({ source, sourceName, framing, style, selectedShapes, sizes, resources, signal }: {
  source: ImageBitmap; sourceName: string; framing: Framing; style: AvatarStyle;
  selectedShapes: readonly AvatarShape[]; sizes: readonly number[];
  resources: ImageResources; signal: AbortSignal;
}) {
  const stem = sourceFilenameStem(sourceName, 120);
  const entries = shapes.filter(shape => selectedShapes.includes(shape)).flatMap(shape =>
    [...new Set(sizes)].sort((a, b) => a - b).map(size => ({
      shape,
      name: avatarFilename(stem, shape, size, style.format),
      blob: () => encodeAvatar(source, framing, { ...style, shape }, size, resources),
    })),
  );
  if (entries.length === 1) return { name: entries[0].name, blob: await entries[0].blob() };
  return {
    name: `${stem}-avatars.zip`,
    blob: await zipBlob(entries.map(entry => ({ name: `${entry.shape}/${entry.name}`, blob: entry.blob })),
      { signal, maxBytes: zipOutputBytes, allowDirectories: true }),
  };
}
