import { QrRecipeError, readFields, readNumber, readTag } from '../recipe/fields';
import { rowRects } from '../rendering/geometry';
import { brokenFrame, centerSquare, circle, finderSide, frame, ink, octagon, paper, polygon, rect, satellites, stroke, type FinderMark } from './geometry';

type Title = Readonly<{ zh: string; en: string }>;
type Control = Readonly<{ label: Title; initial: number; min: number; max: number; step: number }>;
type Controls = Readonly<Record<string, Control>>;
type Params<C extends Controls> = keyof C extends never ? Readonly<Record<string, never>> : Readonly<{ [K in keyof C]: number }>;
const finderRevision = 1;

const field = (initial: number, min: number, max: number, zh: string, en: string, step = 0.01): Control =>
  ({ label: { zh, en }, initial, min, max, step });
const ring = (initial = 1, min = 0.4, max = 1.6) => field(initial, min, max, '外框笔画', 'Frame weight');
const core = (initial = 3, min = 1.2, max = 3.4) => field(initial, min, max, '内核大小', 'Core size');
const coreRadius = (initial: number, min: number, max: number) => field(initial, min, max, '内核半径', 'Core radius');
const coreCut = (initial: number) => field(initial, 0, 0.9, '内核切角', 'Core cut');
const underlay = field(0.65, 0, 1, '闭合底环不透明度', 'Underlay opacity');
const barLength = field(4.2, 2.6, 6.2, '断框长度', 'Bar length');
const satellite = (initial: number) => field(initial, 0.1, 0.8, '卫星半径', 'Satellite radius');
const dashGap = (initial: number) => field(initial, 0.2, 1.3, '虚线间隔', 'Dash gap');

function defineFinder<const Id extends string, const C extends Controls>(
  id: Id, title: Title, status: 'foundation' | 'candidate' | 'experimental', controls: C,
  draw: (params: Params<C>) => readonly FinderMark[],
) {
  const fields = Object.keys(controls);
  const defaults = {
    id, revision: finderRevision,
    params: Object.fromEntries(fields.map(key => [key, controls[key].initial])) as Params<C>,
  } as const;

  function validate(input: unknown) {
    const { id: actual, revision, params } = readFields(input, ['id', 'revision', 'params']);
    if (actual !== id || revision !== finderRevision) throw new QrRecipeError('revision');
    const values = readFields(params, fields);
    for (const key of fields) {
      const { min, max, step } = controls[key];
      const number = readNumber(values[key], min, max);
      if (step === 1 && !Number.isInteger(number)) throw new QrRecipeError('parameters');
    }
    return { id, revision, params: values as Params<C> };
  }

  return {
    id, revision: finderRevision, title, status, controls, defaults, validate,
    generate: (input: unknown) => draw(validate(input).params),
    thumbnail: () => draw(Object.hasOwn(controls, 'underlay')
      ? { ...defaults.params, underlay: Math.min(controls.underlay.initial, 0.18) }
      : defaults.params),
  } as const;
}

export function standardFinderRuns(dark: boolean) {
  return rowRects(finderSide, (row, col) => (Math.max(Math.abs(row - 3), Math.abs(col - 3)) !== 2) === dark);
}

