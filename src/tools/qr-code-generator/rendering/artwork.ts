import { finderRegistry, standardFinderRuns, type FinderId } from '../finders/catalog';
import { finderSide, isBoundedFinderMark, type FinderMark } from '../finders/geometry';
import { engineRegistry } from '../engines/catalog';
import type { HalftoneScene, ImageField } from '../engines/halftone/index';
import { finderOrigins, ModuleKind } from '../matrix/classification';
import { encodeText, type CreativeMatrix } from '../matrix/creative-matrix';
import type { ModuleFilter } from '../matrix/topology';
import { createStyleSample, validateCreativeRecipe, type CreativeQrRecipe } from '../recipe/creative';
import { readStyle, type StyleRef } from '../styles/catalog';
import { coversModuleCenter, primitiveBounds, rowRects, type BodyMark, type ModulePrimitive, type ModuleRect, type Primitive } from './geometry';
import { bodyClipId, lightness, paintColors, readColor, serializePaint, type HexColor, type Paint } from './paint';

export const qrMinPixels = 128;
export const qrMaxPixels = 2400;
const maxPrimitives = 177 * 177;
export const maxSvgBytes = 2 * 1024 * 1024;
export const maxHalftoneSvgBytes = 8 * 1024 * 1024;

export class QrOutputError extends Error {
  constructor(readonly code: 'size' | 'density' | 'complexity' | 'unsafeCoverage' | 'scanFailed' | 'deliveryFailed' | 'stale' | 'imageSource',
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
type MarkLayer = Readonly<{ marks: readonly BodyMark[]; ink: HexColor; opacity: number; clip: readonly ModuleRect[] }>;
type HalftoneLayer = HalftoneScene & Readonly<{ ink: HexColor }>;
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
  multiModule?: MarkLayer;
  halftone?: HalftoneLayer;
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

function protectCreative(matrix: CreativeMatrix, shapes: readonly ModulePrimitive[], includes: ModuleFilter) {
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
    if (centers[index] || !includes(kinds[index]) || cells[index] !== 1 ||
        ![box.x, box.y, right, bottom].every(Number.isFinite) || box.x < col - 0.3 || box.y < row - 0.3 ||
        right > col + 1.3 || bottom > row + 1.3 || !coversModuleCenter(primitive, box)) {
      throw new QrOutputError('unsafeCoverage');
    }
    centers[index] = 1;
    const epsilon = 1e-9;
    overflow ||= box.x < col - epsilon || box.y < row - epsilon || right > col + 1 + epsilon || bottom > row + 1 + epsilon;
  }
  if (cells.some((cell, index) => cell === 1 && includes(kinds[index]) && centers[index] !== 1)) {
    throw new QrOutputError('unsafeCoverage');
  }
  // Reference shapes can extend into neighboring artistic cells. Finder areas,
  // separators and independently selected standard patterns are never drawable.
  return overflow ? [...rowRects(size, (row, col) => includes(kinds[row * size + col]))] : undefined;
}

function validateHalftone(scene: HalftoneScene, matrix: CreativeMatrix, includes: ModuleFilter) {
  const side = matrix.size * 3;
  if (scene.dots.length !== side * side || scene.centers.length !== side * side) throw new QrOutputError('unsafeCoverage');
  let count = 0;
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      const index = y * side + x;
      const cell = Math.floor(y / 3) * matrix.size + Math.floor(x / 3);
      const allowed = includes(matrix.kinds[cell]);
      const center = x % 3 === 1 && y % 3 === 1;
      if (scene.centers[index] !== Number(allowed && center && matrix.cells[cell] === 1) ||
          (scene.dots[index] !== 0 && (scene.dots[index] !== 1 || center || !allowed))) {
        throw new QrOutputError('unsafeCoverage');
      }
      count += scene.centers[index] + scene.dots[index];
    }
  }
  return count;
}

