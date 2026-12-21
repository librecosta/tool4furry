import type { Preset } from '../processing-state';
import { outputs, type ConversionFormat } from '../image/output';
import { icoSizes, type IconSize } from '../image/ico';
import { metadataPolicy, authorshipPolicy } from '../image/metadata';
export type EncodeSettings = Readonly<{
  format: ConversionFormat;
  quality: number | null;
  jpegBackground: string;
  avif444?: boolean;
  preserveAuthorship?: boolean;
  transparent?: boolean;
  sizes?: readonly IconSize[];
  cover?: boolean;
}>;
export const recommendations: Record<ConversionFormat, Preset<EncodeSettings>> = {
  bmp: {
    id: 'bmp', version: 1,
    settings: { format: 'bmp', quality: null, jpegBackground: '#FFFFFF', transparent: false },
  },
  ico: {
    id: 'ico', version: 1,
    settings: { format: 'ico', quality: null, jpegBackground: '#FFFFFF', transparent: true, sizes: icoSizes, cover: false },
  },
  avif: {
    // v1 also binds the fixed ST encoder's S6 and Alpha100 semantics.
    id: 'avif', version: 1,
    settings: { format: 'avif', quality: 55, jpegBackground: '#FFFFFF', avif444: false },
  },
  webp: {
    id: 'webp',
    version: 1,
    settings: { format: 'webp', quality: 85, jpegBackground: '#FFFFFF' },
  },
  jpeg: {
    id: 'jpeg',
    version: 1,
    settings: { format: 'jpeg', quality: 88, jpegBackground: '#FFFFFF' },
  },
  png: {
    id: 'png',
    version: 1,
    settings: { format: 'png', quality: null, jpegBackground: '#FFFFFF' },
  },
};
export function needsBackground({ format, transparent }: EncodeSettings) {
  const alpha = outputs[format].alpha;
  return alpha === 'none' || (alpha !== 'preserve' && !transparent);
}

export function sameSettings(
  a: Readonly<EncodeSettings>,
  b: Readonly<EncodeSettings>,
) {
  return (
    a.format === b.format &&
    !!a.preserveAuthorship === !!b.preserveAuthorship &&
    (a.format !== 'avif' || !!a.avif444 === !!b.avif444) &&
    (!outputs[a.format].quality || Object.is(a.quality, b.quality)) &&
    (a.format !== 'ico' || (a.sizes?.join() === b.sizes?.join() && a.cover === b.cover)) &&
    (a.format !== 'ico' && a.format !== 'bmp' || a.transparent === b.transparent) &&
    (!needsBackground(a) ||
      a.jpegBackground.toUpperCase() === b.jpegBackground.toUpperCase())
  );
}
export function validSettings(s: EncodeSettings) {
  return (
    (s.preserveAuthorship === undefined || typeof s.preserveAuthorship === 'boolean') &&
    (!s.preserveAuthorship || outputs[s.format].encoder === 'canvas') &&
    (s.format !== 'ico' || (!!s.sizes?.length && new Set(s.sizes).size === s.sizes.length &&
      s.sizes.every(size => icoSizes.includes(size)))) &&
    (s.format !== 'avif' || s.avif444 === undefined || typeof s.avif444 === 'boolean') &&
    (!outputs[s.format].quality ||
      (Number.isInteger(s.quality) && s.quality! >= 1 && s.quality! <= 100)) &&
    (!needsBackground(s) || /^#[0-9a-f]{6}$/i.test(s.jpegBackground))
  );
}
export const settingsMetadataPolicy = (s: EncodeSettings) =>
  s.preserveAuthorship ? authorshipPolicy : metadataPolicy;
