import { fail } from '../general/bounds';
import { encodeRenderedImage } from '../image/browser-codec';
import { resolveImageLimits } from '../image/limits';
import { pngChunk } from '../image/metadata';
import { ImageResources } from '../image/resources';
import { checkDimensions } from '../image/types';
import { packZip, ZipFailure } from '../image-converter/zip';
import { faceQrFits, faceText, renderFace, renderLanyard, type ArtworkSize } from './artwork';
import { artworkPpi, artPixels, effectiveLanyardPrint, exportImageReferences, lanyardSize,
  type ArtworkCategory, type ArtworkSide } from './badge-export-spec';
import { faceImageReference, isDefaultBadgeImage, type BadgeDocument } from './badge-document';
import { badgeSurface } from './badge-outline';
import { encodeBadgeQr } from './badge-qr';
import { faceQrContent } from './badge-template-layout';
import type { BadgeImages } from './use-badge-images';

export type ExportFile = { blob: Blob; name: string };
export type ArtworkPreview = {
  kind: ArtworkCategory;
  size: ArtworkSize;
  pixels: ArtworkSize;
  sides: ({ side: ArtworkSide; file: ExportFile } | { side: ArtworkSide; error: unknown })[];
};
export type ProductPreview = { kind: 'product'; pixels: ArtworkSize; file: ExportFile };
const basename = 'fursona-badge';

// Canvas PNGs may include a browser-supplied pHYs chunk. Replace it before the first image data.
export async function stampArtworkDensity(blob: Blob, signal: AbortSignal): Promise<Blob> {
  const density = new Uint8Array(9);
  const view = new DataView(density.buffer);
  const pixelsPerMetre = Math.round(artworkPpi / 0.0254);
  view.setUint32(0, pixelsPerMetre);
  view.setUint32(4, pixelsPerMetre);
  view.setUint8(8, 1);

  for (let offset = 8; offset + 12 <= blob.size;) {
    signal.throwIfAborted();
    const header = new DataView(await blob.slice(offset, offset + 8).arrayBuffer());
    const next = offset + header.getUint32(0) + 12;
    if (next > blob.size) break;
    const type = header.getUint32(4);
    if (type === 0x70485973 || type === 0x49444154) { // pHYs or IDAT
      const remainder = type === 0x70485973 ? next : offset;
      signal.throwIfAborted();
      return new Blob([blob.slice(0, offset), new Uint8Array(pngChunk('pHYs', density)), blob.slice(remainder)], { type: blob.type });
    }
    offset = next;
  }
  fail('fursona-badge-workshop.exportImageSizeError');
}

async function prepareFont(font: string, text: string, weights: number[], signal: AbortSignal) {
  signal.throwIfAborted();
  if (text.trim()) await Promise.all(weights.map(weight => document.fonts.load(`${weight} 32px ${font}`, text)));
  signal.throwIfAborted();
}

async function encode(pixels: ArtworkSize, source: HTMLCanvasElement | ((canvas: HTMLCanvasElement) => void | Promise<void>),
  strip = false) {
  const budget = resolveImageLimits({ userAgent: navigator.userAgent, coarsePointer: matchMedia('(pointer: coarse)').matches });
  // Full strips can exceed the normal edge budget while staying within the pixel budget.
  const limits = strip ? { ...budget, edge: 32767 } : budget;
  const resources = new ImageResources();
  try {
    checkDimensions(pixels.width, pixels.height, limits);
    const canvas = typeof source === 'function' ? resources.canvas(pixels.width, pixels.height) : source;
    if (typeof source === 'function') {
      try {
        await source(canvas);
      } catch (error) {
        resources.release(canvas);
        throw error;
      }
    }
    return await encodeRenderedImage(canvas, { ...pixels, format: 'png', quality: 100 }, resources, limits);
  } catch {
    fail('fursona-badge-workshop.exportImageSizeError');
  }
}

export async function archiveArtwork(kind: ArtworkCategory, files: ExportFile[], signal: AbortSignal): Promise<ExportFile> {
  try {
    return { blob: await packZip(files, signal), name: kind === 'lanyard' ? 'lanyard-strip.zip' : `${basename}-artwork.zip` };
  } catch (error) {
    if (error instanceof ZipFailure && error.code === 'budget') fail('fursona-badge-workshop.exportImageSizeError');
    throw error;
  }
}

export async function prepareArtwork(kind: ArtworkCategory, design: BadgeDocument, images: BadgeImages,
  font: string, signal: AbortSignal): Promise<ArtworkPreview> {
  const surface = badgeSurface(design.physical);
  const size = kind === 'lanyard' ? lanyardSize(design.lanyard) : { width: surface.width, height: surface.height };
  const pixels = artPixels(size);
  const sides: ArtworkPreview['sides'] = [];
  const order = kind === 'lanyard' ? ['outer', 'inner'] as const : ['front', 'back'] as const;

  async function paint(side: ArtworkSide) {
    const references = exportImageReferences(design, side);
    if (references.some(reference => reference && isDefaultBadgeImage(reference.id))) await images.defaultsReady.current;
    signal.throwIfAborted();
    const { bitmap, release } = images.retain(references);
    try {
      if (side === 'outer' || side === 'inner') {
        const print = effectiveLanyardPrint(design.lanyard, side);
        await prepareFont(font, print.mode === 'typography' ? print.text : '', [700], signal);
        return await encode(pixels, canvas => {
          renderLanyard(canvas, print, size.height, bitmap(print.image), font, { pixels, length: size.width });
        }, true);
      }
      const face = design[side];
      const qr = (field: 'qr1' | 'qr2') => encodeBadgeQr(faceQrContent(face, !!surface.contour, side, field),
        face.qrAppearance?.[field], face.textColor, bitmap(face.qrAppearance?.[field]?.image));
      const qrs = { qr1: qr('qr1'), qr2: qr('qr2') };
      if (qrs.qr1 === null || qrs.qr2 === null) fail('fursona-badge-workshop.exportQrInvalid');
      if (!faceQrFits(surface, face, qrs, side, pixels)) fail('fursona-badge-workshop.exportQrDensity');
      await prepareFont(font, faceText(surface, face, side).map(line => line.value).join(' '), [500, 700], signal);
      return await encode(pixels, canvas => renderFace(canvas, surface, face,
          { image: bitmap(faceImageReference(face)), background: bitmap(face.backgroundImage), logo: bitmap(face.logo) },
          qrs, font, pixels, side, signal, design.physical.contourSettings.color));
    } finally {
      release();
    }
  }

  for (const side of order) {
    signal.throwIfAborted();
    const name = kind === 'lanyard' ? `lanyard-${side}-strip.png` : `${basename}-${side}.png`;
    const outer = sides[0];
    if (side === 'inner' && design.lanyard.reuseOuter) {
      sides.push('file' in outer ? { side, file: { name, blob: outer.file.blob } } : { side, error: outer.error });
      continue;
    }
    try {
      const blob = await stampArtworkDensity(await paint(side), signal);
      sides.push({ side, file: { blob, name } });
    } catch (error) {
      signal.throwIfAborted();
      sides.push({ side, error });
    }
  }
  return { kind, size, pixels, sides };
}

export async function prepareProduct(canvas: HTMLCanvasElement): Promise<ProductPreview> {
  const pixels = { width: canvas.width, height: canvas.height };
  const blob = await encode(pixels, canvas);
  return { kind: 'product', pixels, file: { blob, name: `${basename}-render.png` } };
}
