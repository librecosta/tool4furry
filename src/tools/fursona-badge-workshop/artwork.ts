import QRCode from 'qrcode';
import type { BadgeFace, BadgeQrField, BadgeSide, ImagePosition, LanyardPrint } from './badge-document';
import { badgeQrFields } from './badge-document';
import { contrast, relativeLuminance, rgb } from '../image/color';
import { faceCutout, faceRect, type BadgeSurface } from './badge-outline';
import { faceDefinition, faceImagePosition, faceLayout, faceQrContent, faceTextColor,
  type FaceDefinition, type Rect, type TextStyle } from './badge-template-layout';

export { faceLayout } from './badge-template-layout';
export type { Rect } from './badge-template-layout';
export type BadgeQr = ReturnType<typeof QRCode.create>['modules'];
export type BadgeQrs = Partial<Record<BadgeQrField, BadgeQr | null>>;
export type ArtworkSize = Readonly<{ width: number; height: number }>;
type ArtSource = ImageBitmap | HTMLCanvasElement;
type FilledText = TextStyle & { value: string };
export type FaceArt = { image?: ArtSource; background?: ArtSource; logo?: ArtSource };

export function encodeBadgeQr(content: string) {
  const text = content.trim();
  if (!text) return undefined;
  try {
    return QRCode.create(text, { errorCorrectionLevel: 'M' }).modules;
  } catch {
    return null;
  }
}

export function fitArtwork(source: Pick<Rect, 'width' | 'height'>, box: Rect, fit: 'contain' | 'cover'): Rect {
  const scale = (fit === 'contain' ? Math.min : Math.max)(box.width / source.width, box.height / source.height);
  const width = source.width * scale;
  const height = source.height * scale;
  return { x: box.x + (box.width - width) / 2, y: box.y + (box.height - height) / 2, width, height };
}

export function positionArtwork(source: Pick<Rect, 'width' | 'height'>, box: Rect, composition: ImagePosition): Rect {
  const base = fitArtwork(source, box, composition.fit);
  const width = base.width * composition.scale;
  const height = base.height * composition.scale;
  return {
    x: box.x + box.width * (0.5 + composition.offsetX) - width / 2,
    y: box.y + box.height * (0.5 + composition.offsetY) - height / 2,
    width, height,
  };
}

function filledText<T extends TextStyle>(slots: readonly T[], face: BadgeFace, definition: FaceDefinition) {
  return slots.flatMap(slot => {
    const value = definition.fields.includes(slot.field) ? face.content[slot.field]?.trim() : undefined;
    return value ? [{ ...slot, value }] : [];
  });
}

export function faceText(surface: BadgeSurface, face: BadgeFace, side: BadgeSide) {
  const layout = faceLayout(surface, face, side);
  return filledText([...(layout.text ?? []), ...(layout.groups ?? []).flatMap(group => group.styles)],
    face, faceDefinition(face, !!surface.contour));
}

function canvasContext(canvas: HTMLCanvasElement, width: number, height: number, alpha = false) {
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  const context = canvas.getContext('2d', { alpha });
  if (!context) throw new Error('Canvas 2D is unavailable');
  return context;
}

function drawText(context: CanvasRenderingContext2D, text: string, area: Rect, maxSize: number, font: string) {
  const lines = text.trim().split(/\r?\n/);
  const nominal = Math.min(maxSize, area.height / (lines.length * 1.2));
  context.font = `700 ${nominal}px ${font}`;
  const widest = lines.reduce((width, line) => Math.max(width, context.measureText(line).width), 0);
  if (widest === 0) return;
  const size = Math.min(nominal, nominal * area.width / widest);
  context.font = `700 ${size}px ${font}`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  const y = area.y + area.height / 2 - (lines.length - 1) * size * 0.6;
  lines.forEach((line, index) => context.fillText(line, area.x + area.width / 2, y + index * size * 1.2));
}

const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

function wrappedLines(context: CanvasRenderingContext2D, value: string, width: number) {
  const lines: string[] = [];
  for (const paragraph of value.split(/\r?\n/)) {
    let line = '';
    for (const word of paragraph.match(/\S+\s*/gu) ?? []) {
      if (context.measureText(line + word.trimEnd()).width <= width) {
        line += word;
        continue;
      }
      if (line) lines.push(line.trimEnd());
      if (context.measureText(word.trimEnd()).width <= width) {
        line = word;
        continue;
      }
      line = '';
      for (const { segment } of graphemes.segment(word)) {
        if (line && context.measureText(line + segment).width > width) {
          lines.push(line.trimEnd());
          line = '';
        }
        line += segment;
      }
    }
    lines.push(line.trimEnd());
  }
  return lines;
}

