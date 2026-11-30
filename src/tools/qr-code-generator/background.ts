import { imagePlacement } from './engines/halftone/image-field';
import { QrRecipeError, readFields, readNumber, readTag } from './recipe/fields';

export type QrPhotoSource = Readonly<{ kind: 'asset'; id: string; revision: number } | { kind: 'local' }>;

export type QrBackgroundPhoto = Readonly<{
  source: QrPhotoSource;
  fit: 'cover' | 'contain';
  zoom: number;
  x: number;
  y: number;
  opacity: number;
}>;

export type QrBackground = Readonly<{ base: 'solid' | 'transparent'; photo: QrBackgroundPhoto | null }>;

export type QrPhotoResource = Readonly<{
  href: `${typeof qrPhotoHrefPrefix}${string}`;
  width: number;
  height: number;
}>;

export const defaultQrBackgroundColor = '#F2E6D6';
export const defaultQrPhotoPlacement = { fit: 'cover', zoom: 1, x: 0, y: 0, opacity: 0.35 } as const;
export const defaultQrBackground = {
  base: 'solid',
  photo: {
    ...defaultQrPhotoPlacement,
    source: { kind: 'asset', id: 'twilight-bokeh', revision: 1 },
    opacity: 0.5,
  },
} as const satisfies QrBackground;
export const qrPhotoMaxZoom = 4;
export const qrPhotoMaxEdge = 1280;
export const qrPhotoMaxBytes = 7 * 1024 * 1024;
export const qrPhotoHrefPrefix = 'data:image/png;base64,';
export const qrPhotoMaxHrefLength = qrPhotoHrefPrefix.length + 4 * Math.ceil(qrPhotoMaxBytes / 3);

function readPhotoSource(input: unknown): QrPhotoSource {
  if (readTag(input, 'kind') === 'local') {
    readFields(input, ['kind']);
    return { kind: 'local' };
  }
  const { kind, id, revision } = readFields(input, ['kind', 'id', 'revision']);
  if (kind !== 'asset' || typeof id !== 'string' || id.length > 80 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) ||
    typeof revision !== 'number' || !Number.isSafeInteger(revision) || revision < 1) throw new QrRecipeError('parameters');
  return { kind, id, revision };
}

export function readQrBackground(input: unknown): QrBackground {
  const { base, photo } = readFields(input, ['base', 'photo']);
  if (base !== 'solid' && base !== 'transparent') throw new QrRecipeError('parameters');
  if (photo === null) return { base, photo };
  const fields = readFields(photo, ['source', 'fit', 'zoom', 'x', 'y', 'opacity']);
  if (fields.fit !== 'cover' && fields.fit !== 'contain') throw new QrRecipeError('parameters');
  return {
    base,
    photo: {
      source: readPhotoSource(fields.source),
      fit: fields.fit,
      zoom: readNumber(fields.zoom, 1, qrPhotoMaxZoom),
      x: readNumber(fields.x, -1, 1),
      y: readNumber(fields.y, -1, 1),
      opacity: readNumber(fields.opacity, 0, 1),
    },
  };
}

export function layoutQrPhoto(photo: Pick<QrPhotoResource, 'width' | 'height'>, placement: QrBackgroundPhoto, size: number) {
  const { x, y, width, height } = imagePlacement(photo.width, photo.height, size, placement);
  const round = (value: number) => Math.round(value * 1000) / 1000;
  return { x: round(x), y: round(y), width: round(width), height: round(height) };
}
