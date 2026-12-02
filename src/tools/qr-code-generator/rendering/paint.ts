import { QrRecipeError, readFields, readNumber, readTag } from '../recipe/fields';

export type HexColor = `#${string}`;
export type SolidPaint = Readonly<{ kind: 'solid'; color: HexColor }>;
type Gradient = Readonly<{ space: 'symbol' | 'primitive' | 'whole'; from: HexColor; to: HexColor }>;
export type Paint = SolidPaint |
  (Gradient & Readonly<{ kind: 'linear'; angle: number }>) |
  (Gradient & Readonly<{ kind: 'radial'; x: number; y: number; radius: number }>);

export function readColor(value: unknown): HexColor {
  if (typeof value !== 'string' || !/^#[0-9a-f]{6}$/i.test(value)) throw new QrRecipeError('parameters');
  return value as HexColor;
}

export function readSolidPaint(value: unknown): SolidPaint {
  const { kind, color } = readFields(value, ['kind', 'color']);
  if (kind !== 'solid') throw new QrRecipeError('parameters');
  return { kind, color: readColor(color) };
}

export function readPaint(value: unknown): Paint {
  const kind = readTag(value, 'kind');
  if (kind === 'solid') return readSolidPaint(value);
  if (kind !== 'linear' && kind !== 'radial') throw new QrRecipeError('parameters');
  const keys = ['kind', 'space', 'from', 'to'] as const;
  const { space, from, to } = readFields(value, kind === 'linear' ? [...keys, 'angle'] : [...keys, 'x', 'y', 'radius']);
  if (space !== 'symbol' && space !== 'primitive' && space !== 'whole') throw new QrRecipeError('parameters');
  const colors = { space, from: readColor(from), to: readColor(to) } as const;
  if (kind === 'linear') return { ...colors, kind, angle: readNumber(readTag(value, 'angle'), 0, 360) };
  return {
    ...colors, kind, x: readNumber(readTag(value, 'x'), 0, 1), y: readNumber(readTag(value, 'y'), 0, 1),
    radius: readNumber(readTag(value, 'radius'), 0.01, 1.5),
  };
}

export const defaultGradient = { kind: 'linear', space: 'primitive', from: '#0B2D97', to: '#9A3412', angle: 45 } as const;

export const bodyPaintId = 'body-paint';
export const bodyClipId = 'body-clip';
export const bodyPatternId = 'body-pattern';
export const finderPaintId = (index: number) => `finder-paint-${index}`;
export const finderMaskId = (index: number) => `finder-mask-${index}`;

type PaintFrame = Readonly<{ x: number; y: number; edge: number }>;

export function serializePaint(paint: Paint, frame?: PaintFrame, id = bodyPaintId) {
  if (paint.kind === 'solid') return { fill: readColor(paint.color), definition: '' };
  const units = frame ? 'userSpaceOnUse' : 'objectBoundingBox';
  const coord = (value: number, axis: 'x' | 'y') => +(frame ? frame[axis] + frame.edge * value : value).toFixed(6);
  const stops = `<stop offset="0" stop-color="${readColor(paint.from)}"/><stop offset="1" stop-color="${readColor(paint.to)}"/>`;
  if (paint.kind === 'linear') {
    const a = paint.angle * Math.PI / 180;
    const x = Math.cos(a);
    const y = Math.sin(a);
    const half = 0.5 / Math.max(Math.abs(x), Math.abs(y));
    return {
      fill: `url(#${id})`,
      definition: `<linearGradient id="${id}" gradientUnits="${units}" x1="${coord(0.5 - x * half, 'x')}" y1="${coord(0.5 - y * half, 'y')}" x2="${coord(0.5 + x * half, 'x')}" y2="${coord(0.5 + y * half, 'y')}">${stops}</linearGradient>`,
    };
  }
  const radius = +(paint.radius * (frame?.edge ?? 1)).toFixed(6);
  return {
    fill: `url(#${id})`,
    definition: `<radialGradient id="${id}" gradientUnits="${units}" cx="${coord(paint.x, 'x')}" cy="${coord(paint.y, 'y')}" r="${radius}">${stops}</radialGradient>`,
  };
}
