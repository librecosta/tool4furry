import { layoutQrPhoto, qrPhotoHrefPrefix, qrPhotoMaxEdge, qrPhotoMaxHrefLength, type QrBackground, type QrPhotoResource } from '../background';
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
import { bodyClipId, bodyPaintId, bodyPatternId, finderMaskId, finderPaintId, readColor, serializePaint, type HexColor, type Paint } from './paint';

export const qrMinPixels = 128;
export const qrMaxPixels = 2400;
const maxPrimitives = 177 * 177;
export const maxSvgBytes = 2 * 1024 * 1024;
export const maxHalftoneSvgBytes = 8 * 1024 * 1024;
export const maxArtworkSvgBytes = maxHalftoneSvgBytes + qrPhotoMaxHrefLength + 256;

export class QrOutputError extends Error {
  constructor(readonly code: 'size' | 'complexity' | 'unsafeCoverage' | 'scanFailed' | 'deliveryFailed' | 'stale' | 'imageSource') {
    super(code);
    this.name = 'QrOutputError';
  }
}

type Layer = Readonly<{ fill: HexColor; rects: readonly ModuleRect[]; paper?: true; paint?: Paint }>;
type CreativeLayer = Readonly<{
  shapes: readonly ModulePrimitive[];
  paint: Paint;
  opacity: number;
  clip: readonly ModuleRect[] | undefined;
}>;
type MarkLayer = Readonly<{ marks: readonly BodyMark[]; paint: Paint; opacity: number; clip: readonly ModuleRect[] }>;
type HalftoneLayer = HalftoneScene & Readonly<{ paint: Paint }>;
type FinderLayer = Readonly<{
  ink: HexColor;
  paint: Paint;
  marks: readonly FinderMark[];
}>;
export type Artwork = Readonly<{
  matrixSize: number;
  quietZone: number;
  light: HexColor;
  background: QrBackground;
  photo?: QrPhotoResource;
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

function markLayer(matrix: CreativeMatrix, marks: readonly BodyMark[], paint: Paint, opacity: number, includes: ModuleFilter): MarkLayer {
  if (marks.length > maxPrimitives) throw new QrOutputError('complexity');
  for (const { shape } of marks) {
    const { x, y, width, height } = primitiveBounds(shape);
    if (![x, y, width, height].every(Number.isFinite) || Math.min(width, height) <= 0 ||
        Math.min(x, y) < -1 || x + width > matrix.size + 1 || y + height > matrix.size + 1) {
      throw new QrOutputError('unsafeCoverage');
    }
  }
  return { marks, paint, opacity, clip: [...rowRects(matrix.size, (row, col) => includes(matrix.kinds[row * matrix.size + col]))] };
}

function makeArtwork(matrix: CreativeMatrix, recipe: CreativeQrRecipe, field?: ImageField, photo?: QrPhotoResource): Artwork {
  const { light, body, finder, syncFinder } = recipe.appearance;
  const finderPaint = syncFinder || (body.kind !== 'solid' && body.space === 'whole') ? body : finder;
  const settings = recipe.body;
  const standard = settings.engine === 'module' && settings.strategy === 'grid';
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
        layers.push({ fill: solidInk, rects: data, ...(body.kind !== 'solid' && { paint: body }) });
        functionalInk = solidInk;
      } else {
        const shapes = [...engineRegistry.module.generateShapes(matrix, settings, recipe.seed, includes)];
        creative = { shapes, paint: body, opacity: recipe.appearance.opacity, clip: protectCreative(matrix, shapes, includes) };
      }
      break;
    case 'line':
      multiModule = markLayer(matrix, engineRegistry.line.generate(matrix, settings, recipe.seed, includes), body, recipe.appearance.opacity, includes);
      break;
    case 'composition':
      multiModule = markLayer(matrix, engineRegistry.composition.generate(matrix, settings, recipe.seed, includes), body, 1, includes);
      break;
    case 'halftone': {
      if (settings.source.kind !== 'mountains' && !field) throw new QrOutputError('imageSource');
      const scene = engineRegistry.halftone.generate(matrix, settings, recipe.seed, field, includes);
      halftoneElements = validateHalftone(scene, matrix, includes);
      halftone = { ...scene, paint: body };
      break;
    }
  }

  const functions = (dark: boolean) => [...rowRects(matrix.size, (row, col) => {
    const index = row * matrix.size + col;
    const kind = matrix.kinds[index];
    return kind !== ModuleKind.Finder && !includes(kind) && (matrix.cells[index] === 1) === dark;
  })];

  layers.push({ fill: light, rects: functions(false), paper: true }, { fill: functionalInk, rects: functions(true) });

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
    if (finderPaint.kind === 'solid') layers.push({ fill: light, rects: lightFinder, paper: true }, { fill: finderPaint.color, rects: darkFinder });
  }
  if (recipe.finder.id !== 'standard-square' || finderPaint.kind !== 'solid') {
    const marks = finderRegistry[recipe.finder.id].generate(recipe.finder);
    checkFinderMarks(marks);
    finders = { ink: finderPaint.kind === 'solid' ? finderPaint.color : finderPaint.from, paint: finderPaint, marks };
  }
  const primitiveCount = layers.reduce((total, layer) => total + layer.rects.length, 0) +
    (creative?.shapes.length ?? 0) + (multiModule?.marks.length ?? 0) + (finders ? finders.marks.length * origins.length : 0);
  if (primitiveCount > maxPrimitives) throw new QrOutputError('complexity');
  return { matrixSize: matrix.size, quietZone: matrix.quietZone, light, background: recipe.background, photo,
    layers, creative, multiModule, halftone, finders, primitiveCount: primitiveCount + halftoneElements };
}

