import { finderRegistry, standardFinderRuns, type FinderId } from '../finders/catalog';
import { finderSide, isBoundedFinderMark, type FinderMark } from '../finders/geometry';
import { engineRegistry } from '../engines/module';
import { finderOrigins, ModuleKind } from '../matrix/classification';
import { encodeText, type CreativeMatrix } from '../matrix/creative-matrix';
import { createStyleSample, validateCreativeRecipe, type CreativeQrRecipe } from '../recipe/creative';
import { readStyle, type StyleRef } from '../styles/catalog';
import { coversModuleCenter, primitiveBounds, rowRects, type ModulePrimitive, type ModuleRect, type Primitive } from './geometry';
import { bodyClipId, lightness, paintColors, readColor, serializePaint, type HexColor, type Paint } from './paint';

export const qrMinPixels = 128;
export const qrMaxPixels = 2048;
const maxPrimitives = 177 * 177;
export const maxSvgBytes = 2 * 1024 * 1024;

export class QrOutputError extends Error {
  constructor(readonly code: 'size' | 'density' | 'complexity' | 'unsafeCoverage' | 'scanFailed' | 'deliveryFailed' | 'stale',
    readonly minimum?: number) {
    super(code);
    this.name = 'QrOutputError';
  }
}

type Layer = Readonly<{ fill: HexColor; rects: readonly ModuleRect[] }>;
type CreativeLayer = Readonly<{
  shapes: readonly ModulePrimitive[];
  paint: Paint;
  opacity: number;
  clip: readonly ModuleRect[] | undefined;
}>;
type FinderLayer = Readonly<{
  ink: HexColor;
  marks: readonly FinderMark[];
}>;
export type Artwork = Readonly<{
  matrixSize: number;
  quietZone: number;
  light: HexColor;
  layers: readonly Layer[];
  creative?: CreativeLayer;
  finders?: FinderLayer;
  primitiveCount: number;
}>;
export type QrDesign = ReturnType<typeof buildQrDesign>;

function requireCoverage(matrix: CreativeMatrix, rects: readonly ModuleRect[], kind: ModuleKind, dark: boolean) {
  const { size, cells, kinds } = matrix;
  if (rects.length > maxPrimitives) throw new QrOutputError('complexity');
  const covered = new Uint8Array(cells.length);
  for (const { row, col, width, height } of rects) {
    if (!Number.isInteger(row) || !Number.isInteger(col) || !Number.isInteger(width) ||
        row < 0 || row >= size || col < 0 || width < 1 || col + width > size || height !== 1) {
      throw new QrOutputError('unsafeCoverage');
    }
    for (let x = col; x < col + width; x++) {
      const index = row * size + x;
      if (covered[index] || kinds[index] !== kind || (cells[index] === 1) !== dark) {
        throw new QrOutputError('unsafeCoverage');
      }
      covered[index] = 1;
    }
  }
  if (cells.some((cell, index) => kinds[index] === kind && (cell === 1) === dark && !covered[index])) {
    throw new QrOutputError('unsafeCoverage');
  }
}

function protectCreative(matrix: CreativeMatrix, shapes: readonly ModulePrimitive[]) {
  if (shapes.length > maxPrimitives) throw new QrOutputError('complexity');
  const { size, cells, kinds } = matrix;
  const centers = new Uint8Array(cells.length);
  let overflow = false;
  for (const primitive of shapes) {
    const { row, col } = primitive;
    if (!Number.isInteger(row) || !Number.isInteger(col) || Math.min(row, col) < 0 || Math.max(row, col) >= size) {
      throw new QrOutputError('unsafeCoverage');
    }
    const index = row * size + col;
    const box = primitiveBounds(primitive.shape);
    const right = box.x + box.width;
    const bottom = box.y + box.height;
    if (centers[index] || kinds[index] !== ModuleKind.Data || cells[index] !== 1 ||
        ![box.x, box.y, right, bottom].every(Number.isFinite) || box.x < col - 0.3 || box.y < row - 0.3 ||
        right > col + 1.3 || bottom > row + 1.3 || !coversModuleCenter(primitive, box)) {
      throw new QrOutputError('unsafeCoverage');
    }
    centers[index] = 1;
    const epsilon = 1e-9;
    overflow ||= box.x < col - epsilon || box.y < row - epsilon || right > col + 1 + epsilon || bottom > row + 1 + epsilon;
  }
  if (cells.some((cell, index) => cell === 1 && kinds[index] === ModuleKind.Data && centers[index] !== 1)) {
    throw new QrOutputError('unsafeCoverage');
  }
  // Overflow can contribute only to the union of dark Data cells. This also protects
  // diagonal boundaries where a C1 corner or H1 lobe may touch a functional cell.
  return overflow ? [...rowRects(size, (row, col) => centers[row * size + col] === 1)] : undefined;
}

