import {
  defaultWebpQuality, stickerDefaults,
  type StickerComposition, type StickerEncoding, type StickerRemoval, type StickerSettings, type StickerTarget, type StickerWorkflow,
} from './spec';
import type { TimeRange, VideoRate } from './animation-spec';

export type StickerFields = {
  model: StickerRemoval['model'];
  autoTrim: boolean;
  square: boolean;
  padding: number;
  outlineEnabled: boolean;
  outlineWidth: number;
  outlineColor: string;
  shadowEnabled: boolean;
  shadowOpacity: number;
  format: StickerEncoding['format'];
  quality: number;
  fps: VideoRate;
  speed: number;
  bitrate: number | null;
};
export type StickerField = keyof StickerFields;
export type StickerGeometry = Pick<StickerComposition, 'crop' | 'turns' | 'flipX' | 'flipY'> & { range?: TimeRange };
export type StickerScope = 'global' | 'current';

export const initialGeometry: StickerGeometry = { turns: 0, flipX: false, flipY: false };

export function stickerFields(workflow: StickerWorkflow): StickerFields {
  const { removal, composition, encoding } = stickerDefaults(workflow);
  const { outline, shadow, square, autoTrim, padding } = composition;
  return {
    model: removal.model, autoTrim, square, padding,
    outlineEnabled: outline.enabled, outlineWidth: outline.width, outlineColor: outline.color,
    shadowEnabled: shadow.enabled, shadowOpacity: shadow.opacity,
    format: encoding.format, quality: encoding.format === 'webp' ? encoding.quality ?? defaultWebpQuality : defaultWebpQuality,
    fps: 30, speed: 1, bitrate: null,
  };
}

export function stickerSettings(fields: StickerFields, geometry: StickerGeometry, target: StickerTarget): StickerSettings {
  const { crop, turns, flipX, flipY } = geometry;
  return {
    target,
    removal: { model: fields.model },
    composition: {
      crop, turns, flipX, flipY,
      autoTrim: fields.autoTrim, square: fields.square, padding: fields.padding,
      outline: { enabled: fields.outlineEnabled, width: fields.outlineWidth, color: fields.outlineColor },
      shadow: { enabled: fields.shadowEnabled, opacity: fields.shadowOpacity },
    },
    encoding: fields.format === 'webp' ? { format: 'webp', quality: fields.quality } : { format: fields.format },
  };
}

/** Ignore inactive controls so edits only invalidate the stages that actually use them. */
export function compositionKey({ target, removal, composition }: StickerSettings) {
  const { crop, turns, flipX, flipY, autoTrim, square, padding, outline, shadow } = composition;
  return JSON.stringify([target, removal.model, crop?.x, crop?.y, crop?.width, crop?.height, turns, flipX, flipY,
    target === 'sticker' && square, padding, autoTrim,
    outline.enabled && [outline.width, outline.color],
    shadow.enabled && shadow.opacity > 0 && shadow.opacity]);
}

export function encodingKey(encoding: StickerEncoding) {
  return encoding.format === 'webp' ? `webp:${encoding.quality ?? 'auto'}` : encoding.format;
}
