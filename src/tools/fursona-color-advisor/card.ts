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
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#28243126';
  ctx.stroke();
}

function wrapLine(ctx: CanvasRenderingContext2D, value: string, width: number, words: Intl.Segmenter, graphemes: Intl.Segmenter) {
  const segments: string[] = [];
  for (const { segment } of words.segment(value)) {
    const last = segments.length - 1;
    if (last >= 0 && /^[\p{Pe}\p{Pf}.,!?;:%…。、，．：；！？％]+$/u.test(segment)) {
      segments[last] += segment;
    } else {
      segments.push(segment);
    }
  }
  const lines: string[] = [];
  let line = '';
  for (const segment of segments) {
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

  const inset = 72;
  const top = 64;
  const bottom = cardSize.height - top;
  const gap = 48;
  const columnWidth = cardSize.width - inset * 2 - gap;
  const infoWidth = Math.round(columnWidth * 0.56);
  const figureX = inset + infoWidth + gap;
  const figureWidth = columnWidth - infoWidth;

  const { art } = templates[palette.template];
  const scale = Math.min(figureWidth / art.view.width, (bottom - top) / art.view.height);
  drawCharacter(ctx, art, palette.colors,
    figureX + (figureWidth - art.view.width * scale) / 2,
    top + (bottom - top - art.view.height * scale) / 2, scale);

  const brandHeight = 48;
  const minContentTop = top + brandHeight + 14;
  const name = palette.name.trim();
  const description = palette.description.trim() ? palette.description : '';
  const paletteOnly = !name && !description;
  const stripHeight = paletteOnly ? 80 : 72;
  const beforeStrip = 22;
  const afterStrip = 18;
  const columns = 2;
  const cellGap = 32;
  const cellWidth = (infoWidth - cellGap * (columns - 1)) / columns;
  const tileSize = paletteOnly ? 108 : 96;
  const labelOffset = tileSize + 18;
  const labelSize = paletteOnly ? 48 : 44;
  const hexSize = paletteOnly ? 40 : 36;
  const rowTextGap = 4;
  const minRowHeight = paletteOnly ? 172 : 144;
  const rows = [];
  for (let i = 0; i < slots.length; i += columns) {
    const cells = slots.slice(i, i + columns).map(slot => {
      const label = fitText(ctx, labels[slot], font, locale, {
        width: cellWidth - labelOffset, size: labelSize, minSize: 16, maxLines: 3, weight: 600,
        maxHeight: labelSize * 2.4,
      });
      return { slot, label };
    });
    const compactHeight = Math.max(tileSize + 8, ...cells.map(({ label }) => label.height + hexSize + rowTextGap + 6));
    rows.push({ cells, compactHeight, height: Math.max(minRowHeight, compactHeight + 10) });
  }
  const regularGridHeight = rows.reduce((height, row) => height + row.height, 0);
  const compactGridHeight = rows.reduce((height, row) => height + row.compactHeight, 0);
  const spaceForTextAndGrid = bottom - minContentTop - stripHeight - afterStrip;
  const textBudget = spaceForTextAndGrid - beforeStrip - compactGridHeight;
  const heading = name ? fitText(ctx, name, font, locale, {
    width: infoWidth, size: 76, minSize: 18, weight: 700, maxLines: 2,
    maxHeight: description ? 132 : textBudget,
  }) : undefined;
  const descriptionOffset = heading ? heading.height + 10 : 0;
  const body = description ? fitText(ctx, description, font, locale, {
    width: infoWidth, size: 32, minSize: 16, weight: 500, maxHeight: textBudget - descriptionOffset,
  }) : undefined;
  if (brand) drawBrand(ctx, brand, inset, top, brandHeight);

  const textHeight = body ? descriptionOffset + body.height : (heading?.height ?? 0);
  const textAndGap = textHeight ? textHeight + beforeStrip : 0;
  // Recover row padding first to leave room for longer names and descriptions.
  const gridHeight = Math.min(regularGridHeight, spaceForTextAndGrid - textAndGap);
  const compression = (regularGridHeight - gridHeight) / (regularGridHeight - compactGridHeight);
  const contentTop = Math.max(minContentTop, (minContentTop + bottom - textAndGap - stripHeight - afterStrip - gridHeight) / 2);
  const centerX = inset + infoWidth / 2;
  ctx.textAlign = 'center';
  if (heading) drawText(ctx, heading, centerX, contentTop, text);
  if (body) drawText(ctx, body, centerX, contentTop + descriptionOffset, muted);
  ctx.textAlign = 'left';

  const stripTop = contentTop + textAndGap;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(inset, stripTop, infoWidth, stripHeight, 14);
  ctx.clip();
  let stripX = inset;
  slots.forEach((slot, index) => {
    const width = infoWidth * strip[index] / 100;
    ctx.fillStyle = palette.colors[slot];
    ctx.fillRect(stripX, stripTop, width + 0.5, stripHeight);
    stripX += width;
  });
  ctx.restore();

  let y = stripTop + stripHeight + afterStrip;
  for (const row of rows) {
    const height = row.height - (row.height - row.compactHeight) * compression;
    row.cells.forEach(({ slot, label }, column) => {
      const x = inset + column * (cellWidth + cellGap);
      tile(ctx, palette.colors[slot], x, y + (height - tileSize) / 2, tileSize, tileSize, 14);
      const labelX = x + labelOffset;
      const labelY = y + (height - label.height - hexSize - rowTextGap) / 2;
      drawText(ctx, label, labelX, labelY, text);
      ctx.fillStyle = muted;
      ctx.font = `${hexSize}px monospace`;
      ctx.fillText(palette.colors[slot], labelX, labelY + label.height + rowTextGap);
    });
    y += height;
  }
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
