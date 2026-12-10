import { createStyleSample } from '../qr-code-generator/recipe/creative';
import { buildQrDesign, qrMaxPixels, qrMinPixels, serializeArtwork, type QrDesign } from '../qr-code-generator/rendering/artwork';
import { readColor } from '../qr-code-generator/rendering/paint';
import { loadSvgImage } from '../qr-code-generator/rendering/svg-image';
import { verifyPixels } from '../qr-code-generator/verification/scan';
import type { BadgeQrField } from './badge-document';
import { defaultBadgeQr, type BadgeQrAppearance } from './badge-qr-styles';

export type BadgeQr = QrDesign & { minimumPixels: number };
export type BadgeQrs = Partial<Record<BadgeQrField, BadgeQr | null>>;
export type BadgeQrTile = Readonly<{ field: BadgeQrField; qr: BadgeQr; x: number; y: number; size: number }>;

export function encodeBadgeQr(content: string, setting: BadgeQrAppearance = defaultBadgeQr, textColor = '#293744'): BadgeQr | null | undefined {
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
    const qr = buildQrDesign({ ...preset, content: { kind: 'text', value }, appearance: colors });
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

export async function scanBadgeQrs(canvas: HTMLCanvasElement, tiles: readonly BadgeQrTile[], signal: AbortSignal) {
  const context = canvas.getContext('2d')!;
  const results = await Promise.all(tiles.map(async ({ field, x, y, size, qr }) => {
    try {
      await verifyPixels(context.getImageData(x, y, size, size), qr.payload, signal);
    } catch {
      return field;
    }
  }));
  signal.throwIfAborted();
  return results.filter(field => field !== undefined);
}
