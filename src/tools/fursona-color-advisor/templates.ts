import type { Slot } from './palette';
import { canine, canineView } from './canine';
import { art as dragon } from './templates/dragon';
import { art as jaguar } from './templates/jaguar';
import { art as tiger } from './templates/tiger';
import { art as snowLeopard } from './templates/snow-leopard';
import { art as hyena } from './templates/hyena';
import { art as shark } from './templates/shark';
import { art as lion } from './templates/lion';

type Hex = `#${string}`;
export type Fill = Slot | Hex;
export type Shape = { d: string; fill: Fill; opacity?: number };
export type CharacterArt = { view: { width: number; height: number }; paths: readonly Shape[] };

export function isSlot(fill: Fill): fill is Slot {
  return !fill.startsWith('#');
}

const use = {
  base: 'fursona-color-advisor.base',
  secondary: 'fursona-color-advisor.secondary',
  markings: 'fursona-color-advisor.markings',
  darkMarkings: 'fursona-color-advisor.darkMarkings',
  spots: 'fursona-color-advisor.spots',
  accent: 'fursona-color-advisor.accent',
  eyes: 'fursona-color-advisor.eyes',
  nosePads: 'fursona-color-advisor.nose-pads',
  primaryScales: 'fursona-color-advisor.primaryScales',
  bellyScales: 'fursona-color-advisor.bellyScales',
  wingMembranes: 'fursona-color-advisor.wingMembranes',
  hornsClaws: 'fursona-color-advisor.hornsClaws',
  rosettesMarkings: 'fursona-color-advisor.rosettesMarkings',
  stripes: 'fursona-color-advisor.stripes',
  rosettes: 'fursona-color-advisor.rosettes',
  accentFur: 'fursona-color-advisor.accentFur',
  mane: 'fursona-color-advisor.mane',
  noseClaws: 'fursona-color-advisor.noseClaws',
  baseSkin: 'fursona-color-advisor.baseSkin',
  underside: 'fursona-color-advisor.underside',
  accentMarkings: 'fursona-color-advisor.accentMarkings',
  innerFins: 'fursona-color-advisor.innerFins',
  maneTail: 'fursona-color-advisor.maneTail',
} as const;
type Use = (typeof use)[keyof typeof use];
const fur = [use.base, use.secondary] as const;
const feline = [...fur, use.markings, use.accent, use.eyes, use.nosePads] as const;

// Each use refers to a message in the tool's i18n namespace.
export const templates = {
  wolf: {
    name: 'fursona-color-advisor.wolf',
    art: { view: canineView, paths: canine },
    uses: feline,
    classic: ['#C88748', '#F2E1C9', '#654C43', '#E5AF57', '#5596BF', '#443B40'],
  },
  dragon: {
    name: 'fursona-color-advisor.dragon',
    art: dragon,
    uses: [use.primaryScales, use.bellyScales, use.darkMarkings, use.wingMembranes, use.eyes, use.hornsClaws],
    classic: ['#607696', '#E9DDCA', '#34455F', '#86B7BD', '#CE9D45', '#B99A6E'],
  },
  jaguar: {
    name: 'fursona-color-advisor.jaguar',
    art: jaguar,
    uses: [...fur, use.rosettesMarkings, use.accentFur, use.eyes, use.nosePads],
    classic: ['#C69B60', '#F0E2CE', '#503C35', '#A87542', '#578F9B', '#89615C'],
  },
  tiger: {
    name: 'fursona-color-advisor.tiger',
    art: tiger,
    uses: [...fur, use.stripes, use.accentFur, use.eyes, use.nosePads],
    classic: ['#D58C50', '#F0DFCB', '#4C3531', '#D9B46E', '#6A9BAF', '#75575E'],
  },
  'snow-leopard': {
    name: 'fursona-color-advisor.snow-leopard',
    art: snowLeopard,
    uses: [...fur, use.rosettes, use.accentFur, use.eyes, use.nosePads],
    classic: ['#C3C4CF', '#F3EFE8', '#626775', '#9B91AD', '#6DA8BD', '#83707D'],
  },
  hyena: {
    name: 'fursona-color-advisor.hyena',
    art: hyena,
    uses: [...fur, use.spots, use.mane, use.eyes, use.noseClaws],
    classic: ['#C3A17A', '#E6D3B7', '#785847', '#4D3C39', '#6C9CA8', '#67505A'],
  },
  shark: {
    name: 'fursona-color-advisor.shark',
    art: shark,
    uses: [use.baseSkin, use.underside, use.darkMarkings, use.accentMarkings, use.eyes, use.innerFins],
    classic: ['#637B92', '#E4E5E6', '#35475D', '#76B6BC', '#C2A96A', '#A9CCD2'],
  },
  lion: {
    name: 'fursona-color-advisor.lion',
    art: lion,
    uses: [...fur, use.darkMarkings, use.maneTail, use.eyes, use.nosePads],
    classic: ['#CDA16B', '#F0E0C6', '#604841', '#975D43', '#7094A2', '#88675E'],
  },
} as const satisfies Record<string, {
  art: CharacterArt;
  name: `fursona-color-advisor.${string}`;
  uses: readonly [Use, Use, Use, Use, Use, Use];
  classic: readonly [Hex, Hex, Hex, Hex, Hex, Hex];
}>;

export type TemplateId = keyof typeof templates;
export const templateIds = Object.keys(templates) as TemplateId[];
export const defaultTemplate: TemplateId = 'wolf';

export function isTemplateId(value: unknown): value is TemplateId {
  return typeof value === 'string' && Object.hasOwn(templates, value);
}
