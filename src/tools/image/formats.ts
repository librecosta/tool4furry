import { extension, mime, type ImageInputFormat } from './types';

// Picker hints are not admission checks. Alpha is possible, not guaranteed.
// Only GIF, PNG and WebP have an animated-to-still path. Icons and SVG
// require dedicated readers and are deliberately absent from this list.
export const rasterFormats = {
  png: { name: 'PNG', aliases: ['.apng', 'image/apng', 'image/x-png'], alpha: true, animation: 'first' },
  jpeg: { name: 'JPEG', aliases: ['.jpeg', '.jfif', 'image/jpg', 'image/pjpeg', 'image/jfif'], alpha: false, animation: 'none' },
  webp: { name: 'WebP', aliases: [], alpha: true, animation: 'first' },
  avif: { name: 'AVIF', aliases: ['image/avif-sequence'], alpha: true, animation: 'reject' },
  bmp: { name: 'BMP', aliases: ['image/x-bmp', 'image/x-ms-bmp'], alpha: true, animation: 'none' },
  gif: { name: 'GIF', aliases: [], alpha: true, animation: 'first' },
  heif: { name: 'HEIC/HEIF', aliases: ['.heic', 'image/heic'], alpha: true, animation: 'reject' },
} as const satisfies Record<ImageInputFormat, {
  name: string; aliases: readonly string[]; alpha: boolean; animation: 'first' | 'reject' | 'none';
}>;

export function imagePicker(formats: readonly ImageInputFormat[]) {
  return formats.flatMap(f => ['.' + extension[f], mime[f], ...rasterFormats[f].aliases]).join(',');
}
const inputs = Object.keys(rasterFormats) as ImageInputFormat[];
export const imageAccept = imagePicker(inputs);
export const imageHint = inputs.filter(f => f !== 'heif').map(f => rasterFormats[f].name).join(' / ');
export const stickerAccept = imageAccept + ',video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm';