function markLayer(matrix: CreativeMatrix, marks: readonly BodyMark[], ink: HexColor, opacity: number, includes: ModuleFilter): MarkLayer {
  if (marks.length > maxPrimitives) throw new QrOutputError('complexity');
  for (const { shape } of marks) {
    const { x, y, width, height } = primitiveBounds(shape);
    if (![x, y, width, height].every(Number.isFinite) || Math.min(width, height) <= 0 ||
        Math.min(x, y) < -1 || x + width > matrix.size + 1 || y + height > matrix.size + 1) {
      throw new QrOutputError('unsafeCoverage');
    }
  }
  return { marks, ink, opacity, clip: [...rowRects(matrix.size, (row, col) => includes(matrix.kinds[row * matrix.size + col]))] };
}

function makeArtwork(matrix: CreativeMatrix, recipe: CreativeQrRecipe, field?: ImageField): Artwork {
  const { light, body, finder } = recipe.appearance;
  const settings = recipe.body;
  const standard = settings.engine === 'module' && settings.strategy === 'grid';
  const background = lightness(light);
  if (background < 128 || (standard && (paintColors(body).some(color => lightness(color) >= background) || lightness(finder) >= background))) {
    throw new QrOutputError('unsafeCoverage');
  }
  const includes: ModuleFilter = kind => {
    if (standard || kind === ModuleKind.Data) return kind === ModuleKind.Data;
    if (kind === ModuleKind.Timing) return recipe.protection.timing === 'artistic';
    if (kind === ModuleKind.Alignment) return recipe.protection.alignment === 'artistic';
    return kind !== ModuleKind.Finder && kind !== ModuleKind.FinderSeparator;
  };
  const layers: Layer[] = [];
  let creative: CreativeLayer | undefined;
  let multiModule: MarkLayer | undefined;
  let halftone: HalftoneLayer | undefined;
  let halftoneElements = 0;
  let functionalInk: HexColor = '#000000';
  const solidInk = body.kind === 'solid' ? body.color : '#000000';

  switch (settings.engine) {
    case 'module':
      if (settings.strategy === 'grid') {
        const data = [...engineRegistry.module.generateGrid(matrix)];
        requireCoverage(matrix, data, ModuleKind.Data, true);
        layers.push({ fill: solidInk, rects: data });
        functionalInk = solidInk;
      } else {
        const shapes = [...engineRegistry.module.generateShapes(matrix, settings, recipe.seed, includes)];
        creative = { shapes, paint: body, opacity: recipe.appearance.opacity, clip: protectCreative(matrix, shapes, includes) };
      }
      break;
    case 'line':
      multiModule = markLayer(matrix, engineRegistry.line.generate(matrix, settings, recipe.seed, includes), solidInk, recipe.appearance.opacity, includes);
      break;
    case 'composition':
      multiModule = markLayer(matrix, engineRegistry.composition.generate(matrix, settings, recipe.seed, includes), solidInk, 1, includes);
      break;
    case 'halftone': {
      if (settings.source.kind !== 'mountains' && !field) throw new QrOutputError('imageSource');
      const scene = engineRegistry.halftone.generate(matrix, settings, recipe.seed, field, includes);
      halftoneElements = validateHalftone(scene, matrix, includes);
      halftone = { ...scene, ink: solidInk };
      break;
    }
  }

  const functions = (dark: boolean) => [...rowRects(matrix.size, (row, col) => {
    const index = row * matrix.size + col;
    const kind = matrix.kinds[index];
    return kind !== ModuleKind.Finder && !includes(kind) && (matrix.cells[index] === 1) === dark;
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
    (creative?.shapes.length ?? 0) + (multiModule?.marks.length ?? 0) + (finders ? finders.marks.length * origins.length : 0);
  if (primitiveCount > maxPrimitives) throw new QrOutputError('complexity');
  return { matrixSize: matrix.size, quietZone: matrix.quietZone, light, layers, creative, multiModule, halftone, finders, primitiveCount: primitiveCount + halftoneElements };
}

export function prepareQrDesign(input: CreativeQrRecipe) {
  const recipe = validateCreativeRecipe(input);
  return { recipe, ...encodeText(recipe.content.value, recipe.encoding, recipe.protection.quietZone) };
}

export function composeQrDesign({ recipe, matrix, payload }: ReturnType<typeof prepareQrDesign>, field?: ImageField) {
  return { matrix, payload, artwork: makeArtwork(matrix, recipe, field) };
}

export function buildQrDesign(input: CreativeQrRecipe, field?: ImageField) {
  return composeQrDesign(prepareQrDesign(input), field);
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

function renderPrimitive(shape: Primitive, originX: number, originY: number, scale: number, attributes = '', lineInk?: HexColor) {
  const number = (value: number) => {
    if (!Number.isFinite(value) || value < 0 || value > qrMaxPixels) throw new QrOutputError('unsafeCoverage');
    return +value.toFixed(3);
  };
  const length = (value: number) => number(value * scale);
  const px = (value: number) => number(originX + value * scale);
  const py = (value: number) => number(originY + value * scale);
  if (shape.kind === 'line') {
    if (!lineInk) throw new QrOutputError('unsafeCoverage');
    return `<line x1="${px(shape.from[0])}" y1="${py(shape.from[1])}" x2="${px(shape.to[0])}" y2="${py(shape.to[1])}" stroke="${lineInk}" stroke-width="${length(shape.width)}" stroke-linecap="round"${attributes}/>`;
  }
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
  return svgImage(64, paper, `<g fill="${ink}">${renderFinderMarks(marks, ink, paper, 11, 11, 6)}</g>`);
}

function serializeHalftone(layer: HalftoneLayer, side: number, matrixStart: number, scale: number) {
  const path = (grid: Uint8Array, width: string) => {
    const parts: string[] = [];
    for (let y = 0; y < side; y++) {
      for (let x = 0; x < side; x++) {
        if (grid[y * side + x]) parts.push(`M${x} ${y}h${width}v${width}h-${width}z`);
      }
    }
    return parts.join('');
  };
  return `<g fill="${readColor(layer.ink)}" transform="translate(${matrixStart} ${matrixStart}) scale(${+(scale / 3).toFixed(9)})"><path d="${path(layer.dots, '0.88')}"/><path d="${path(layer.centers, '1.02')}"/></g>`;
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
    const alpha = opacity < 1 ? ` opacity="${+opacity.toFixed(6)}"` : '';
    body = `<g fill="${fill}" opacity="1"${mask}>${shapes.map(({ shape }) => renderPrimitive(shape, matrixStart, matrixStart, modulePixels, alpha)).join('')}</g>`;
  }
  if (artwork.multiModule) {
    const { marks, ink, opacity, clip } = artwork.multiModule;
    definitions = `<defs><clipPath id="${bodyClipId}"><path d="${runPath(clip)}"/></clipPath></defs>`;
    const contents = marks.map(({ shape, color, opacity: markOpacity }) => {
      const alpha = (markOpacity ?? 1) * opacity;
      if (!Number.isFinite(alpha) || alpha <= 0 || alpha > 1) throw new QrOutputError('unsafeCoverage');
      const paint = readColor(color ?? ink);
      const attributes = (shape.kind !== 'line' && color ? ` fill="${paint}"` : '') +
        (alpha < 1 ? ` opacity="${+alpha.toFixed(6)}"` : '');
      return renderPrimitive(shape, matrixStart, matrixStart, modulePixels, attributes, paint);
    }).join('');
    body = `<g fill="${readColor(ink)}" opacity="1" clip-path="url(#${bodyClipId})">${contents}</g>`;
  }
  if (artwork.halftone) body = serializeHalftone(artwork.halftone, artwork.matrixSize * 3, matrixStart, modulePixels);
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
  if (svg.length > (artwork.halftone ? maxHalftoneSvgBytes : maxSvgBytes)) throw new QrOutputError('complexity');
  return svg;
}