function makeArtwork(matrix: CreativeMatrix, recipe: CreativeQrRecipe): Artwork {
  const { light, body, finder } = recipe.appearance;
  const background = lightness(light);
  if (background < 128 || paintColors(body).some(color => lightness(color) >= background) || lightness(finder) >= background) {
    throw new QrOutputError('unsafeCoverage');
  }
  const engine = engineRegistry[recipe.body.engine];
  let creative: CreativeLayer | undefined;
  const layers: Layer[] = [];
  let functionalInk: HexColor = '#000000';
  if (recipe.body.strategy === 'grid' && body.kind === 'solid') {
    const data = [...engine.generateGrid(matrix)];
    requireCoverage(matrix, data, ModuleKind.Data, true);
    layers.push({ fill: body.color, rects: data });
    functionalInk = body.color;
  }
  if (recipe.body.strategy === 'shape') {
    const shapes = [...engine.generateShapes(matrix, recipe.body, recipe.seed)];
    creative = { shapes, paint: body, opacity: recipe.appearance.opacity, clip: protectCreative(matrix, shapes) };
  }

  const functions = (dark: boolean) => [...rowRects(matrix.size, (row, col) => {
    const index = row * matrix.size + col;
    return matrix.kinds[index] !== ModuleKind.Finder && matrix.kinds[index] !== ModuleKind.Data &&
      (matrix.cells[index] === 1) === dark;
  })];

  layers.push({ fill: light, rects: functions(false) }, { fill: functionalInk, rects: functions(true) });

  const origins = finderOrigins(matrix.size);
  let finders: FinderLayer | undefined;
  if (recipe.finder.id === 'standard-square') {
    const place = (dark: boolean) => [...standardFinderRuns(dark)].flatMap(rect => origins.map(([row, col]) => ({
      ...rect, row: row + rect.row, col: col + rect.col,
    })));
    const darkFinder = place(true);
    const lightFinder = place(false);
    requireCoverage(matrix, darkFinder, ModuleKind.Finder, true);
    requireCoverage(matrix, lightFinder, ModuleKind.Finder, false);
    layers.push({ fill: light, rects: lightFinder }, { fill: finder, rects: darkFinder });
  } else {
    const marks = finderRegistry[recipe.finder.id].generate(recipe.finder);
    checkFinderMarks(marks);
    finders = { ink: finder, marks };
  }
  const primitiveCount = layers.reduce((total, layer) => total + layer.rects.length, 0) +
    (creative?.shapes.length ?? 0) + (finders ? finders.marks.length * origins.length : 0);
  if (primitiveCount > maxPrimitives) throw new QrOutputError('complexity');
  return { matrixSize: matrix.size, quietZone: matrix.quietZone, light, layers, creative, finders, primitiveCount };
}

export function buildQrDesign(input: CreativeQrRecipe) {
  const recipe = validateCreativeRecipe(input);
  const { matrix, payload } = encodeText(recipe.content.value, recipe.encoding, recipe.protection.quietZone);
  return { matrix, payload, artwork: makeArtwork(matrix, recipe) };
}

export function renderStyleThumbnail(style: StyleRef, size = qrMinPixels) {
  return serializeArtwork(buildQrDesign(createStyleSample(readStyle(style).id)).artwork, size);
}

export function layoutArtwork(artwork: Artwork, size: number) {
  if (!Number.isInteger(size) || size < qrMinPixels || size > qrMaxPixels) throw new QrOutputError('size');
  const total = artwork.matrixSize + 2 * artwork.quietZone;
  const minimum = total * 2;
  if (size < minimum) throw new QrOutputError('density', minimum);
  const modulePixels = Math.floor(size / total);
  const quietStart = Math.floor((size - total * modulePixels) / 2);
  return { modulePixels, quietStart, matrixStart: quietStart + artwork.quietZone * modulePixels };
}

function renderPrimitive(shape: Primitive, originX: number, originY: number, scale: number, attributes = '') {
  const number = (value: number) => {
    if (!Number.isFinite(value) || value < 0 || value > qrMaxPixels) throw new QrOutputError('unsafeCoverage');
    return +value.toFixed(3);
  };
  const length = (value: number) => number(value * scale);
  const px = (value: number) => number(originX + value * scale);
  const py = (value: number) => number(originY + value * scale);
  if (shape.kind === 'circle') return `<circle cx="${px(shape.x)}" cy="${py(shape.y)}" r="${length(shape.radius)}"${attributes}/>`;
  if (shape.kind === 'polygon') {
    return `<polygon points="${shape.points.map(([x, y]) => `${px(x)},${py(y)}`).join(' ')}"${attributes}/>`;
  }
  const { x, y, width, height } = shape.box;
  if (shape.kind !== 'connected') {
    return `<rect x="${px(x)}" y="${py(y)}" width="${length(width)}" height="${length(height)}"${shape.kind === 'rounded' ? ` rx="${length(shape.radius)}"` : ''}${attributes}/>`;
  }
  const [tl, tr, br, bl] = shape.corners;
  const right = x + width;
  const bottom = y + height;
  // Zero-radius corners need no curve: this also bounds SVG size for dense symbols.
  const corner = (r: number, x1: number, y1: number, x2: number, y2: number) =>
    r ? `Q${px(x1)} ${py(y1)} ${px(x2)} ${py(y2)}` : '';
  return `<path d="M${px(x + tl)} ${py(y)}H${px(right - tr)}${corner(tr, right, y, right, y + tr)}V${py(bottom - br)}${corner(br, right, bottom, right - br, bottom)}H${px(x + bl)}${corner(bl, x, bottom, x, bottom - bl)}V${py(y + tl)}${corner(tl, x, y, x + tl, y)}Z"${attributes}/>`;
}