export function prepareQrDesign(input: CreativeQrRecipe) {
  const recipe = validateCreativeRecipe(input);
  return { recipe, ...encodeText(recipe.content.value, recipe.encoding, recipe.protection.quietZone) };
}

export function composeQrDesign({ recipe, matrix, payload }: ReturnType<typeof prepareQrDesign>, field?: ImageField, photo?: QrPhotoResource) {
  return { matrix, payload, artwork: makeArtwork(matrix, recipe, field, photo) };
}

export function buildQrDesign(input: CreativeQrRecipe, field?: ImageField, photo?: QrPhotoResource) {
  return composeQrDesign(prepareQrDesign(input), field, photo);
}

export function renderStyleThumbnail(style: StyleRef, size = qrMinPixels) {
  return serializeArtwork(buildQrDesign(createStyleSample(readStyle(style).id)).artwork, size, { onlyQr: true });
}

export function layoutArtwork(artwork: Artwork, size: number, fitSymbol = false) {
  if (!Number.isInteger(size) || size < qrMinPixels || size > qrMaxPixels) throw new QrOutputError('size');
  const total = artwork.matrixSize + 2 * artwork.quietZone;
  // Keep modules pixel-aligned in drawing space even when the exported image is smaller.
  // Embedded artwork can fill an exact tile, including its quiet zone, regardless of QR version.
  const drawingSize = fitSymbol
    ? Math.min(Math.max(2, Math.ceil(size / total)), Math.floor(qrMaxPixels / total)) * total
    : Math.max(size, total * 2);
  const modulePixels = Math.floor(drawingSize / total);
  const quietStart = Math.floor((drawingSize - total * modulePixels) / 2);
  return { drawingSize, modulePixels, quietStart, matrixStart: quietStart + artwork.quietZone * modulePixels };
}