function measureFaceText(context: CanvasRenderingContext2D, text: FilledText,
  box: Rect, shortEdge: number, font: string) {
  const { value, field } = text;
  const weight = text.weight ?? (field === 'name' || field === 'qr1Title' || field === 'qr2Title' ? 700 : 500);
  const oneLine = text.lines === 1;
  const minimum = Math.min(shortEdge * 0.022, box.height / 1.25);
  let size = Math.min(shortEdge * text.size, box.height / 1.24);
  let lines: string[];
  for (;;) {
    context.font = weight + ' ' + size + 'px ' + font;
    lines = oneLine ? [value.replace(/\s+/gu, ' ')] : wrappedLines(context, value, box.width);
    const widest = Math.max(...lines.map(line => context.measureText(line).width));
    const lineCount = Math.min(text.lines, Math.max(1, Math.floor(box.height / (size * 1.22))));
    if (lines.length <= lineCount && widest <= box.width) break;
    if (size <= minimum) {
      if (lines.length > lineCount) {
        lines = lines.slice(0, lineCount);
        const tail = [...graphemes.segment(lines.at(-1)!)].map(({ segment }) => segment);
        while (tail.length && context.measureText(tail.join('') + '…').width > box.width) tail.pop();
        lines[lines.length - 1] = tail.join('').trimEnd() + '…';
      }
      break;
    }
    size = Math.max(minimum, size * Math.min(0.88, box.width / widest));
  }
  return { lines, size, weight };
}

function drawFaceText(context: CanvasRenderingContext2D, text: ReturnType<typeof measureFaceText>,
  box: Rect, align: 'center' | 'left', font: string, color: string) {
  const { lines, size, weight } = text;
  const stride = size * 1.22;
  const x = align === 'center' ? box.x + box.width / 2 : box.x;
  const y = box.y + (box.height - (lines.length - 1) * stride) / 2;
  context.font = weight + ' ' + size + 'px ' + font;
  context.fillStyle = color;
  context.textAlign = align;
  context.textBaseline = 'middle';
  lines.forEach((line, index) => context.fillText(line, x, y + index * stride, box.width));
}

function drawTextGroup(context: CanvasRenderingContext2D, group: NonNullable<ReturnType<typeof faceLayout>['groups']>[number],
  text: readonly FilledText[], shortEdge: number, font: string, color: string) {
  const { box, align, vertical } = group;
  const measured = text.map(style => measureFaceText(context, style, box, shortEdge, font));
  const gap = shortEdge * 0.018;
  const height = measured.reduce((sum, line) => sum + line.size * line.lines.length * 1.22, 0) + gap * (text.length - 1);
  const scale = Math.min(1, box.height / height);
  const spare = box.height - height * scale;
  let y = box.y + spare * (vertical === 'center' ? 0.5 : vertical === 'bottom' ? 1 : 0);
  for (const line of measured) {
    const size = line.size * scale;
    const height = size * line.lines.length * 1.22;
    drawFaceText(context, { ...line, size }, { ...box, y, height }, align, font, color);
    y += height + gap * scale;
  }
}

function drawImage(context: CanvasRenderingContext2D, bitmap: ArtSource, clip: Rect, positioned: Rect, radius = 0) {
  context.save();
  context.beginPath();
  if (radius > 0) context.roundRect(clip.x, clip.y, clip.width, clip.height, radius);
  else context.rect(clip.x, clip.y, clip.width, clip.height);
  context.clip();
  context.imageSmoothingQuality = 'high';
  context.drawImage(bitmap, positioned.x, positioned.y, positioned.width, positioned.height);
  context.restore();
}

const qrQuiet = 4;
const standardQrColors = { background: '#FFFFFF', ink: '#000000' };

export function badgeQrColors(background: string, ink: string, hasImage: boolean) {
  if (hasImage) return standardQrColors;
  const paper = rgb(background);
  const modules = rgb(ink);
  // Only use tinted stock for a light face with clearly darker modules.
  return relativeLuminance(paper) >= 0.55 && relativeLuminance(paper) > relativeLuminance(modules) && contrast(paper, modules) >= 7
    ? { background, ink } : standardQrColors;
}

