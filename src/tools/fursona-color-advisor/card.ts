import { toBlob } from '../image/browser-codec';
import { mime, type NativeImageFormat } from '../image/types';
import { canine, canineInk, canineView, isSlot } from './canine';
import { slots, type Colors, type Palette, type Slot } from './palette';

export const cardSize = { width: 1600, height: 1000 };
const paper = '#F5F0EA';
const text = '#282431';
const muted = '#5D5663';
const strip = [36, 28, 9, 9, 9, 9];
let paths: Path2D[] | undefined;

type CardBrand = { symbol: HTMLImageElement; lockup: HTMLImageElement };
let brandImages: Promise<CardBrand> | undefined;

export function loadCardBrand() {
  const load = async (url: string) => {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
  };
  brandImages ??= Promise.all([load('/brand/tool4furry-symbol.svg'), load('/brand/tool4furry-horizontal.svg')])
    .then(([symbol, lockup]) => ({ symbol, lockup }))
    .catch(error => {
      brandImages = undefined;
      throw error;
    });
  return brandImages;
}

function drawBrand(ctx: CanvasRenderingContext2D, { symbol, lockup }: CardBrand) {
  // Crop the approved horizontal lockup to the wordmark and use the standalone symbol.
  const height = 45;
  const width = 269.93794 * height / 72;
  const crop = 63.5 * height / 72;
  const x = 1510 - width;
  ctx.save();
  ctx.globalAlpha = 0.52;
  ctx.drawImage(symbol, x + crop - 48, 938, 38, 38);
  ctx.beginPath();
  ctx.rect(x + crop, 936, width - crop, height);
  ctx.clip();
  ctx.drawImage(lockup, x, 936, width, height);
  ctx.restore();
}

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

function wrapLine(ctx: CanvasRenderingContext2D, value: string, width: number, words: Intl.Segmenter, graphemes: Intl.Segmenter) {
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
  if (line || lines.length === 0) lines.push(line.trimEnd());
  return lines;
}

function fitText(ctx: CanvasRenderingContext2D, value: string, font: string, locale: string, options: {
  width: number; size: number; minSize: number; weight: number; maxLines?: number; maxHeight?: number;
}) {
  const { width, minSize, weight, maxLines = Infinity, maxHeight = Infinity } = options;
  const words = new Intl.Segmenter(locale, { granularity: 'word' });
  const graphemes = new Intl.Segmenter(locale, { granularity: 'grapheme' });
  const paragraphs = value.split(/\r\n?|\n/);
  let size = options.size;
  let limit: number;
  let lines: string[];
  do {
    ctx.font = `${weight} ${size}px ${font}`;
    lines = paragraphs.flatMap(line => wrapLine(ctx, line, width, words, graphemes));
    limit = Math.min(maxLines, Math.floor(maxHeight / (size * 1.2)));
    if (lines.length <= limit || size === minSize) break;
    size = Math.max(size - 2, minSize);
  } while (true);
  if (lines.length > limit && limit > 0) {
    const chars = Array.from(graphemes.segment(lines[limit - 1]), item => item.segment);
    while (chars.length && ctx.measureText(chars.join('') + '…').width > width) chars.pop();
    lines[limit - 1] = chars.join('').trimEnd() + '…';
  }
  const visible = lines.slice(0, limit);
  return { lines: visible, font: ctx.font, step: size * 1.2, height: visible.length * size * 1.2 };
}

function drawText(ctx: CanvasRenderingContext2D, block: ReturnType<typeof fitText>, x: number, y: number, color: string) {
  ctx.font = block.font;
  ctx.fillStyle = color;
  block.lines.forEach((line, index) => ctx.fillText(line, x, y + index * block.step));
}

export function drawCard(canvas: HTMLCanvasElement, palette: Palette, labels: Record<Slot, string>, font: string, locale: string, brand?: CardBrand) {
  const ctx = canvas.getContext('2d')!;
  ctx.save();
  ctx.scale(canvas.width / cardSize.width, canvas.height / cardSize.height);
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, cardSize.width, cardSize.height);
  ctx.textBaseline = 'top';
  const name = palette.name.trim();
  const description = palette.description.trim() ? palette.description : '';
  const hasIdentity = !!(name || description);
  const figureX = hasIdentity ? 1244 : 800;
  const figureHeight = 420;
  const figureWidth = figureHeight * canineView.width / canineView.height;
  ctx.beginPath();
  ctx.arc(figureX, 241, 192, 0, 2 * Math.PI);
  ctx.fillStyle = '#EAE1E7';
  ctx.fill();
  drawCanine(ctx, palette.colors, figureX - figureWidth / 2, 26, figureHeight);

  const heading = name ? fitText(ctx, name, font, locale, {
    width: 868, size: 78, minSize: 20, weight: 700, maxLines: 2,
  }) : undefined;
  const gap = heading && description ? 20 : 0;
  const headingHeight = heading?.height ?? 0;
  const body = description ? fitText(ctx, description, font, locale, {
    width: 868, size: 39, minSize: 20, weight: 500, maxHeight: 390 - headingHeight - gap,
  }) : undefined;
  const titleY = (468 - headingHeight - gap - (body?.height ?? 0)) / 2;
  if (heading) drawText(ctx, heading, 90, titleY, text);
  if (body) drawText(ctx, body, 92, titleY + headingHeight + gap, muted);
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
    const y = 606 + Math.floor(index / 2) * 110;
    tile(ctx, palette.colors[slot], x, y, 84, 84, 13);
    ctx.fillStyle = text;
    ctx.font = `600 40px ${font}`;
    const wraps = ctx.measureText(labels[slot]).width > 540;
    const label = fitText(ctx, labels[slot], font, locale, {
      width: 540, size: wraps ? 30 : 40, minSize: wraps ? 24 : 40, maxLines: wraps ? 2 : 1, weight: 600,
    });
    drawText(ctx, label, x + 106, y + 3, text);
    ctx.fillStyle = muted;
    ctx.font = '32px monospace';
    ctx.fillText(palette.colors[slot], x + 106, y + label.height + 8);
  });
  if (brand) drawBrand(ctx, brand);
  ctx.restore();
}

export async function loadCardFonts(font: string, palette: Palette, labels: Record<Slot, string>) {
  const sample = [palette.name, palette.description, ...Object.values(labels)].join(' ');
  await Promise.all([500, 600, 700].map(weight => document.fonts.load(`${weight} 32px ${font}`, sample)));
}

export async function exportCard(palette: Palette, labels: Record<Slot, string>, font: string, locale: string, format: NativeImageFormat, brand: CardBrand) {
  const canvas = document.createElement('canvas');
  canvas.width = cardSize.width;
  canvas.height = cardSize.height;
  try {
    await loadCardFonts(font, palette, labels);
    drawCard(canvas, palette, labels, font, locale, brand);
    const blob = await toBlob(canvas, mime[format]);
    if (blob.type !== mime[format]) throw new Error('Unsupported palette card format');
    return blob;
  } finally {
    canvas.width = 0;
  }
}
