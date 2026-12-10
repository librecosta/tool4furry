import { concatTransformationMatrix, Duplex, PDFDocument, popGraphicsState, PrintScaling,
  pushGraphicsState, rgb, type PDFImage, type PDFPage } from 'pdf-lib';
import { fail } from '../general/bounds';
import { badgePrintLayout, badgeSides, duplexBackSlot, type PrintOptions, type PrintSlot } from './badge-export-spec';
import type { BadgeSide } from './badge-document';
import { faceHole, faceOutline, type BadgeSurface } from './badge-outline';

const pointsPerMm = 72 / 25.4;

function cutPath(surface: BadgeSurface, side: BadgeSide) {
  const contour = faceOutline(surface, side);
  if (contour) return `M ${contour.map(([x, y]) => `${x.toFixed(5)} ${y.toFixed(5)}`).join(' L ')} Z`;
  const { width: w, height: h, cornerRadius: r } = surface;
  if (!r) return `M 0 0 H ${w} V ${h} H 0 Z`;
  return `M ${r} 0 H ${w - r} A ${r} ${r} 0 0 1 ${w} ${r} V ${h - r} A ${r} ${r} 0 0 1 ${w - r} ${h}
    H ${r} A ${r} ${r} 0 0 1 0 ${h - r} V ${r} A ${r} ${r} 0 0 1 ${r} 0 Z`;
}

function drawCutGuides(page: PDFPage, surface: BadgeSurface, side: BadgeSide, path: string) {
  const { width, height } = surface;
  const hole = faceHole(surface, side);
  const line = rgb(0.25, 0.25, 0.25);
  // The light underlay keeps the fine cut line visible over both light and dark ink.
  for (const stroke of [{ borderColor: rgb(1, 1, 1), borderWidth: 0.45 },
    { borderColor: line, borderWidth: 0.18, borderDashArray: [0.85, 0.65] }]) {
    page.drawSvgPath(path, { x: 0, y: height, ...stroke });
    page.drawCircle({ x: hole.x, y: height - hole.y, size: hole.radius, ...stroke });
  }
  if (surface.shape !== 'rectangle') return;
  for (const x of [0, width]) {
    const dx = x === 0 ? -1 : 1;
    for (const y of [0, height]) {
      const dy = y === 0 ? -1 : 1;
      page.drawLine({ start: { x: x + dx * 0.65, y }, end: { x: x + dx * 2.6, y }, color: line, thickness: 0.18 });
      page.drawLine({ start: { x, y: y + dy * 0.65 }, end: { x, y: y + dy * 2.6 }, color: line, thickness: 0.18 });
    }
  }
}

function placeBadge(page: PDFPage, slot: PrintSlot, pageHeight: number, surface: BadgeSurface,
  side: BadgeSide, image: PDFImage, guide?: string) {
  const { width, height } = surface;
  const x = slot.x + (slot.rotated ? width : 0);
  const y = pageHeight - slot.y - (slot.rotated ? 0 : height);
  const scale = slot.rotated ? -pointsPerMm : pointsPerMm;
  page.pushOperators(pushGraphicsState(), concatTransformationMatrix(scale, 0, 0, scale, x * pointsPerMm, y * pointsPerMm));
  page.drawImage(image, { x: 0, y: 0, width, height });
  if (guide) drawCutGuides(page, surface, side, guide);
  page.pushOperators(popGraphicsState());
}

export async function printBadge(surface: BadgeSurface, options: PrintOptions,
  render: (side: BadgeSide) => Promise<Blob>, signal: AbortSignal) {
  const { page: size, slots } = badgePrintLayout(surface, options);
  if (!slots.length) fail('fursona-badge-workshop.exportPaperFit');
  const pdf = await PDFDocument.create();
  const prefs = pdf.catalog.getOrCreateViewerPreferences();
  prefs.setPrintScaling(PrintScaling.None);
  if (options.side === 'both') prefs.setDuplex(options.flip === 'long' ? Duplex.DuplexFlipLongEdge : Duplex.DuplexFlipShortEdge);
  const sides = badgeSides(options.side);
  const artwork = [];
  for (const side of sides) {
    signal.throwIfAborted();
    const png = await render(side);
    signal.throwIfAborted();
    artwork.push({ side, image: await pdf.embedPng(await png.arrayBuffer()),
      path: options.guides ? cutPath(surface, side) : undefined });
  }
  for (let start = 0; start < options.copies; start += slots.length) {
    signal.throwIfAborted();
    for (const { side, image, path } of artwork) {
      const page = pdf.addPage([size.width * pointsPerMm, size.height * pointsPerMm]);
      const copies = Math.min(slots.length, options.copies - start);
      for (const slot of slots.slice(0, copies))
        placeBadge(page, side === 'back' && options.side === 'both'
          ? duplexBackSlot(slot, surface, size, options.flip) : slot, size.height, surface, side, image, path);
    }
  }
  const bytes = await pdf.save() as Uint8Array<ArrayBuffer>;
  return new Blob([bytes], { type: 'application/pdf' });
}
