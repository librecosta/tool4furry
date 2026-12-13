import type { CropRect, Size } from '../image-resize-crop/geometry';
import type { Backend } from '../background-remover/protocol';

export const stickerTargets = {
  sticker: { edge: 512, bytes: 512_000 },
  emoji: { edge: 100, bytes: 128_000 },
  icon: { edge: 100, bytes: 128_000 },
} as const;

export type StickerTarget = keyof typeof stickerTargets;
export type StickerWorkflow = 'photo' | 'artwork' | 'animation';
export type StickerFormat = 'png' | 'webp';
export type StickerEncoding =
  | { format: 'auto' | 'png' }
  | { format: 'webp'; quality?: number };
export type StickerRemoval = {
  model: 'original' | 'u2netp' | 'birefnet';
  backend?: Backend;
  force?: boolean;
};
export type StickerComposition = {
  square: boolean;
  autoTrim: boolean;
  crop?: CropRect;
  turns: 0 | 1 | 2 | 3;
  flipX: boolean;
  flipY: boolean;
  // Per-side padding as a fraction of the target edge.
  padding: number;
  // Width is measured at a 512 px reference edge.
  outline: { enabled: boolean; width: number; color: string };
  shadow: { enabled: boolean; opacity: number };
};
export type StickerSettings = {
  target: StickerTarget;
  removal: StickerRemoval;
  composition: StickerComposition;
  encoding: StickerEncoding;
};

export const defaultStickerWorkflow: StickerWorkflow = 'photo';
export const defaultStickerTarget: StickerTarget = 'sticker';
export const defaultWebpQuality = 0.95;

export function stickerDefaults(
  workflow: StickerWorkflow = defaultStickerWorkflow,
  target: StickerTarget = defaultStickerTarget,
): StickerSettings {
  const photo = workflow === 'photo';
  return {
    target,
    removal: { model: photo ? 'u2netp' : 'original' },
    composition: {
      square: false, autoTrim: true, turns: 0, flipX: false, flipY: false,
      padding: photo ? 0.05 : 0.02,
      outline: { enabled: photo, width: 6, color: '#ffffff' },
      shadow: { enabled: photo, opacity: 0.35 },
    },
    encoding: { format: 'auto' },
  };
}

export function fitsStickerDimensions(target: StickerTarget, { width, height }: Size) {
  const { edge } = stickerTargets[target];
  return Number.isInteger(width) && Number.isInteger(height) && Math.min(width, height) >= 1 &&
    (target === 'sticker' ? Math.max(width, height) === edge : width === edge && height === edge);
}

export class StickerFailure extends Error {
  constructor(readonly code: 'empty-foreground' | 'composition' | 'inference', message: string, options?: ErrorOptions) {
    super(message, options);
  }
}
