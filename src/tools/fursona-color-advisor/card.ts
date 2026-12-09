import { toBlob } from '../image/browser-codec';
import { canine, canineInk, canineView, isSlot } from './canine';
import { slots, type Colors, type Palette, type Slot } from './palette';

export const cardSize = { width: 1600, height: 1000 };
const paper = '#F5F0EA';
const text = '#282431';
const muted = '#5D5663';
const strip = [36, 28, 9, 9, 9, 9];
let paths: Path2D[] | undefined;

function drawCanine(ctx: CanvasRenderingContext2D, colors: Colors, x: number, y: number, height: number) {
  paths ??= canine.map(shape => new Path2D(shape.d));
  ctx.save();
  ctx.translate(x, y);
  const scale = height / canineView.height;
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = canineInk;
  canine.forEach(({ fill, line, opacity }, index) => {
    const path = paths![index];
    ctx.globalAlpha = opacity ?? 1;
    if (fill !== 'none') {
      ctx.fillStyle = isSlot(fill) ? colors[fill] : fill;
      ctx.fill(path);
    }
    if (line) {
      ctx.lineWidth = line;
      ctx.stroke(path);
    }
  });
  ctx.restore();
}

function tile(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, w: number, h: number, radius: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fillStyle = color;
  ctx.fill();
}

function lineBreaks(ctx: CanvasRenderingContext2D, value: string, width: number, locale: string) {
  const words = new Intl.Segmenter(locale, { granularity: 'word' });
  const graphemes = new Intl.Segmenter(locale, { granularity: 'grapheme' });
  const lines: string[] = [];
  let line = '';
  for (const { segment } of words.segment(value)) {
    if (ctx.measureText(line + segment).width <= width) {
      line += segment;
      continue;
    }
    if (line) lines.push(line.trimEnd());
    line = '';
    if (ctx.measureText(segment).width <= width) {
      line = segment.trimStart();
      continue;
    }
    for (const { segment: char } of graphemes.segment(segment)) {
      if (line && ctx.measureText(line + char).width > width) {
        lines.push(line);
        line = '';
      }
      line += char;
    }
  }
  if (line) lines.push(line.trimEnd());
  return lines;
}

function drawText(ctx: CanvasRenderingContext2D, value: string, x: number, y: number, width: number,
  font: string, locale: string, sizes: readonly [number, number], maxLines: number, weight: number) {
  let size = sizes[0];
  let lines: string[];
  do {
    ctx.font = `${weight} ${size}px ${font}`;
    lines = lineBreaks(ctx, value, width, locale);
    if (lines.length <= maxLines || size === sizes[1]) break;
    size = Math.max(size - 2, sizes[1]);
  } while (true);
  lines.slice(0, maxLines).forEach((line, index) => {
    if (index === maxLines - 1 && lines.length > maxLines) {
      const chars = Array.from(new Intl.Segmenter(locale).segment(line), item => item.segment);
      while (chars.length && ctx.measureText(chars.join('') + '…').width > width) chars.pop();
      line = chars.join('').trimEnd() + '…';
    }
    ctx.fillText(line, x, y + index * size * 1.14);
  });
  return Math.min(lines.length, maxLines) * size * 1.14;
}

export function drawCard(canvas: HTMLCanvasElement, palette: Palette, labels: Record<Slot, string>, font: string, locale: string) {
  const ctx = canvas.getContext('2d')!;
  ctx.save();
  ctx.scale(canvas.width / cardSize.width, canvas.height / cardSize.height);
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, cardSize.width, cardSize.height);
  ctx.textBaseline = 'top';
  const name = palette.name.trim();
  const species = palette.species.trim();
  const hasIdentity = !!(name || species);
  const figureX = hasIdentity ? 1244 : 800;
  const figureHeight = 420;
  const figureWidth = figureHeight * canineView.width / canineView.height;
  ctx.beginPath();
  ctx.arc(figureX, 241, 192, 0, 2 * Math.PI);
  ctx.fillStyle = '#EAE1E7';
  ctx.fill();
  drawCanine(ctx, palette.colors, figureX - figureWidth / 2, 26, figureHeight);

  if (name) {
    ctx.fillStyle = text;
    drawText(ctx, name, 90, 138, 868, font, locale, [78, 20], 2, 700);
  }
  if (species) {
    ctx.fillStyle = muted;
    drawText(ctx, species, 92, name ? 314 : 205, 842, font, locale, [42, 22], 2, 500);
  }
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(90, 468, 1420, 108, 16);
  ctx.clip();
  let x = 90;
  slots.forEach((slot, index) => {
    const width = 1420 * strip[index] / 100;
    ctx.fillStyle = palette.colors[slot];
    ctx.fillRect(x, 468, width + 0.5, 108);
    x += width;
  });
  ctx.restore();

  slots.forEach((slot, index) => {
    const x = 90 + index % 2 * 746;
    const y = 624 + Math.floor(index / 2) * 116;
    tile(ctx, palette.colors[slot], x, y, 84, 84, 13);
    ctx.fillStyle = text;
    ctx.font = `600 40px ${font}`;
    const wraps = ctx.measureText(labels[slot]).width > 540;
    const height = drawText(ctx, labels[slot], x + 106, y + 3, 540, font, locale,
      wraps ? [32, 24] : [40, 40], wraps ? 2 : 1, 600);
    ctx.fillStyle = muted;
    ctx.font = '32px monospace';
    ctx.fillText(palette.colors[slot], x + 106, y + height + 8);
  });
  ctx.restore();
}

export async function loadCardFonts(font: string, palette: Palette, labels: Record<Slot, string>) {
  const sample = [palette.name, palette.species, ...Object.values(labels)].join(' ');
  await Promise.all([500, 600, 700].map(weight => document.fonts.load(`${weight} 32px ${font}`, sample)));
}

export async function exportCard(palette: Palette, labels: Record<Slot, string>, font: string, locale: string) {
  const canvas = document.createElement('canvas');
  canvas.width = cardSize.width;
  canvas.height = cardSize.height;
  try {
    await loadCardFonts(font, palette, labels);
    drawCard(canvas, palette, labels, font, locale);
    return await toBlob(canvas, 'image/png');
  } finally {
    canvas.width = 0;
  }
}
