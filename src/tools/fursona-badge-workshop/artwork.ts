import { contrast, rgb } from '../image/color';
import type { BadgeFace, BadgePhysical } from './badge-document';

type Rect = Readonly<{ x: number; y: number; width: number; height: number }>;

export function fitArtwork(source: Pick<Rect, 'width' | 'height'>, box: Rect, fit: 'contain' | 'cover'): Rect {
  const scale = (fit === 'contain' ? Math.min : Math.max)(box.width / source.width, box.height / source.height);
  const width = source.width * scale;
  const height = source.height * scale;
  return { x: box.x + (box.width - width) / 2, y: box.y + (box.height - height) / 2, width, height };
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

export function renderFace(canvas: HTMLCanvasElement, physical: BadgePhysical, face: BadgeFace,
  bitmap: ImageBitmap | undefined, font: string, resolution: number) {
  const density = resolution / Math.max(physical.width, physical.height);
  const width = Math.round(physical.width * density);
  const height = Math.round(physical.height * density);
  const context = canvasContext(canvas, width, height);
  const scale = (x: number, y: number, w: number, h: number): Rect =>
    ({ x: x * width, y: y * height, width: w * width, height: h * height });
  const landscape = physical.orientation === 'landscape';
  context.fillStyle = face.background;
  context.fillRect(0, 0, width, height);

  if (bitmap) {
    const box = landscape ? scale(0.06, 0.16, 0.46, 0.75) : scale(0.09, 0.15, 0.82, 0.57);
    const image = fitArtwork(bitmap, box, face.imageComposition.fit);
    context.save();
    context.beginPath();
    context.rect(box.x, box.y, box.width, box.height);
    context.clip();
    context.imageSmoothingQuality = 'high';
    context.drawImage(bitmap, image.x, image.y, image.width, image.height);
    context.restore();
  }
  const background = rgb(face.background);
  context.fillStyle = contrast(background, [255, 255, 255]) > contrast(background, [25, 24, 33])
    ? '#ffffff' : '#191821';
  const textBox = bitmap
    ? landscape ? scale(0.56, 0.18, 0.38, 0.71) : scale(0.08, 0.74, 0.84, 0.20)
    : scale(0.09, 0.2, 0.82, 0.68);
  drawText(context, face.text, textBox, Math.min(width, height) * 0.15, font);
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
