import { batchTime } from '../../file-naming';
import { qrMaxPixels, qrMinPixels, QrOutputError, type Artwork } from '../rendering/artwork';
import { readColor, type HexColor } from '../rendering/paint';

export const qrFormats = ['png', 'svg', 'jpeg'] as const;
export const defaultJpegMatte = '#FFFFFF';
export type QrFormat = typeof qrFormats[number];
export type ExportSpec = Readonly<{ size: number; onlyQr?: boolean }> & (
  | Readonly<{ format: 'svg' | 'png' }>
  | Readonly<{ format: 'jpeg'; quality: number; matte?: HexColor }>
);

export type FileKey = Readonly<{ artwork: Artwork; spec: ExportSpec }>;

export function validateExportSpec(spec: ExportSpec) {
  if (!Number.isInteger(spec.size) || spec.size < qrMinPixels || spec.size > qrMaxPixels) throw new QrOutputError('size');
  if ((spec.onlyQr !== undefined && typeof spec.onlyQr !== 'boolean') || !qrFormats.includes(spec.format) ||
      (spec.format === 'jpeg' && (!Number.isFinite(spec.quality) || spec.quality < 0 || spec.quality > 1))) {
    throw new QrOutputError('deliveryFailed');
  }
  if (spec.format === 'jpeg' && spec.matte !== undefined) {
    try {
      readColor(spec.matte);
    } catch {
      throw new QrOutputError('deliveryFailed');
    }
  }
  return spec;
}

export function matchesFileKey(a: FileKey, b: FileKey) {
  return a.artwork === b.artwork && a.spec.size === b.spec.size && a.spec.format === b.spec.format &&
    (a.spec.onlyQr ?? false) === (b.spec.onlyQr ?? false) &&
    (a.spec.format !== 'jpeg' || (b.spec.format === 'jpeg' && a.spec.quality === b.spec.quality &&
      (a.spec.matte ?? defaultJpegMatte).toUpperCase() === (b.spec.matte ?? defaultJpegMatte).toUpperCase()));
}

export function createQrNamer() {
  let previous = -1;
  let sequence = 0;
  return (format: QrFormat, now = new Date()) => {
    // A backward clock change also stays unique within this workspace.
    const timestamp = Math.max(previous, now.getTime());
    sequence = timestamp === previous ? sequence + 1 : 1;
    previous = timestamp;
    const stamp = batchTime(new Date(timestamp)).replace(/(\d{6})(\d{3})$/, '$1-$2');
    return `qr-${stamp}${sequence > 1 ? '-' + sequence : ''}.${format === 'jpeg' ? 'jpg' : format}`;
  };
}
