import type { ImageResources } from '../../../image/resources';
import { sizeForVersion, qrMaxVersion } from '../../matrix/classification';
import { halftoneSubdivisions, type HalftoneBody, type ImageField } from './index';

export type ImagePlacement = Pick<HalftoneBody, 'fit' | 'zoom' | 'x' | 'y'>;

export function imagePlacement(width: number, height: number, edge: number, settings: ImagePlacement) {
  const scale = edge / (settings.fit === 'cover' ? Math.min(width, height) : Math.max(width, height)) * settings.zoom;
  const drawnWidth = width * scale;
  const drawnHeight = height * scale;
  return {
    x: (edge - drawnWidth) * (1 + settings.x) / 2,
    y: (edge - drawnHeight) * (1 + settings.y) / 2,
    width: drawnWidth,
    height: drawnHeight,
  };
}

export function sampleImageField(bitmap: ImageBitmap, matrixSize: number, settings: ImagePlacement, resources: ImageResources): ImageField {
  if (!Number.isInteger(matrixSize) || matrixSize < sizeForVersion(1) || matrixSize > sizeForVersion(qrMaxVersion)) {
    throw new RangeError('QR image field size');
  }
  const size = matrixSize * halftoneSubdivisions;
  const canvas = resources.canvas(size, size);
  try {
    const context = canvas.getContext('2d', { colorSpace: 'srgb', willReadFrequently: true });
    if (!context) throw new Error('Image sampling context unavailable');
    const placement = imagePlacement(bitmap.width, bitmap.height, size, settings);
    context.fillStyle = '#fff';
    context.fillRect(0, 0, size, size);
    context.imageSmoothingQuality = 'high';
    context.drawImage(bitmap, placement.x, placement.y, placement.width, placement.height);
    const { data } = context.getImageData(0, 0, size, size);
    const darkness = new Float32Array(size * size);
    for (let i = 0, pixel = 0; i < data.length; i += 4, pixel++) {
      darkness[pixel] = Math.round(255 - (data[i] * 0.2126 + data[i + 1] * 0.7152 + data[i + 2] * 0.0722)) / 255;
    }
    return { size, darkness };
  } finally {
    resources.release(canvas);
  }
}