export const finderRegistry = {
  'standard-square': defineFinder('standard-square', { zh: '标准定位', en: 'Standard finder' }, 'foundation', {}, () =>
    [...standardFinderRuns(true)].map(run => ink(rect(run.col, run.row, run.width, run.height)))),
  square: defineFinder('square', { zh: '方印', en: 'Square' }, 'candidate', {
    ringWeight: ring(1, 0.4, 1.5), coreScale: core(3, 1.4),
  }, p => frame(p.ringWeight, centerSquare(p.coreScale))),
  soft: defineFinder('soft', { zh: '柔角', en: 'Soft' }, 'candidate', {
    frameRadius: field(1.15, 0, 2.2, '外框柔角', 'Frame radius'),
    ringWeight: ring(1, 0.4), coreScale: core(),
    coreRadius: field(0.55, 0, 1.6, '内核柔角', 'Core corner radius'),
  }, p => frame(p.ringWeight, centerSquare(p.coreScale, p.coreRadius), p.frameRadius)),
  cut: defineFinder('cut', { zh: '切角', en: 'Cut' }, 'candidate', {
    cut: field(1.1, 0.2, 2.4, '外框切角', 'Frame cut'), ringWeight: ring(1, 0.4), coreScale: core(), coreCut: coreCut(0.48),
  }, p => [
    ink(octagon(7, p.cut)),
    paper(octagon(7 - 2 * p.ringWeight, Math.max(0.05, p.cut - p.ringWeight * 0.65))),
    ink(octagon(p.coreScale, Math.min(p.coreCut, p.coreScale / 2))),
  ]),
  ring: defineFinder('ring', { zh: '圆环', en: 'Ring' }, 'candidate', {
    ringWeight: ring(1, 0.4, 1.5), coreRadius: coreRadius(1.5, 0.5, 2.3),
  }, p => [ink(circle(3.5)), paper(circle(3.5 - p.ringWeight)), ink(circle(p.coreRadius))]),
  dsj: defineFinder('dsj', { zh: '断框', en: 'Broken frame' }, 'candidate', {
    barLength, coreScale: core(2.7), coreCut: coreCut(0.34), underlay,
  }, p => [
    ...brokenFrame(p.barLength, 0, p.underlay),
    ink(octagon(p.coreScale, Math.min(p.coreCut, p.coreScale / 2))),
  ]),
  pixel: defineFinder('pixel', { zh: '像素', en: 'Pixel' }, 'candidate', {
    pixelGap: field(0.06, 0.01, 0.25, '像素缝', 'Pixel gap'), coreScale: core(3, 1.4),
  }, p => {
    const marks: FinderMark[] = [];
    for (let row = 0; row < finderSide; row++) {
      for (let col = 0; col < finderSide; col++) {
        if (row === 0 || row === 6 || col === 0 || col === 6) {
          const gap = p.pixelGap;
          marks.push(ink(rect(col + gap / 2, row + gap / 2, 1 - gap, 1 - gap, 0.04)));
        }
      }
    }
    return [...marks, ink(centerSquare(p.coreScale))];
  }),
  planet: defineFinder('planet', { zh: '行星', en: 'Planet' }, 'candidate', {
    orbitRadius: field(3, 2.1, 3.2, '轨道半径', 'Orbit radius'), dashGap: dashGap(0.9),
    satelliteSize: satellite(0.48), coreRadius: coreRadius(1.5, 0.5, 2), underlay,
  }, p => [
    ...(p.underlay > 0 ? [{ ...stroke(circle(p.orbitRadius), 1, p.underlay), clipToFinder: true as const }] : []),
    stroke(circle(p.orbitRadius), 0.16, 1, [0.5, p.dashGap]),
    ink(circle(p.coreRadius)), ...satellites(p.orbitRadius, Math.min(p.satelliteSize, 3.45 - p.orbitRadius)),
  ]),
  'dsj-soft': defineFinder('dsj-soft', { zh: '柔断', en: 'Soft broken frame' }, 'candidate', {
    barLength, barRadius: field(0.5, 0.05, 0.9, '端头柔角', 'Bar radius'),
    coreRadius: coreRadius(1.4, 0.4, 1.9), underlay,
  }, p => [...brokenFrame(p.barLength, p.barRadius, p.underlay), ink(circle(p.coreRadius))]),
  twin: defineFinder('twin', { zh: '双线', en: 'Twin' }, 'candidate', {
    outerWeight: field(0.6, 0.15, 0.8, '外圈笔画', 'Outer weight'),
    innerWeight: field(0.65, 0.15, 0.8, '内圈笔画', 'Inner weight'),
    gap: field(0.6, 0.45, 1.6, '内框偏移', 'Inner inset'), coreScale: core(2.3, 1.2, 3.2),
  }, p => [
    stroke(centerSquare(7 - p.outerWeight, 1.05), p.outerWeight),
    stroke(centerSquare(7 - 2 * p.gap, 0.55), p.innerWeight),
    ink(centerSquare(p.coreScale, 0.2)),
  ]),
  bracket: defineFinder('bracket', { zh: '括号', en: 'Bracket' }, 'candidate', {
    armLength: field(2.4, 1.6, 3.2, '括号长度', 'Arm length'),
    armWeight: field(1.08, 0.4, 1.6, '括号笔画', 'Arm weight'), coreScale: core(2.6, 1.2, 3.2),
  }, p => {
    const w = p.armWeight;
    const length = p.armLength + w;
    // Filled L outlines are equivalent to the prototype's square caps and mitered right-angle joins.
    const corner = [[0, 0], [length, 0], [length, w], [w, w], [w, length], [0, length]] as const;
    return [
      ...([[false, false], [true, false], [true, true], [false, true]] as const).map(([flipX, flipY]) =>
        ink(polygon(corner.map(([x, y]) => [flipX ? 7 - x : x, flipY ? 7 - y : y])))),
      ink(centerSquare(p.coreScale, 0.22)),
    ];
  }),
  stamp: defineFinder('stamp', { zh: '印章', en: 'Stamp' }, 'candidate', {
    frameWeight: field(1.18, 0.5, 1.8, '印章边宽', 'Stamp weight'),
    frameRadius: field(1.38, 0.2, 2.4, '印章柔角', 'Stamp radius'),
    coreScale: core(2.7, 1.4), coreCut: coreCut(0.3),
  }, p => [
    stroke(centerSquare(7 - p.frameWeight, p.frameRadius), p.frameWeight),
    stroke(centerSquare(4.64, 0.55), 0.18),
    ink(octagon(p.coreScale, Math.min(p.coreCut, p.coreScale / 2))),
  ]),
  bullseye: defineFinder('bullseye', { zh: '靶心', en: 'Bullseye' }, 'experimental', {
    ringCount: field(3, 2, 4, '环数', 'Ring count', 1), ringWeight: ring(0.55, 0.25, 0.85),
    ringGap: field(0.35, 0.15, 0.7, '环间距', 'Ring gap'), coreRadius: coreRadius(0.48, 0.15, 1),
  }, p => {
    const rings: FinderMark[] = [];
    for (let index = 0; index < p.ringCount; index++) {
      const radius = 3.5 - index * (p.ringWeight + p.ringGap) - p.ringWeight / 2;
      if (radius <= 0.1) break;
      rings.push(stroke(circle(radius), p.ringWeight));
    }
    return [...rings, ink(circle(p.coreRadius))];
  }),
  orbit: defineFinder('orbit', { zh: '轨道', en: 'Orbit' }, 'experimental', {
    orbitRadius: field(2.55, 1.8, 3.1, '轨道半径', 'Orbit radius'), dashGap: dashGap(0.8),
    satelliteSize: satellite(0.32), ringWeight: ring(0.78, 0.25, 1.4),
    coreRadius: coreRadius(1.1, 0.2, 1.9), underlay,
  }, p => [
    stroke(circle(3.5 - p.ringWeight / 2), p.ringWeight),
    ...(p.underlay > 0 ? [stroke(circle(p.orbitRadius), 0.8, p.underlay)] : []),
    stroke(circle(p.orbitRadius), 0.15, 1, [0.4, p.dashGap]),
    ink(circle(p.coreRadius)), ...satellites(p.orbitRadius, Math.min(p.satelliteSize, 3.4 - p.orbitRadius)),
  ]),
} as const;

export type FinderId = keyof typeof finderRegistry;
export type FinderRef = ReturnType<(typeof finderRegistry)[FinderId]['validate']>;
export const finderIds = Object.keys(finderRegistry) as FinderId[];

export function readFinder(input: unknown): FinderRef {
  const tag = readTag(input, 'id');
  const id = finderIds.find(candidate => candidate === tag);
  if (!id) throw new QrRecipeError('revision');
  return finderRegistry[id].validate(input);
}

export function applyFinderParameter(finder: FinderRef, key: string, value: number): FinderRef {
  return readFinder({ ...finder, params: { ...finder.params, [key]: value } });
}
