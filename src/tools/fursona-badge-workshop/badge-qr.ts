import { ImageResources } from '../image/resources';
import { sampleImageField } from '../qr-code-generator/engines/halftone/image-field';
import { createStyleSample } from '../qr-code-generator/recipe/creative';
import { composeQrDesign, prepareQrDesign, qrMaxPixels, qrMinPixels, serializeArtwork,
  type QrDesign } from '../qr-code-generator/rendering/artwork';
import { readColor } from '../qr-code-generator/rendering/paint';
import { loadSvgImage } from '../qr-code-generator/rendering/svg-image';
import type { BadgeQrField } from './badge-document';
import { defaultBadgeQr, type BadgeQrAppearance } from './badge-qr-styles';

export type BadgeQr = QrDesign & { minimumPixels: number };
export type BadgeQrs = Partial<Record<BadgeQrField, BadgeQr | null>>;

export function encodeBadgeQr(content: string, setting: BadgeQrAppearance = defaultBadgeQr,
  textColor = '#293744', image?: ImageBitmap): BadgeQr | null | undefined {
  const value = content.trim();
  if (!value) return undefined;
  try {
    const preset = createStyleSample(setting.style);
    const { appearance } = preset;
    const paint = appearance.body;
    let colors = appearance;
    if (paint.kind === 'solid') {
      const ink = { kind: 'solid', color: readColor(setting.followText !== false ? textColor : setting.ink ?? paint.color) } as const;
      colors = { ...appearance, body: ink, finder: ink };
    } else {
      colors = { ...appearance, body: { ...paint, from: readColor(setting.from ?? paint.from), to: readColor(setting.to ?? paint.to) } };
    }
    const prepared = prepareQrDesign({ ...preset, content: { kind: 'text', value }, appearance: colors });
    const { body } = prepared.recipe;
    let qr: QrDesign | undefined;
    if (image && body.engine === 'halftone') {
      try {
        const field = sampleImageField(image, prepared.matrix.size, body, new ImageResources());
        qr = composeQrDesign({ ...prepared, recipe: { ...prepared.recipe, body: { ...body, source: { kind: 'local' } } } }, field);
      } catch { /* The preset remains usable if its photo cannot be sampled. */ }
    }
    qr ??= composeQrDesign(prepared);
    const pixelsPerModule = setting.style === 'standard' ? 1 : setting.style === 'c2' ? 3 : 2;
    return { ...qr, minimumPixels: (qr.matrix.size + qr.matrix.quietZone * 2) * pixelsPerModule };
  } catch {
    return null;
  }
}

export function badgeQrImage(qr: BadgeQr, tileSize: number, signal: AbortSignal) {
  const size = Math.min(qrMaxPixels, Math.max(qrMinPixels, tileSize));
  const svg = serializeArtwork(qr.artwork, size, { onlyQr: true, fitSymbol: true });
  return loadSvgImage(new Blob([svg], { type: 'image/svg+xml' }), size, signal);
}