function drawBadgeQr(context: CanvasRenderingContext2D, qr: BadgeQr, box: Rect, colors: ReturnType<typeof badgeQrColors>) {
  const count = qr.size + qrQuiet * 2;
  const { a: scaleX, d: scaleY } = context.getTransform();
  const size = Math.floor(Math.min(box.width * scaleX, box.height * scaleY));
  if (size < count) return;
  // Distribute rounding across the modules so different payloads use the same physical tile size.
  const edges = Array.from({ length: count + 1 }, (_, index) => Math.round(index * size / count));
  const x = Math.round((box.x + box.width / 2) * scaleX - size / 2);
  const y = Math.round((box.y + box.height / 2) * scaleY - size / 2);
  context.save();
  context.resetTransform();
  context.fillStyle = colors.background;
  context.fillRect(x, y, size, size);
  context.fillStyle = colors.ink;
  for (let row = 0; row < qr.size; row++)
    for (let column = 0; column < qr.size; column++) {
      if (!qr.get(row, column)) continue;
      const left = column + qrQuiet, top = row + qrQuiet;
      context.fillRect(x + edges[left], y + edges[top], edges[left + 1] - edges[left], edges[top + 1] - edges[top]);
    }
  context.restore();
}

export function faceQrFits(surface: BadgeSurface, face: BadgeFace, qrs: BadgeQrs, side: BadgeSide, pixels: ArtworkSize) {
  const { codes } = faceLayout(surface, face, side);
  return badgeQrFields.every(field => {
    if (!faceQrContent(face, !!surface.contour, field)) return true;
    const qr = qrs[field];
    if (!qr) return false;
    const box = codes?.[field];
    return !!box && Math.min(box.width * pixels.width / surface.width, box.height * pixels.height / surface.height)
      >= qr.size + qrQuiet * 2;
  });
}

export function renderFace(canvas: HTMLCanvasElement, physical: BadgeSurface, face: BadgeFace,
  assets: FaceArt, qrs: BadgeQrs, font: string, resolution: number | ArtworkSize,
  side: BadgeSide = 'front', contourColor = face.background) {
  const { width, height } = physical;
  const layout = faceLayout(physical, face, side);
  const definition = faceDefinition(face, !!physical.contour);
  const shortEdge = Math.min(width, height);
  const codes = badgeQrFields.flatMap(field => {
    const qr = qrs[field], box = layout.codes?.[field];
    return qr && box && definition.fields.includes(field) ? [{ qr, box }] : [];
  });
  // Preserve all modules in dense QR previews, even on very narrow cards.
  const qrDensity = Math.max(0, ...codes.map(({ qr, box }) => (qr.size + 2 * qrQuiet + 1) / box.width));
  const density = typeof resolution === 'number' ? Math.max(resolution / Math.max(width, height), qrDensity) : 0;
  const pixels = typeof resolution === 'number'
    ? { width: Math.round(width * density), height: Math.round(height * density) } : resolution;
  const context = canvasContext(canvas, pixels.width, pixels.height, true);
  context.save();
  context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
  const surface = { x: 0, y: 0, width, height };
  context.clearRect(0, 0, width, height);
  const clip = faceCutout(physical, side);
  context.clip(clip, 'evenodd');
  const contourFront = !!physical.contour && side === 'front' && !layout.artwork;
  const base = contourFront ? contourColor : face.background;
  const background = definition.backgroundImage ? assets.background : undefined;
  context.fillStyle = base;
  context.fillRect(0, 0, width, height);
  if (background) {
    context.save();
    context.globalAlpha = (face.backgroundOpacity ?? 100) / 100;
    drawImage(context, background, surface, fitArtwork(background, surface, 'cover'));
    context.restore();
  }
  if (contourFront && physical.contour?.nameplate) {
    const plate = faceRect(physical.contour.nameplate, physical, side);
    context.fillStyle = face.background;
    context.fillRect(plate.x, plate.y, plate.width, plate.height);
  }
  if (definition.fields.includes('image') && layout.image && assets.image)
    drawImage(context, assets.image, layout.image, positionArtwork(assets.image, layout.image, faceImagePosition(face, definition)),
      layout.imageRadius);
  if (definition.fields.includes('logo') && layout.logo && assets.logo)
    drawImage(context, assets.logo, layout.logo, fitArtwork(assets.logo, layout.logo, 'contain'));
  for (const text of filledText(layout.text ?? [], face, definition)) {
    if (contourFront || background) {
      context.globalAlpha = 0.88;
      context.fillStyle = face.background;
      const { x, y, width, height } = text.box;
      context.fillRect(x, y, width, height);
      context.globalAlpha = 1;
    }
    drawFaceText(context, measureFaceText(context, text, text.box, shortEdge, font), text.box, text.align, font, face.textColor);
  }
  for (const group of layout.groups ?? []) {
    const text = filledText(group.styles, face, definition);
    if (!text.length) continue;
    if (definition.poster) {
      const top = physical.height * 0.57;
      const shade = context.createLinearGradient(0, top, 0, physical.height);
      shade.addColorStop(0, 'rgba(16, 20, 25, 0)');
      shade.addColorStop(0.55, 'rgba(16, 20, 25, 0.55)');
      shade.addColorStop(1, 'rgba(16, 20, 25, 0.86)');
      context.fillStyle = shade;
      context.fillRect(0, top, physical.width, physical.height - top);
    }
    drawTextGroup(context, group, text, shortEdge, font, faceTextColor(face, definition));
  }
  if (codes.length) {
    const colors = badgeQrColors(base, face.textColor, !!background);
    for (const { qr, box } of codes) drawBadgeQr(context, qr, box, colors);
  }
  if (physical.contour && !layout.artwork) {
    context.strokeStyle = contourColor;
    context.lineWidth = 2.4;
    context.stroke(clip);
  }
  context.restore();
}

