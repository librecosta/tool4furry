import { fail } from '../general/bounds';
import { encodeRenderedImage } from '../image/browser-codec';
import { resolveImageLimits } from '../image/limits';
import { ImageResources } from '../image/resources';
import { checkDimensions, extension, type NativeImageFormat } from '../image/types';
import { packZip, ZipFailure } from '../image-converter/zip';
import { faceQrFits, faceText, renderFace, renderLanyard, type ArtworkSize } from './artwork';
import { artPixels, badgeSides, effectiveLanyardPrint, lanyardSides, lanyardSize,
  type BadgeExport } from './badge-export-spec';
import type { BadgeDocument, BadgeSide, ImageReference } from './badge-document';
import { badgeSurface } from './badge-outline';
import { encodeBadgeQr, scanBadgeQrs } from './badge-qr';
import { faceQrContent } from './badge-template-layout';

export type ExportFile = { blob: Blob; name: string; qrScanWarning?: boolean };
type Bitmap = (reference?: ImageReference) => ImageBitmap | undefined;
const basename = 'fursona-badge';

async function prepareFont(font: string, text: string, weights: number[], signal: AbortSignal) {
  signal.throwIfAborted();
  if (text.trim()) await Promise.all(weights.map(weight => document.fonts.load(`${weight} 32px ${font}`, text)));
  signal.throwIfAborted();
}

async function encode(pixels: ArtworkSize, format: NativeImageFormat, quality: number,
  paint: (resources: ImageResources) => HTMLCanvasElement | Promise<HTMLCanvasElement>, strip = false) {
  const budget = resolveImageLimits({ userAgent: navigator.userAgent, coarsePointer: matchMedia('(pointer: coarse)').matches });
  // These very narrow canvases can exceed the normal image edge budget without exceeding its pixel budget.
  const limits = strip ? { ...budget, edge: format === 'webp' ? 16383 : 32767 } : budget;
  try {
    checkDimensions(pixels.width, pixels.height, limits);
    const resources = new ImageResources();
    return await encodeRenderedImage(await paint(resources), { ...pixels, format, quality }, resources, limits);
  } catch {
    fail('fursona-badge-workshop.exportImageSizeError');
  }
}

async function paintArtwork(pixels: ArtworkSize, resources: ImageResources, draw: (canvas: HTMLCanvasElement) => void | Promise<void>) {
  const canvas = resources.canvas(pixels.width, pixels.height);
  try {
    await draw(canvas);
    return canvas;
  } catch (error) {
    resources.release(canvas);
    throw error;
  }
}

async function deliver(files: ExportFile[], archiveName: string, signal: AbortSignal): Promise<ExportFile> {
  if (files.length === 1) return files[0];
  try {
    return { blob: await packZip(files, signal), name: archiveName };
  } catch (error) {
    if (error instanceof ZipFailure && error.code === 'budget') fail('fursona-badge-workshop.exportImageSizeError');
    throw error;
  }
}

export async function exportArtwork(design: BadgeDocument, options: Exclude<BadgeExport, { kind: 'product' }>,
  bitmap: Bitmap, font: string, signal: AbortSignal): Promise<ExportFile> {
  signal.throwIfAborted();
  const files: ExportFile[] = [];
  if (options.kind === 'lanyard') {
    for (const side of lanyardSides(options.side)) {
      const print = effectiveLanyardPrint(design.lanyard, side);
      const size = lanyardSize(design.lanyard, side, options.output);
      const pixels = artPixels(size, options.ppi);
      let blob = side === 'inner' && design.lanyard.reuseOuter ? files[0]?.blob : undefined;
      if (!blob) {
        await prepareFont(font, print.mode === 'typography' ? print.text : '', [700], signal);
        blob = await encode(pixels, options.format, options.quality, resources => paintArtwork(pixels, resources, canvas => {
          renderLanyard(canvas, print, size.height, bitmap(print.image), font, { pixels, length: size.width });
        }), options.output === 'strip');
      }
      signal.throwIfAborted();
      files.push({ blob, name: `lanyard-${side}-${options.output}.${extension[options.format]}` });
    }
    return deliver(files, `lanyard-${options.output}.zip`, signal);
  }

  const surface = badgeSurface(design.physical);
  const pixels = artPixels(surface, options.ppi);
  const format = options.kind === 'pdf' ? 'png' : options.format;
  const quality = options.kind === 'pdf' ? 100 : options.quality;
  let qrScanWarning = false;

  async function faceImage(side: BadgeSide) {
    const face = design[side];
    const qrs = {
      qr1: encodeBadgeQr(faceQrContent(face, !!surface.contour, 'qr1'), face.qrAppearance?.qr1, face.textColor),
      qr2: encodeBadgeQr(faceQrContent(face, !!surface.contour, 'qr2'), face.qrAppearance?.qr2, face.textColor),
    };
    if (qrs.qr1 === null || qrs.qr2 === null) fail('fursona-badge-workshop.exportQrInvalid');
    if (!faceQrFits(surface, face, qrs, side, pixels)) fail('fursona-badge-workshop.exportQrDensity');
    await prepareFont(font, faceText(surface, face, side).map(line => line.value).join(' '), [500, 700], signal);
    return encode(pixels, format, quality, resources => paintArtwork(pixels, resources, async canvas => {
      const tiles = await renderFace(canvas, surface, face, { image: bitmap(face.image), background: bitmap(face.backgroundImage), logo: bitmap(face.logo) },
        qrs, font, pixels, side, signal, design.physical.contourSettings.color);
      if (tiles.length && (await scanBadgeQrs(canvas, tiles, signal)).length) qrScanWarning = true;
      if (format === 'jpeg') {
        const context = canvas.getContext('2d')!;
        context.globalCompositeOperation = 'destination-over';
        context.fillStyle = '#fff';
        context.fillRect(0, 0, pixels.width, pixels.height);
      }
    }));
  }

  if (options.kind === 'pdf') {
    const { printBadge } = await import('./badge-print');
    signal.throwIfAborted();
    const blob = await printBadge(surface, options, faceImage, signal);
    return { blob, name: `${basename}-print.pdf`, qrScanWarning };
  }
  for (const side of badgeSides(options.side)) {
    const blob = await faceImage(side);
    signal.throwIfAborted();
    files.push({ blob, name: `${basename}-${side}.${extension[options.format]}` });
  }
  return { ...(await deliver(files, `${basename}-artwork.zip`, signal)), qrScanWarning };
}

export async function exportProduct(canvas: HTMLCanvasElement): Promise<ExportFile> {
  const pixels = { width: canvas.width, height: canvas.height };
  return { blob: await encode(pixels, 'png', 100, () => canvas), name: `${basename}-render.png` };
}
