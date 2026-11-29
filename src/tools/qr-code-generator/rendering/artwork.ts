import { finderRegistry } from '../finders/standard';
import { engineRegistry } from '../engines/module';
import { finderOrigins, ModuleKind } from '../matrix/classification';
import { encodeText, type CreativeMatrix } from '../matrix/creative-matrix';
import { applyStyle, createStandardRecipe, validateCreativeRecipe, type CreativeQrRecipeV1 } from '../recipe/creative';
import { styleRegistry, type StandardStyle } from '../styles/standard';
import { rowRects, type ModuleRect } from './geometry';
import { lightness, readColor, type HexColor } from './paint';

export const qrMinPixels = 128;
export const qrMaxPixels = 2048;
const maxRects = 177 * 177;
export const maxSvgBytes = 2 * 1024 * 1024;

export class QrOutputError extends Error {
  constructor(readonly code: 'size' | 'density' | 'complexity' | 'unsafeCoverage' | 'scanFailed' | 'deliveryFailed' | 'stale',
    readonly minimum?: number) {
    super(code);
    this.name = 'QrOutputError';
  }
}

type Layer = Readonly<{ fill: HexColor; rects: readonly ModuleRect[] }>;
export type Artwork = Readonly<{
  matrixSize: number;
  quietZone: number;
  light: HexColor;
  layers: readonly Layer[];
  rectCount: number;
}>;
export type QrDesign = ReturnType<typeof buildQrDesign>;

function requireCoverage(matrix: CreativeMatrix, rects: readonly ModuleRect[], kind: ModuleKind, dark: boolean) {
  const { size, cells, kinds } = matrix;
  if (rects.length > maxRects) throw new QrOutputError('complexity');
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

function makeArtwork(matrix: CreativeMatrix, recipe: CreativeQrRecipeV1): Artwork {
  const { light, body, finder } = recipe.appearance;
  const background = lightness(light);
  if (background < 128 || lightness(body.color) >= background || lightness(finder) >= background) {
    throw new QrOutputError('unsafeCoverage');
  }
  const data = [...engineRegistry[recipe.body.engine].generate(matrix)];
  requireCoverage(matrix, data, ModuleKind.Data, true);

  const functions = (dark: boolean) => [...rowRects(matrix.size, (row, col) => {
    const index = row * matrix.size + col;
    return matrix.kinds[index] !== ModuleKind.Finder && matrix.kinds[index] !== ModuleKind.Data &&
      (matrix.cells[index] === 1) === dark;
  })];

  const generate = finderRegistry[recipe.finder.id].generate;
  const local = generate();
  const origins = finderOrigins(matrix.size);
  const place = (rects: Iterable<ModuleRect>) => [...rects].flatMap(rect => origins.map(([row, col]) => ({
    ...rect, row: row + rect.row, col: col + rect.col,
  })));
  const darkFinder = place(local.dark);
  const lightFinder = place(local.light);
  requireCoverage(matrix, darkFinder, ModuleKind.Finder, true);
  requireCoverage(matrix, lightFinder, ModuleKind.Finder, false);

  const layers: Layer[] = [
    { fill: body.color, rects: data },
    { fill: light, rects: functions(false) },
    { fill: body.color, rects: functions(true) },
    { fill: light, rects: lightFinder },
    { fill: finder, rects: darkFinder },
  ];
  const rectCount = layers.reduce((total, layer) => total + layer.rects.length, 0);
  if (rectCount > maxRects) throw new QrOutputError('complexity');
  return { matrixSize: matrix.size, quietZone: matrix.quietZone, light, layers, rectCount };
}

export function buildQrDesign(input: CreativeQrRecipeV1) {
  const recipe = validateCreativeRecipe(input);
  const { matrix, payload } = encodeText(recipe.content.value, recipe.encoding, recipe.protection.quietZone);
  return { matrix, payload, artwork: makeArtwork(matrix, recipe) };
}

export function renderStyleThumbnail(style: StandardStyle, size = qrMinPixels) {
  const { sample } = styleRegistry[style.id];
  const recipe = applyStyle(createStandardRecipe(sample), style);
  return serializeArtwork(buildQrDesign(recipe).artwork, size);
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

export function serializeArtwork(artwork: Artwork, size: number) {
  const { matrixStart, modulePixels } = layoutArtwork(artwork, size);
  let count = 0;
  const paths = artwork.layers.map(layer => {
    count += layer.rects.length;
    if (count > maxRects) throw new QrOutputError('complexity');
    const path = layer.rects.map(({ row, col, width, height }) => {
      if (![row, col, width, height].every(Number.isInteger) || row < 0 || col < 0 || width < 1 || height < 1 ||
          row + height > artwork.matrixSize || col + width > artwork.matrixSize) throw new QrOutputError('unsafeCoverage');
      const x = matrixStart + col * modulePixels;
      const y = matrixStart + row * modulePixels;
      return `M${x} ${y}h${width * modulePixels}v${height * modulePixels}h-${width * modulePixels}z`;
    }).join('');
    return path && `<path fill="${readColor(layer.fill)}" d="${path}"/>`;
  }).join('');
  // All serialized tokens are ASCII. Length therefore matches UTF-8 byte count.
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" fill="${readColor(artwork.light)}"/><g shape-rendering="crispEdges">${paths}</g></svg>`;
  if (svg.length > maxSvgBytes) throw new QrOutputError('complexity');
  return svg;
}
