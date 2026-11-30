import { mime } from '../../image/types';
import { QrOutputError, serializeArtwork, type QrDesign } from '../rendering/artwork';
import { placeCanvasMatte, verifyFileFormat, withSvgCanvas } from '../verification/file';
import { verifyPixels } from '../verification/scan';
import { defaultJpegMatte, matchesFileKey, validateExportSpec, type FileKey } from './spec';

export type ExportedFile = Readonly<{ key: FileKey; blob: Blob }>;

export function artworkBlob(svg: string) {
  return new Blob([svg], { type: 'image/svg+xml' });
}

export async function verifyPreview(design: QrDesign, svg: Blob, size: number, signal: AbortSignal) {
  const pixels = await withSvgCanvas(svg, size, signal, async (_, context) => {
    placeCanvasMatte(context, size, defaultJpegMatte);
    return context.getImageData(0, 0, size, size);
  });
  await verifyPixels(pixels, design.payload, signal);
}

export async function createExportFile(design: QrDesign, key: FileKey, signal: AbortSignal): Promise<ExportedFile> {
  signal.throwIfAborted();
  if (key.artwork !== design.artwork) throw new QrOutputError('stale');
  const spec = validateExportSpec(key.spec);
  const svg = serializeArtwork(design.artwork, spec.size, { onlyQr: spec.onlyQr });
  const source = artworkBlob(svg);
  let blob = source;
  if (spec.format !== 'svg') {
    const type = mime[spec.format];
    const quality = spec.format === 'jpeg' ? spec.quality : undefined;
    blob = await withSvgCanvas(source, spec.size, signal, (canvas, context) => {
      if (spec.format === 'jpeg') placeCanvasMatte(context, spec.size, spec.matte ?? defaultJpegMatte);
      return new Promise<Blob>((resolve, reject) =>
        canvas.toBlob(value => value?.size && value.type === type ? resolve(value) : reject(new QrOutputError('deliveryFailed')),
          type, quality),
      );
    });
  }
  await verifyFileFormat(blob, spec, svg, signal);
  signal.throwIfAborted();
  return { key, blob };
}

export function requireCurrentFile(file: ExportedFile, key: FileKey) {
  if (!matchesFileKey(file.key, key)) throw new QrOutputError('stale');
  return file.blob;
}
