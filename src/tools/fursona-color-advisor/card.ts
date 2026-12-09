import { toBlob } from '../image/browser-codec';
import { mime, type NativeImageFormat } from '../image/types';
import { isSlot, templates, type CharacterArt } from './templates';
import { slots, type Colors, type Palette, type Slot } from './palette';

export const cardSize = { width: 1600, height: 1000 };
const paper = '#F5F0EA';
const text = '#282431';
const muted = '#5D5663';
const strip = [36, 28, 9, 9, 9, 9];
const vectorPaths = new WeakMap<CharacterArt, Path2D[]>();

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

function drawBrand(ctx: CanvasRenderingContext2D, { symbol, lockup }: CardBrand, x: number, y: number, height: number) {
  // Crop the approved horizontal lockup to the wordmark and use the standalone symbol.
  const width = 269.93794 * height / 72;
  const crop = 63.5 * height / 72;
  const wordmarkX = x + height - 4;
  ctx.save();
  ctx.globalAlpha = 0.52;
  ctx.drawImage(symbol, x - 6, y + 4, height - 8, height - 8);
  ctx.beginPath();
  ctx.rect(wordmarkX, y, width - crop, height);
  ctx.clip();
  ctx.drawImage(lockup, wordmarkX - crop, y, width, height);
  ctx.restore();
}

function drawCharacter(ctx: CanvasRenderingContext2D, art: CharacterArt, colors: Colors, x: number, y: number, scale: number) {
  let paths = vectorPaths.get(art);
  if (!paths) {
    paths = art.paths.map(shape => new Path2D(shape.d));
    vectorPaths.set(art, paths);
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  for (const [index, { fill, opacity }] of art.paths.entries()) {
    const path = paths[index];
    ctx.globalAlpha = opacity ?? 1;
    ctx.fillStyle = isSlot(fill) ? colors[fill] : fill;
    ctx.fill(path, 'evenodd');
  }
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
  const inset = 76;
  const contentWidth = cardSize.width - inset * 2;
  const headerTop = 40;
  const brandHeight = 52;
  const textInset = inset + 76;
  const textTop = headerTop + brandHeight + 16;
  const textWidth = 960 - textInset;
  const headerLimit = 444;
  const name = palette.name.trim();
  const description = palette.description.trim() ? palette.description : '';
  const heading = name ? fitText(ctx, name, font, locale, {
    width: textWidth, size: 70, minSize: 20, weight: 700, maxLines: 2,
  }) : undefined;
  const descriptionTop = heading ? textTop + heading.height + 12 : textTop;
  const body = description ? fitText(ctx, description, font, locale, {
    width: textWidth, size: 37, minSize: 20, weight: 500, maxHeight: headerLimit - descriptionTop,
  }) : undefined;
  const textBottom = body ? descriptionTop + body.height : heading ? textTop + heading.height : headerTop + brandHeight;

  const hasIdentity = Boolean(heading || body);
  const figureX = hasIdentity ? 1240 : cardSize.width / 2;
  const { art } = templates[palette.template];
  const figureBoxHeight = hasIdentity ? Math.min(386, Math.max(320, textBottom - headerTop)) : 288;
  const scale = Math.min(figureBoxHeight / art.view.height, 480 / art.view.width);
  const figureWidth = art.view.width * scale;
  const figureHeight = art.view.height * scale;
  const figureTop = headerTop + (figureBoxHeight - figureHeight) / 2;
  ctx.beginPath();
  ctx.ellipse(figureX, figureTop + figureHeight / 2, Math.min(268, figureWidth * 0.65), figureHeight * 0.45, 0, 0, 2 * Math.PI);
  ctx.fillStyle = '#EAE1E7';
  ctx.fill();
  drawCharacter(ctx, art, palette.colors, figureX - figureWidth / 2, figureTop, scale);
  if (brand) drawBrand(ctx, brand, inset, headerTop, brandHeight);
  if (heading) drawText(ctx, heading, textInset, textTop, text);
  if (body) drawText(ctx, body, textInset, descriptionTop, muted);

  const stripTop = Math.max(textBottom, headerTop + figureBoxHeight) + 26;
  const stripHeight = 84;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(inset, stripTop, contentWidth, stripHeight, 16);
  ctx.clip();
  let stripX = inset;
  slots.forEach((slot, index) => {
    const width = contentWidth * strip[index] / 100;
    ctx.fillStyle = palette.colors[slot];
    ctx.fillRect(stripX, stripTop, width + 0.5, stripHeight);
    stripX += width;
  });
  ctx.restore();

  const gridTop = stripTop + stripHeight + 24;
  const rowHeight = (cardSize.height - inset / 2 - gridTop) / 3;
  const gridInset = inset + 44;
  const columnGap = 48;
  const columnWidth = (cardSize.width - 2 * gridInset - columnGap) / 2;
  const tileSize = Math.min(112, rowHeight - 20);
  const labelOffset = tileSize + 24;
  const labelWidth = columnWidth - labelOffset;
  const hexFont = '32px monospace';
  const usedWidths = [0, 0];
  const slotLabels = slots.map((slot, index) => {
    ctx.font = `600 40px ${font}`;
    const wraps = ctx.measureText(labels[slot]).width > labelWidth;
    const label = fitText(ctx, labels[slot], font, locale, {
      width: labelWidth, size: wraps ? 30 : 40, minSize: wraps ? 24 : 40, maxLines: wraps ? 2 : 1, weight: 600,
    });
    const labelExtent = Math.max(...label.lines.map(line => ctx.measureText(line).width));
    ctx.font = hexFont;
    const hexExtent = ctx.measureText(palette.colors[slot]).width;
    const column = index % 2;
    usedWidths[column] = Math.max(usedWidths[column], labelOffset + Math.max(labelExtent, hexExtent));
    return label;
  });
  // Balance the outer margins against the rendered text instead of the two column boxes.
  const gutter = gridInset + Math.max(0, columnWidth - Math.max(...usedWidths)) / 2;
  const columnStarts = [gutter, cardSize.width - gutter - usedWidths[1]];
  slots.forEach((slot, index) => {
    const x = columnStarts[index % 2];
    const y = gridTop + Math.floor(index / 2) * rowHeight;
    tile(ctx, palette.colors[slot], x, y + (rowHeight - tileSize) / 2, tileSize, tileSize, 13);
    const label = slotLabels[index];
    const labelY = y + (rowHeight - label.height - 38) / 2;
    drawText(ctx, label, x + labelOffset, labelY, text);
    ctx.fillStyle = muted;
    ctx.font = hexFont;
    ctx.fillText(palette.colors[slot], x + labelOffset, labelY + label.height + 6);
  });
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
