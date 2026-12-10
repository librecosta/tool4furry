import QRCode from 'qrcode';
import type { BadgeFace, BadgeInfo, BadgePhysical, ImageComposition } from './badge-document';

export type Rect = Readonly<{ x: number; y: number; width: number; height: number }>;
export type BadgeQr = ReturnType<typeof QRCode.create>['modules'];
export type FaceArt = { image?: ImageBitmap; background?: ImageBitmap };
type FaceSize = Pick<BadgePhysical, 'width' | 'height' | 'orientation'>;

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

export function positionArtwork(source: Pick<Rect, 'width' | 'height'>, box: Rect, composition: ImageComposition): Rect {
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
    { value: info.name.trim(), title: true },
    { value: [info.species.trim(), info.pronouns.trim()].filter(Boolean).join(' · '), title: false },
    { value: info.description.trim(), title: false },
    { value: info.social.trim(), title: false },
  ].filter(line => line.value);
}

export function faceLayout(physical: FaceSize, face: BadgeFace, qr?: BadgeQr | null) {
  const { width, height, orientation } = physical;
  const box = (x: number, y: number, w: number, h: number): Rect =>
    ({ x: x * width, y: y * height, width: w * width, height: h * height });
  if (face.image && face.imageComposition.placement === 'full') return { image: box(0, 0, 1, 1) };
  const text = faceText(face.info);
  const hasInfo = text.length > 0 || !!qr;
  const landscape = orientation === 'landscape';
  const image = face.image
    ? landscape ? box(0.06, 0.15, hasInfo ? 0.45 : 0.88, 0.77)
      : box(0.09, 0.15, 0.82, hasInfo ? 0.49 : 0.77)
    : undefined;
  const info = face.image
    ? landscape ? box(0.55, 0.15, 0.39, 0.78) : box(0.08, 0.68, 0.84, 0.25)
    : box(0.09, 0.15, 0.82, 0.77);
  if (!qr) return { image, text, info };

  const qrWidth = text.length
    ? Math.min(info.width * (0.40 + qr.size / 1024), info.height * 0.93, Math.min(width, height) * 0.38)
    : Math.min(info.width, info.height) * 0.78;
  const qrBox = {
    x: text.length ? info.x + info.width - qrWidth : info.x + (info.width - qrWidth) / 2,
    y: info.y + (info.height - qrWidth) / 2, width: qrWidth, height: qrWidth,
  };
  return { image, text, info: { ...info, width: info.width - qrWidth - width * 0.035 }, qrBox };
}

function canvasContext(canvas: HTMLCanvasElement, width: number, height: number) {
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  const context = canvas.getContext('2d', { alpha: false });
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

function drawInfo(context: CanvasRenderingContext2D, text: ReturnType<typeof faceText>, area: Rect, font: string) {
  function layout(size: number) {
    return text.map(({ value, title }) => {
      const fontSize = title ? size * 1.6 : size;
      const style = `${title ? 700 : 500} ${fontSize}px ${font}`;
      context.font = style;
      return { style, lines: wrappedLines(context, value, area.width), stride: fontSize * 1.22 };
    });
  }
  const measure = (rows: ReturnType<typeof layout>) =>
    rows.reduce((height, row) => height + row.lines.length * row.stride, 0);
  let size = Math.min(area.width * 0.095, area.height / 2.4);
  let rows = layout(size);
  while (measure(rows) > area.height) {
    size *= Math.max(0.15, area.height / measure(rows) * 0.98);
    rows = layout(size);
  }
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  let y = area.y + (area.height - measure(rows)) / 2;
  for (const row of rows) {
    context.font = row.style;
    for (const line of row.lines) {
      context.fillText(line, area.x + area.width / 2, y + row.stride / 2);
      y += row.stride;
    }
  }
}

function drawImage(context: CanvasRenderingContext2D, bitmap: ImageBitmap, clip: Rect, positioned: Rect) {
  context.save();
  context.beginPath();
  context.rect(clip.x, clip.y, clip.width, clip.height);
  context.clip();
  context.imageSmoothingQuality = 'high';
  context.drawImage(bitmap, positioned.x, positioned.y, positioned.width, positioned.height);
  context.restore();
}

export function drawBadgeQr(context: CanvasRenderingContext2D, qr: BadgeQr, box: Rect) {
  const quiet = 4;
  const count = qr.size + quiet * 2;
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
      if (qr.get(row, column)) context.fillRect(x + (column + quiet) * module, y + (row + quiet) * module, module, module);
  context.restore();
}

export function renderFace(canvas: HTMLCanvasElement, physical: FaceSize, face: BadgeFace,
  assets: FaceArt, qr: BadgeQr | null | undefined, font: string, resolution: number) {
  const { width, height } = physical;
  const density = resolution / Math.max(width, height);
  const context = canvasContext(canvas, Math.round(width * density), Math.round(height * density));
  context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
  const surface = { x: 0, y: 0, width, height };
  context.fillStyle = face.background;
  context.fillRect(0, 0, width, height);
  if (assets.background) drawImage(context, assets.background, surface, fitArtwork(assets.background, surface, 'cover'));
  const layout = faceLayout(physical, face, qr);
  if (layout.image && assets.image) {
    drawImage(context, assets.image, layout.image, positionArtwork(assets.image, layout.image, face.imageComposition));
  }
  if (layout.info && layout.text.length) {
    context.fillStyle = face.textColor;
    drawInfo(context, layout.text, layout.info, font);
  }
  if (qr && layout.qrBox) drawBadgeQr(context, qr, layout.qrBox);
}

export function renderLanyard(canvas: HTMLCanvasElement,
  { color, print, printColor }: { color: string; print: string; printColor: string },
  font: string, repeatLength: number, physicalWidth: number) {
  const width = 768;
  const height = Math.round(width * physicalWidth / repeatLength);
  const context = canvasContext(canvas, width, height);
  context.fillStyle = color;
  context.fillRect(0, 0, width, height);
  context.fillStyle = printColor;
  drawText(context, print, { x: width * 0.11, y: 0, width: width * 0.78, height }, height * 0.44, font);
}
