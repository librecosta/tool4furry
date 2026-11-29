import { ModuleKind } from '../../matrix/classification';
import type { CreativeMatrix } from '../../matrix/creative-matrix';
import { QrRecipeError, readFields, readNumber, readTag } from '../../recipe/fields';
import { sampleCoordinate } from '../seed';

const revision = 1;
export const halftoneSubdivisions = 3;
export const halftoneLimits = {
  zoom: [1, 4],
  offset: [-1, 1],
  tone: [-1, 1],
} as const;

export type HalftoneSource = Readonly<
  { kind: 'mountains' } | { kind: 'asset'; id: string; revision: number } | { kind: 'local' }
>;
export type HalftoneBody = Readonly<{
  engine: 'halftone';
  revision: typeof revision;
  source: HalftoneSource;
  fit: 'cover' | 'contain';
  zoom: number;
  x: number;
  y: number;
  contrast: number;
  brightness: number;
  timing: boolean;
  alignment: boolean;
}>;
export type ImageField = Readonly<{ size: number; darkness: Float32Array }>;
export type HalftoneScene = Readonly<{ dots: Uint8Array; centers: Uint8Array }>;

function validateSource(value: unknown): HalftoneSource {
  const kind = readTag(value, 'kind');
  if (kind === 'mountains' || kind === 'local') {
    readFields(value, ['kind']);
    return { kind };
  }
  const { id, revision } = readFields(value, ['kind', 'id', 'revision']);
  if (kind !== 'asset' || typeof id !== 'string' || id.length > 80 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) ||
      typeof revision !== 'number' || !Number.isSafeInteger(revision) || revision < 1) {
    throw new QrRecipeError('parameters');
  }
  return { kind, id, revision };
}

function validate(value: unknown): HalftoneBody {
  const input = readFields(value, ['engine', 'revision', 'source', 'fit', 'zoom', 'x', 'y', 'contrast', 'brightness', 'timing', 'alignment']);
  const { engine, fit, timing, alignment } = input;
  if (engine !== 'halftone' || input.revision !== revision) throw new QrRecipeError('revision');
  if ((fit !== 'cover' && fit !== 'contain') || typeof timing !== 'boolean' || typeof alignment !== 'boolean') {
    throw new QrRecipeError('parameters');
  }
  return {
    engine, revision, fit, timing, alignment, source: validateSource(input.source),
    zoom: readNumber(input.zoom, ...halftoneLimits.zoom),
    x: readNumber(input.x, ...halftoneLimits.offset),
    y: readNumber(input.y, ...halftoneLimits.offset),
    contrast: readNumber(input.contrast, ...halftoneLimits.tone),
    brightness: readNumber(input.brightness, ...halftoneLimits.tone),
  };
}

const clampUnit = (value: number) => Math.max(0, Math.min(1, value));

/** Programmatic mountain, fog and sun from the Liubai QR C2 renderer. */
export function mountainDarkness(x: number, y: number, size: number) {
  const u = x / size;
  const v = y / size;
  let darkness = 0.025 + 0.025 * Math.sin(u * 12.5) + 0.014 * Math.cos(v * 18);
  const sunDistance = Math.hypot(u - 0.69, v - 0.29);
  if (sunDistance < 0.105) darkness = 0.88;
  else if (sunDistance < 0.15) darkness = 0.24;

  const ridge = 0.62 + 0.065 * Math.sin(u * 7.2 + 0.8) + 0.032 * Math.sin(u * 18.5 + 2.4);
  if (v > ridge) darkness = 0.46 + (v - ridge) / Math.max(0.01, 1 - ridge) * 0.3;
  if (v > ridge - 0.02 && v < ridge + 0.055) darkness = Math.min(darkness, 0.24);

  const front = 0.79 + 0.04 * Math.sin(u * 5.3 + 1.8) + 0.025 * Math.sin(u * 13.1);
  if (v > front) darkness = 0.82;
  return clampUnit(darkness);
}

function generate(matrix: CreativeMatrix, body: HalftoneBody, seed: number, field?: ImageField): HalftoneScene {
  const size = matrix.size * halftoneSubdivisions;
  if (body.source.kind === 'mountains') {
    if (field) throw new QrRecipeError('parameters');
  } else if (field?.size !== size || field.darkness.length !== size * size) {
    throw new QrRecipeError('parameters');
  }
  const dots = new Uint8Array(size * size);
  const centers = new Uint8Array(size * size);
  const slope = body.contrast + 1;
  const offset = body.brightness * 0.45;
  const mountainX = size * (body.zoom - 1) * (1 + body.x) / 2;
  const mountainY = size * (body.zoom - 1) * (1 + body.y) / 2;
  const half = (halftoneSubdivisions - 1) / 2;
  for (let row = 0; row < matrix.size; row++) {
    for (let col = 0; col < matrix.size; col++) {
      const cell = row * matrix.size + col;
      const kind = matrix.kinds[cell];
      if (kind !== ModuleKind.Data && !(kind === ModuleKind.Timing && body.timing) &&
          !(kind === ModuleKind.Alignment && body.alignment)) continue;
      const startY = row * halftoneSubdivisions;
      const startX = col * halftoneSubdivisions;
      for (let dy = 0; dy < halftoneSubdivisions; dy++) {
        for (let dx = 0; dx < halftoneSubdivisions; dx++) {
          const x = startX + dx;
          const y = startY + dy;
          const index = y * size + x;
          if (dx === half && dy === half) {
            centers[index] = matrix.cells[cell];
            continue;
          }
          const base = field ? field.darkness[index] : mountainDarkness((x + mountainX) / body.zoom, (y + mountainY) / body.zoom, size);
          const darkness = clampUnit((base - 0.5) * slope + 0.5 + offset) ** 1.25;
          if (sampleCoordinate(seed, y, x, 17) < darkness) dots[index] = 1;
        }
      }
    }
  }
  return { dots, centers };
}

export const halftoneEngine = {
  id: 'halftone', revision, validate, generate,
  defaults: {
    engine: 'halftone', revision, source: { kind: 'mountains' }, fit: 'cover', zoom: 1, x: 0, y: 0,
    contrast: 0, brightness: 0, timing: false, alignment: false,
  } satisfies HalftoneBody,
} as const;