export function renderLanyard(canvas: HTMLCanvasElement, print: LanyardPrint, width: number,
  image: ImageBitmap | undefined, font: string, resolution: number | { pixels: ArtworkSize; length: number }) {
  const { period, mode } = print;
  const length = typeof resolution === 'number' ? period : resolution.length;
  const density = typeof resolution === 'number' ? resolution / Math.max(period, width) : 0;
  const pixels = typeof resolution === 'number'
    ? { width: Math.round(period * density), height: Math.round(width * density) } : resolution.pixels;
  const context = canvasContext(canvas, pixels.width, pixels.height);
  context.setTransform(canvas.width / length, 0, 0, canvas.height / width, 0, 0);
  context.fillStyle = print.color;
  context.fillRect(0, 0, length, width);
  if (mode === 'solid') return;

  context.fillStyle = print.ink;
  if (mode === 'stripe' && print.stripe === 'longitudinal') {
    context.fillRect(0, width * 0.34, length, width * 0.32);
    return;
  }
  // Draw each repeat in physical coordinates so fractional pixels never accumulate between tiles.
  for (let index = 0; index * period < length; index++) {
    context.save();
    context.translate(index * period, 0);
    drawPrintUnit(context, print, width, image, font);
    context.restore();
  }
}

function drawPrintUnit(context: CanvasRenderingContext2D, print: LanyardPrint, width: number,
  image: ImageBitmap | undefined, font: string) {
  const { period, mode } = print;
  if (mode === 'stripe') {
    context.fillRect(period * 0.36, 0, period * 0.28, width);
    return;
  }
  // Keep each repeat inside its physical cell, including when it crosses the edge of a partial strip.
  context.beginPath();
  context.rect(0, 0, period, width);
  context.clip();
  // A reverse print is an end-for-end rotation of the artwork on the strip.
  if (print.direction === 'reverse') {
    context.translate(period, width);
    context.scale(-1, -1);
  }
  const angle = print.angle ?? 0;
  if (angle) {
    context.translate(period / 2, width / 2);
    context.rotate(angle * Math.PI / 180);
    context.translate(-period / 2, -width / 2);
  }
  if (mode === 'typography') {
    drawText(context, print.text, { x: period * 0.11, y: 0, width: period * 0.78, height: width },
      width * print.textSize / 100, font);
  } else if (image) {
    const tile = { x: 0, y: 0, width: period, height: width };
    const { x, y, width: drawnWidth, height } = positionArtwork(image, tile, print.imagePosition);
    context.imageSmoothingQuality = 'high';
    context.drawImage(image, x, y, drawnWidth, height);
  }
}