function renderPrimitive(shape: Primitive, originX: number, originY: number, scale: number, attributes = '', lineInk?: string) {
  const number = (value: number) => {
    if (!Number.isFinite(value) || value < 0 || value > qrMaxPixels) throw new QrOutputError('unsafeCoverage');
    return +value.toFixed(3);
  };
  const length = (value: number) => number(value * scale);
  const px = (value: number) => number(originX + value * scale);
  const py = (value: number) => number(originY + value * scale);
  if (shape.kind === 'line') {
    if (!lineInk) {
      // Stroke gradients in objectBoundingBox coordinates disappear on horizontal
      // and vertical SVG lines. A filled capsule has the real stroke bounds.
      const [x, y] = shape.from;
      const [endX, endY] = shape.to;
      const radius = shape.width / 2;
      const distance = Math.hypot(endX - x, endY - y);
      if (distance === 0) return `<circle cx="${px(x)}" cy="${py(y)}" r="${length(radius)}"${attributes}/>`;
      const dx = -(endY - y) * radius / distance;
      const dy = (endX - x) * radius / distance;
      const arc = `A${length(radius)} ${length(radius)} 0 0 0 `;
      return `<path d="M${px(x + dx)} ${py(y + dy)}L${px(endX + dx)} ${py(endY + dy)}${arc}${px(endX - dx)} ${py(endY - dy)}L${px(x - dx)} ${py(y - dy)}${arc}${px(x + dx)} ${py(y + dy)}Z"${attributes}/>`;
    }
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

function renderFinderMarks(marks: readonly FinderMark[], ink: string, paper: string, x: number, y: number, scale: number) {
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

function svgImage(size: number, light: HexColor | undefined, content: string, drawingSize = size, clipToCanvas = false) {
  const background = light ? `<rect width="${drawingSize}" height="${drawingSize}" fill="${readColor(light)}"/>` : '';
  const overflow = clipToCanvas ? ' overflow="hidden"' : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${drawingSize} ${drawingSize}"${overflow}>${background}${content}</svg>`;
}

export function renderFinderThumbnail(id: FinderId) {
  const marks = finderRegistry[id].thumbnail();
  checkFinderMarks(marks);
  const ink = '#000000';
  const paper = '#ffffff';
  return svgImage(64, paper, `<g fill="${ink}">${renderFinderMarks(marks, ink, paper, 11, 11, 6)}</g>`);
}

function serializeHalftone(layer: HalftoneLayer, side: number, matrixStart: number, scale: number, fill: string) {
  const path = (grid: Uint8Array, width: string) => {
    const parts: string[] = [];
    for (let y = 0; y < side; y++) {
      for (let x = 0; x < side; x++) {
        if (grid[y * side + x]) parts.push(`M${x} ${y}h${width}v${width}h-${width}z`);
      }
    }
    return parts.join('');
  };
  return `<g fill="${fill}" transform="translate(${matrixStart} ${matrixStart}) scale(${+(scale / 3).toFixed(9)})"><path d="${path(layer.dots, '0.88')}"/><path d="${path(layer.centers, '1.02')}"/></g>`;
}

export function readEmbeddedPhoto(href: string) {
  if (href.length > qrPhotoMaxHrefLength || !href.startsWith(qrPhotoHrefPrefix)) return null;
  const content = href.slice(qrPhotoHrefPrefix.length);
  // Validate the bounded, re-encoded PNG payload before interpolating it into XML.
  const encoded = content.replace(/={1,2}$/, '');
  if (!content.startsWith('iVBORw0KGgoAAAANSUhEUg') || content.length % 4 !== 0 || /[^A-Za-z0-9+/]/.test(encoded)) return null;
  const bytes = atob(content.slice(0, 32));
  const edge = (offset: number) => bytes.charCodeAt(offset) * 16777216 + bytes.charCodeAt(offset + 1) * 65536 +
    bytes.charCodeAt(offset + 2) * 256 + bytes.charCodeAt(offset + 3);
  const width = edge(16);
  const height = edge(20);
  return width >= 1 && height >= 1 && width <= qrPhotoMaxEdge && height <= qrPhotoMaxEdge ? { width, height } : null;
}

function serializePhoto(artwork: Artwork, size: number) {
  const { photo, background } = artwork;
  const placement = background.photo;
  if (!photo || !placement || placement.opacity === 0) return '';
  const image = readEmbeddedPhoto(photo.href);
  if (!image || image.width !== photo.width || image.height !== photo.height) throw new QrOutputError('imageSource');
  const { x, y, width, height } = layoutQrPhoto(image, placement, size);
  return `<image x="${x}" y="${y}" width="${width}" height="${height}" opacity="${+placement.opacity.toFixed(6)}" preserveAspectRatio="none" href="${photo.href}"/>`;
}

function serializePattern(x: number, y: number, edge: number) {
  return `<pattern id="${bodyPatternId}" patternUnits="userSpaceOnUse" x="${x}" y="${y}" width="${edge}" height="${edge}"><rect width="${edge}" height="${edge}" fill="url(#${bodyPaintId})"/></pattern>`;
}

function serializeFinders(artwork: Artwork, matrixStart: number, modulePixels: number, revealPaper: boolean, definitions: string[]) {
  const finder = artwork.finders;
  if (!finder) return '';
  const { marks, paint } = finder;
  checkFinderMarks(marks);
  const edge = finderSide * modulePixels;
  const commonInk = readColor(finder.ink);
  const paper = readColor(artwork.light);
  const needsCutout = revealPaper && marks.some(mark => mark.fill === 'paper');
  const viewports = finderOrigins(artwork.matrixSize).map(([row, col], index) => {
    const x = matrixStart + col * modulePixels;
    const y = matrixStart + row * modulePixels;
    const frame = paint.kind !== 'solid' && paint.space === 'whole'
      ? { x: matrixStart - x, y: matrixStart - y, edge: artwork.matrixSize * modulePixels }
      : { x: 0, y: 0, edge };
    const { fill, definition } = serializePaint(paint, frame, finderPaintId(index));
    if (definition) definitions.push(definition);
    let shapes: string;
    if (needsCutout) {
      const id = finderMaskId(index);
      const stencil = renderFinderMarks(marks, '#ffffff', '#000000', 0, 0, modulePixels);
      definitions.push(`<mask id="${id}" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="0" y="0" width="${edge}" height="${edge}"><g fill="#ffffff">${stencil}</g></mask>`);
      shapes = `<rect x="0" y="0" width="${edge}" height="${edge}" mask="url(#${id})"/>`;
    } else {
      shapes = renderFinderMarks(marks, fill, paper, 0, 0, modulePixels);
    }
    const localFill = definition ? ` fill="${fill}"` : '';
    // A local viewport clips strokes to the actual 7 × 7 finder region.
    return `<svg x="${x}" y="${y}" width="${edge}" height="${edge}" overflow="hidden"${localFill}>${shapes}</svg>`;
  });
  return `<g fill="${commonInk}">${viewports.join('')}</g>`;
}

export function serializeArtwork(artwork: Artwork, size: number,
  { onlyQr = false, fitSymbol = false }: { onlyQr?: boolean; fitSymbol?: boolean } = {}) {
  const { drawingSize, matrixStart, modulePixels } = layoutArtwork(artwork, size, fitSymbol);
  const photo = onlyQr ? '' : serializePhoto(artwork, drawingSize);
  const light = onlyQr || artwork.background.base === 'transparent' ? undefined : artwork.light;
  const revealPaper = !light || Boolean(photo);
  const symbolFrame = { x: matrixStart, y: matrixStart, edge: artwork.matrixSize * modulePixels };
  const definitions: string[] = [];
  const runPath = (rects: readonly ModuleRect[]) => rects.map(({ row, col, width, height }) => {
    if (![row, col, width, height].every(Number.isInteger) || row < 0 || col < 0 || width < 1 || height < 1 ||
        row + height > artwork.matrixSize || col + width > artwork.matrixSize) throw new QrOutputError('unsafeCoverage');
    const x = matrixStart + col * modulePixels;
    const y = matrixStart + row * modulePixels;
    return `M${x} ${y}h${width * modulePixels}v${height * modulePixels}h-${width * modulePixels}z`;
  }).join('');
  const paths = artwork.layers.map(layer => {
    if (layer.paper && revealPaper) return '';
    const path = runPath(layer.rects);
    if (!path) return '';
    let fill: string = readColor(layer.fill);
    if (layer.paint && layer.paint.kind !== 'solid') {
      const primitive = layer.paint.space === 'primitive';
      const material = serializePaint(layer.paint, primitive ? undefined : symbolFrame);
      definitions.push(material.definition);
      if (primitive) definitions.push(serializePattern(matrixStart, matrixStart, modulePixels));
      fill = primitive ? `url(#${bodyPatternId})` : material.fill;
    }
    return `<path fill="${fill}" d="${path}"/>`;
  }).join('');
  let body = '';
  if (artwork.creative) {
    const { shapes, opacity, paint, clip } = artwork.creative;
    if (shapes.length + (clip?.length ?? 0) > 2 * maxPrimitives) throw new QrOutputError('complexity');
    const { fill, definition } = serializePaint(paint, paint.kind !== 'solid' && paint.space !== 'primitive' ? symbolFrame : undefined);
    const clipping = clip ? `<clipPath id="${bodyClipId}"><path d="${runPath(clip)}"/></clipPath>` : '';
    if (definition) definitions.push(definition);
    if (clipping) definitions.push(clipping);
    const mask = clip ? ` clip-path="url(#${bodyClipId})"` : '';
    const alpha = opacity < 1 ? ` opacity="${+opacity.toFixed(6)}"` : '';
    body = `<g fill="${fill}" opacity="1"${mask}>${shapes.map(({ shape }) => renderPrimitive(shape, matrixStart, matrixStart, modulePixels, alpha)).join('')}</g>`;
  }
  if (artwork.multiModule) {
    const { marks, paint, opacity, clip } = artwork.multiModule;
    const primitive = paint.kind !== 'solid' && paint.space === 'primitive';
    const { fill, definition } = serializePaint(paint, primitive ? undefined : symbolFrame);
    if (definition) definitions.push(definition);
    definitions.push(`<clipPath id="${bodyClipId}"><path d="${runPath(clip)}"/></clipPath>`);
    const contents = marks.map(({ shape, color, opacity: markOpacity }) => {
      const alpha = (markOpacity ?? 1) * opacity;
      if (!Number.isFinite(alpha) || alpha <= 0 || alpha > 1) throw new QrOutputError('unsafeCoverage');
      const ink = paint.kind === 'solid' && color ? readColor(color) : fill;
      const attributes = (shape.kind !== 'line' && ink !== fill ? ` fill="${ink}"` : '') +
        (alpha < 1 ? ` opacity="${+alpha.toFixed(6)}"` : '');
      return renderPrimitive(shape, matrixStart, matrixStart, modulePixels, attributes, primitive ? undefined : ink);
    }).join('');
    body = `<g fill="${fill}" opacity="1" clip-path="url(#${bodyClipId})">${contents}</g>`;
  }
  if (artwork.halftone) {
    const side = artwork.matrixSize * 3;
    const { paint } = artwork.halftone;
    const primitive = paint.kind !== 'solid' && paint.space === 'primitive';
    // The halftone group carries a transform so its gradient frame uses subgrid
    // units. Mapping it back to root pixels matches the Finder frame.
    const { fill, definition } = serializePaint(paint, primitive ? undefined : { x: 0, y: 0, edge: side });
    if (definition) definitions.push(definition);
    if (primitive) definitions.push(serializePattern(0, 0, 1));
    body = serializeHalftone(artwork.halftone, side, matrixStart, modulePixels, primitive ? `url(#${bodyPatternId})` : fill);
  }
  const finders = serializeFinders(artwork, matrixStart, modulePixels, revealPaper, definitions);
  const defs = definitions.length ? `<defs>${definitions.join('')}</defs>` : '';
  // All serialized tokens are ASCII. Length therefore matches UTF-8 byte count.
  const svg = svgImage(size, light, `${defs}${photo}${body}<g shape-rendering="crispEdges">${paths}</g>${finders}`, drawingSize, Boolean(photo));
  if (svg.length - photo.length > (artwork.halftone ? maxHalftoneSvgBytes : maxSvgBytes) || svg.length > maxArtworkSvgBytes) {
    throw new QrOutputError('complexity');
  }
  return svg;
}
