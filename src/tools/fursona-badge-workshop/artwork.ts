import QRCode from 'qrcode';
import { relativeLuminance, rgb } from '../image/color';
import type { BadgeFace, BadgeInfo, BadgeSide, ImagePosition, LanyardPrint } from './badge-document';
import { faceCutout, faceRect, type BadgeSurface } from './badge-outline';
import { templateLayout, type FaceSize, type Rect } from './badge-template-layout';

export type { Rect } from './badge-template-layout';
export type BadgeQr = ReturnType<typeof QRCode.create>['modules'];
export type ArtworkSize = Readonly<{ width: number; height: number }>;
type ArtSource = ImageBitmap | HTMLCanvasElement;
export type FaceArt = { image?: ArtSource; background?: ArtSource };

export function encodeBadgeQr(link: string) {
  const text = link.trim();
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

export function faceText(info: BadgeInfo) {
  return [
    { value: info.name.trim(), title: true, detail: false },
    { value: [info.species.trim(), info.pronouns.trim()].filter(Boolean).join(' · '), title: false, detail: false },
    { value: info.description.trim(), title: false, detail: true },
    { value: info.social.trim(), title: false, detail: true },
  ].filter(line => line.value);
}

type FaceLayout = Partial<ReturnType<typeof templateLayout>> & { text?: ReturnType<typeof faceText> };

export function faceLayout(physical: BadgeSurface, face: BadgeFace, qr?: BadgeQr | null, side: BadgeSide = 'front'): FaceLayout {
  if (face.image && face.imageComposition.placement === 'full')
    return { image: { x: 0, y: 0, width: physical.width, height: physical.height } };
  const text = faceText(face.info);
  const { contour } = physical;
  const characterFirst = !!contour && side === 'front';
  const area = contour && faceRect(characterFirst ? contour.nameplate ?? contour.content : contour.content, physical, side);
  return { ...templateLayout(physical, face.template, {
    image: !!face.image && !characterFirst, identity: text.some(line => !line.detail),
    details: text.some(line => line.detail), qrSize: qr?.size,
  }, area), ...(characterFirst && face.image ? { image: faceRect(contour.image, physical, side) } : {}), text };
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

function drawInfo(context: CanvasRenderingContext2D, text: ReturnType<typeof faceText>, area: Rect,
  font: string, align: 'left' | 'center', face: BadgeFace) {
  const accentTitle = face.template === 'showcase';
  const titleColor = relativeLuminance(rgb(face.accent)) > 0.179 ? '#000' : '#fff';
  const pad = accentTitle ? Math.min(area.width * 0.05, 2) : 0;
  function layout(size: number) {
    return text.map(({ value, title }) => {
      const fontSize = title ? size * 1.6 : size;
      const style = `${title ? 700 : 500} ${fontSize}px ${font}`;
      context.font = style;
      const lines = wrappedLines(context, value, area.width - 2 * pad);
      const width = lines.reduce((max, line) => Math.max(max, context.measureText(line).width), 0);
      return { title, style, width, lines, stride: fontSize * 1.24 };
    });
  }
  const measure = (rows: ReturnType<typeof layout>) =>
    rows.reduce((height, row) => height + row.lines.length * row.stride, 0);
  const fit = (rows: ReturnType<typeof layout>) =>
    Math.min(area.height / measure(rows), (area.width - 2 * pad) / Math.max(...rows.map(row => row.width)));
  let size = Math.min(area.width * 0.095, area.height / 2.4);
  let rows = layout(size);
  let ratio = fit(rows);
  while (ratio < 1) {
    size *= Math.max(0.15, ratio * 0.98);
    rows = layout(size);
    ratio = fit(rows);
  }
  context.textAlign = align;
  context.textBaseline = 'middle';
  const x = align === 'center' ? area.x + area.width / 2 : area.x + pad;
  let y = area.y + (area.height - measure(rows)) / 2;
  for (const row of rows) {
    const highlighted = accentTitle && row.title;
    if (highlighted) {
      context.fillStyle = face.accent;
      context.fillRect(area.x, y, area.width, row.stride * row.lines.length);
    }
    context.font = row.style;
    context.fillStyle = highlighted ? titleColor : face.textColor;
    for (const line of row.lines) {
      context.fillText(line, x, y + row.stride / 2);
      y += row.stride;
    }
  }
}

function drawImage(context: CanvasRenderingContext2D, bitmap: ArtSource, clip: Rect, positioned: Rect) {
  context.save();
  context.beginPath();
  context.rect(clip.x, clip.y, clip.width, clip.height);
  context.clip();
  context.imageSmoothingQuality = 'high';
  context.drawImage(bitmap, positioned.x, positioned.y, positioned.width, positioned.height);
  context.restore();
}

const qrQuiet = 4;

function decorateFace(context: CanvasRenderingContext2D, { width, height }: FaceSize, face: BadgeFace, layout: FaceLayout) {
  const unit = Math.min(width, height) / 100;
  const image = layout.image;
  context.save();
  context.fillStyle = face.decoration;
  context.strokeStyle = face.decoration;
  context.lineWidth = unit * 0.8;
  switch (face.template) {
    case 'portrait':
      context.globalAlpha = 0.5;
      context.strokeRect(3 * unit, 3 * unit, width - 6 * unit, height - 6 * unit);
      context.fillStyle = face.accent;
      context.beginPath();
      context.ellipse(width / 2, image ? image.y + image.height / 2 : height / 2,
        width * 0.33, (image?.height ?? height) * 0.37, 0, 0, Math.PI * 2);
      context.fill();
      break;
    case 'showcase':
      context.globalAlpha = 0.34;
      context.beginPath();
      context.moveTo(width * 0.53, 0);
      context.lineTo(width, 0);
      context.lineTo(width, height * 0.66);
      context.lineTo(0, height * 0.81);
      context.closePath();
      context.fill();
      context.fillStyle = face.accent;
      context.fillRect(0, height - 3 * unit, width, 3 * unit);
      break;
    case 'profile':
      context.fillRect(0, 0, 2.6 * unit, height);
      context.fillStyle = face.accent;
      context.fillRect(0, height - 2.6 * unit, width, 2.6 * unit);
      if (image) {
        context.globalAlpha = 0.42;
        context.fillRect(image.x - unit, image.y - unit, image.width + 2 * unit, image.height + 2 * unit);
      }
      break;
    case 'contact': {
      const stripe = Math.min(6 * unit, 4);
      context.fillRect(0, height - stripe, width, stripe);
      context.fillStyle = face.accent;
      context.fillRect(width * 0.62, height - stripe, width * 0.38, stripe);
      if (layout.qrBox) {
        const { x, y, width: size } = layout.qrBox;
        context.strokeStyle = face.accent;
        context.strokeRect(x - unit, y - unit, size + 2 * unit, size + 2 * unit);
      }
      break;
    }
  }
  context.restore();
}

export function drawBadgeQr(context: CanvasRenderingContext2D, qr: BadgeQr, box: Rect) {
  const count = qr.size + qrQuiet * 2;
  const { a: scaleX, d: scaleY } = context.getTransform();
  const module = Math.floor(Math.min(box.width * scaleX, box.height * scaleY) / count);
  if (module < 1) return;
  const size = module * count;
  const x = Math.round((box.x + box.width / 2) * scaleX - size / 2);
  const y = Math.round((box.y + box.height / 2) * scaleY - size / 2);
  context.save();
  context.resetTransform();
  context.fillStyle = '#fff';
  context.fillRect(x, y, size, size);
  context.fillStyle = '#000';
  for (let row = 0; row < qr.size; row++)
    for (let column = 0; column < qr.size; column++)
      if (qr.get(row, column)) context.fillRect(x + (column + qrQuiet) * module, y + (row + qrQuiet) * module, module, module);
  context.restore();
}

export function faceQrFits(surface: BadgeSurface, face: BadgeFace, qr: BadgeQr | null | undefined,
  side: BadgeSide, pixels: ArtworkSize) {
  if (!face.info.qrLink.trim() || (face.image && face.imageComposition.placement === 'full')) return true;
  if (!qr) return false;
  const box = faceLayout(surface, face, qr, side).qrBox;
  return !!box && Math.min(box.width * (pixels.width / surface.width), box.height * (pixels.height / surface.height))
    >= qr.size + qrQuiet * 2;
}

export function renderFace(canvas: HTMLCanvasElement, physical: BadgeSurface, face: BadgeFace,
  assets: FaceArt, qr: BadgeQr | null | undefined, font: string, resolution: number | ArtworkSize,
  side: BadgeSide = 'front', contourColor = face.background) {
  const { width, height } = physical;
  const layout = faceLayout(physical, face, qr, side);
  // Dense QR codes on very narrow badges need at least one full pixel per module.
  const qrDensity = qr && layout.qrBox ? (qr.size + 2 * qrQuiet + 1) / layout.qrBox.width : 0;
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
  const contourFront = !!physical.contour && side === 'front' && !!layout.align;
  context.fillStyle = contourFront ? contourColor : face.background;
  context.fillRect(0, 0, width, height);
  if (assets.background) drawImage(context, assets.background, surface, fitArtwork(assets.background, surface, 'cover'));
  if (contourFront && physical.contour?.nameplate) {
    const plate = faceRect(physical.contour.nameplate, physical, side);
    context.fillStyle = face.background;
    context.fillRect(plate.x, plate.y, plate.width, plate.height);
  }
  if (layout.align && !physical.contour) decorateFace(context, physical, face, layout);
  if (layout.image && assets.image) {
    drawImage(context, assets.image, layout.image, positionArtwork(assets.image, layout.image, face.imageComposition));
  }
  if (layout.align && layout.text) {
    const { info, details, text, align } = layout;
    for (const [area, lines] of [
      [info, details ? text.filter(line => !line.detail) : text],
      [details, text.filter(line => line.detail)],
    ] as const) {
      if (!area || !lines.length) continue;
      if (assets.background || (physical.contour && side === 'front' && layout.image)) {
        context.globalAlpha = 0.86;
        context.fillStyle = face.background;
        context.fillRect(area.x, area.y, area.width, area.height);
        context.globalAlpha = 1;
      }
      drawInfo(context, lines, area, font, align, face);
    }
  }
  if (qr && layout.qrBox) drawBadgeQr(context, qr, layout.qrBox);
  if (layout.align && physical.contour) {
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
