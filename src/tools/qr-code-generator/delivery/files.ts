import { mime } from '../../image/types';
import { QrOutputError, serializeArtwork, type QrDesign } from '../rendering/artwork';
import { verifyActualFile, withSvgCanvas } from '../verification/file';
import { verifyPixels } from '../verification/scan';
import { matchesFileKey, validateExportSpec, type FileKey } from './spec';

export type VerifiedFile = Readonly<{ key: FileKey; blob: Blob }>;

export function artworkBlob(svg: string) {
  return new Blob([svg], { type: 'image/svg+xml' });
}

export async function verifyPreview(design: QrDesign, svg: Blob, size: number, signal: AbortSignal) {
  const pixels = await withSvgCanvas(svg, size, signal, async (_, context) => context.getImageData(0, 0, size, size));
  await verifyPixels(pixels, design.payload, signal);
}

export async function createVerifiedFile(design: QrDesign, key: FileKey, signal: AbortSignal): Promise<VerifiedFile> {
  signal.throwIfAborted();
  if (key.artwork !== design.artwork) throw new QrOutputError('stale');
  const spec = validateExportSpec(key.spec);
  const svg = serializeArtwork(design.artwork, spec.size);
  const source = artworkBlob(svg);
  let blob = source;
  if (spec.format !== 'svg') {
    const type = mime[spec.format];
    const quality = spec.format === 'jpeg' ? spec.quality : undefined;
    blob = await withSvgCanvas(source, spec.size, signal, canvas =>
      new Promise<Blob>((resolve, reject) =>
        canvas.toBlob(value => value?.size && value.type === type ? resolve(value) : reject(new QrOutputError('deliveryFailed')),
          type, quality),
      ),
    );
  }
  await verifyActualFile(blob, spec, svg, design.payload, signal);
  signal.throwIfAborted();
  return { key, blob };
}

export function requireCurrentFile(file: VerifiedFile, key: FileKey) {
  if (!matchesFileKey(file.key, key)) throw new QrOutputError('stale');
  return file.blob;
}
