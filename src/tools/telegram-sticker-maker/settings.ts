import {
  defaultStickerTarget, stickerDefaults, stickerTargets,
  type StickerComposition, type StickerEncoding, type StickerRemoval, type StickerSettings, type StickerTarget, type StickerWorkflow,
} from './spec';
import type { TimeRange, VideoRate } from './animation-spec';

export type StickerFields = {
  model: StickerRemoval['model'];
  autoTrim: boolean;
  alphaThreshold: number;
  square: boolean;
  padding: number;
  outlineEnabled: boolean;
  outlineWidth: number;
  outlineColor: string;
  shadowEnabled: boolean;
  shadowColor: string;
  shadowOpacity: number;
  shadowX: number;
  shadowY: number;
  shadowBlur: number;
  format: StickerEncoding['format'];
  quality: number | null;
  fps: VideoRate;
  speed: number;
  bitrate: number | null;
};
export type StickerField = keyof StickerFields;
export type StickerGeometry = Pick<StickerComposition, 'crop' | 'turns' | 'flipX' | 'flipY' | 'position'> & { range?: TimeRange };
export type StickerScope = 'global' | 'current';

export const initialGeometry: StickerGeometry = { turns: 0, flipX: false, flipY: false, position: { x: 0.5, y: 0.5 } };

export function stickerFields(workflow: StickerWorkflow): StickerFields {
  const { removal, composition, encoding } = stickerDefaults(workflow);
  const { outline, shadow, square, autoTrim, alphaThreshold, padding } = composition;
  return {
    model: removal.model, autoTrim, alphaThreshold, square, padding,
    outlineEnabled: outline.enabled, outlineWidth: outline.width, outlineColor: outline.color,
    shadowEnabled: shadow.enabled, shadowColor: shadow.color, shadowOpacity: shadow.opacity,
    shadowX: shadow.x, shadowY: shadow.y, shadowBlur: shadow.blur,
    format: encoding.format, quality: encoding.format === 'webp' ? encoding.quality ?? null : null,
    fps: 30, speed: 1, bitrate: null,
  };
}

export function stickerSettings(fields: StickerFields, geometry: StickerGeometry, target: StickerTarget): StickerSettings {
  const { crop, turns, flipX, flipY, position } = geometry;
  return {
    target,
    removal: { model: fields.model },
    composition: {
      crop, turns, flipX, flipY, position,
      autoTrim: fields.autoTrim, alphaThreshold: fields.alphaThreshold, square: fields.square, padding: fields.padding,
      outline: { enabled: fields.outlineEnabled, width: fields.outlineWidth, color: fields.outlineColor },
      shadow: { enabled: fields.shadowEnabled, color: fields.shadowColor, opacity: fields.shadowOpacity,
        x: fields.shadowX, y: fields.shadowY, blur: fields.shadowBlur },
    },
    encoding: fields.format === 'webp' ? { format: 'webp', quality: fields.quality ?? undefined } : { format: fields.format },
  };
}

/** Ignore inactive controls so edits only invalidate the stages that actually use them. */
export function compositionKey({ target, removal, composition }: StickerSettings) {
  const { crop, turns, flipX, flipY, autoTrim, alphaThreshold, square, padding, position, outline, shadow } = composition;
  return JSON.stringify([target, removal.model, crop?.x, crop?.y, crop?.width, crop?.height, turns, flipX, flipY,
    target === 'sticker' && square, padding, position.x, position.y, autoTrim && alphaThreshold,
    outline.enabled && [outline.width, outline.color],
    shadow.enabled && shadow.opacity > 0 && [shadow.color, shadow.opacity, shadow.x, shadow.y, shadow.blur]]);
}

export function encodingKey(encoding: StickerEncoding) {
  return encoding.format === 'webp' ? `webp:${encoding.quality ?? 'auto'}` : encoding.format;
}

export function targetEffects(composition: StickerComposition, target: StickerTarget): StickerComposition {
  const factor = stickerTargets[target].edge / stickerTargets[defaultStickerTarget].edge;
  return {
    ...composition,
    outline: { ...composition.outline, width: composition.outline.width * factor },
    shadow: { ...composition.shadow, x: composition.shadow.x * factor, y: composition.shadow.y * factor,
      blur: composition.shadow.blur * factor },
  };
}