function checkFinderMarks(marks: readonly FinderMark[]) {
  if (marks.length === 0 || marks.length > 25 || !marks.every(isBoundedFinderMark)) {
    throw new QrOutputError('unsafeCoverage');
  }
}

function renderFinderMarks(marks: readonly FinderMark[], ink: HexColor, paper: HexColor, x: number, y: number, scale: number) {
  const pixels = (value: number) => +(value * scale).toFixed(3);
  return marks.map(mark => {
    let attributes = mark.fill === 'paper' ? ` fill="${paper}"` : mark.fill === 'none' ? ' fill="none"' : '';
    if (mark.stroke) {
      attributes += ` stroke="${ink}" stroke-width="${pixels(mark.stroke.width)}"`;
      if (mark.stroke.dash) attributes += ` stroke-dasharray="${mark.stroke.dash.map(pixels).join(' ')}"`;
    }
    if (mark.opacity !== undefined && mark.opacity < 1) attributes += ` opacity="${+mark.opacity.toFixed(6)}"`;
    return renderPrimitive(mark.shape, x, y, scale, attributes);
  }).join('');
}

function svgImage(size: number, light: HexColor, content: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" fill="${readColor(light)}"/>${content}</svg>`;
}

export function renderFinderThumbnail(id: FinderId) {
  const marks = finderRegistry[id].thumbnail();
  checkFinderMarks(marks);
  const ink = '#000000';
  const paper = '#ffffff';
  return svgImage(64, paper, `<g fill="${ink}">${renderFinderMarks(marks, ink, paper, 4, 4, 8)}</g>`);
}

export function serializeArtwork(artwork: Artwork, size: number) {
  const { matrixStart, modulePixels } = layoutArtwork(artwork, size);
  const runPath = (rects: readonly ModuleRect[]) => rects.map(({ row, col, width, height }) => {
    if (![row, col, width, height].every(Number.isInteger) || row < 0 || col < 0 || width < 1 || height < 1 ||
        row + height > artwork.matrixSize || col + width > artwork.matrixSize) throw new QrOutputError('unsafeCoverage');
    const x = matrixStart + col * modulePixels;
    const y = matrixStart + row * modulePixels;
    return `M${x} ${y}h${width * modulePixels}v${height * modulePixels}h-${width * modulePixels}z`;
  }).join('');
  const paths = artwork.layers.map(layer => {
    const path = runPath(layer.rects);
    return path && `<path fill="${readColor(layer.fill)}" d="${path}"/>`;
  }).join('');
  let definitions = '';
  let body = '';
  if (artwork.creative) {
    const { shapes, opacity, paint, clip } = artwork.creative;
    if (shapes.length + (clip?.length ?? 0) > 2 * maxPrimitives) throw new QrOutputError('complexity');
    const { fill, definition } = serializePaint(paint, matrixStart, artwork.matrixSize * modulePixels);
    const clipping = clip ? `<clipPath id="${bodyClipId}"><path d="${runPath(clip)}"/></clipPath>` : '';
    if (definition || clipping) definitions = `<defs>${definition}${clipping}</defs>`;
    const mask = clip ? ` clip-path="url(#${bodyClipId})"` : '';
    body = `<g fill="${fill}" opacity="${+opacity.toFixed(6)}"${mask}>${shapes.map(({ shape }) => renderPrimitive(shape, matrixStart, matrixStart, modulePixels)).join('')}</g>`;
  }
  let finders = '';
  if (artwork.finders) {
    const { marks } = artwork.finders;
    const ink = readColor(artwork.finders.ink);
    const paper = readColor(artwork.light);
    const origins = finderOrigins(artwork.matrixSize);
    checkFinderMarks(marks);
    const edge = finderSide * modulePixels;
    // Integer viewport clipping also stops anti-alias fringes at exact outer edges.
    finders = `<g fill="${ink}">${origins.map(([row, col]) => {
      const x = matrixStart + col * modulePixels;
      const y = matrixStart + row * modulePixels;
      return `<svg x="${x}" y="${y}" width="${edge}" height="${edge}" overflow="hidden">${renderFinderMarks(marks, ink, paper, 0, 0, modulePixels)}</svg>`;
    }).join('')}</g>`;
  }
  // All serialized tokens are ASCII. Length therefore matches UTF-8 byte count.
  const svg = svgImage(size, artwork.light, `${definitions}${body}<g shape-rendering="crispEdges">${paths}</g>${finders}`);
  if (svg.length > maxSvgBytes) throw new QrOutputError('complexity');
  return svg;
}
