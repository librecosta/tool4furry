import type { Slot } from './palette';

type Hex = `#${string}`;
type PaletteColors = readonly [Hex, Hex, Hex, Hex, Hex, Hex];
export const presetStyles = ['classic', 'glacier', 'twilight', 'forest', 'pastel', 'dark', 'neon', 'crimson', 'royal', 'tidal'] as const;
export type PresetStyle = (typeof presetStyles)[number];
export const styles = [...presetStyles, 'random'] as const;
export type Style = (typeof styles)[number];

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
    loadArt: () => import('./canine').then(({ canine, canineView }) => ({ view: canineView, paths: canine })),
    uses: feline,
    palettes: {
      classic: ['#C88748', '#F2E1C9', '#654C43', '#E5AF57', '#5596BF', '#443B40'],
      glacier: ['#748BA1', '#E7E4DC', '#344658', '#B6CCD7', '#DBA650', '#454852'],
      twilight: ['#776C9C', '#E5D7E6', '#42384F', '#C68DAB', '#EAC579', '#403643'],
      forest: ['#737D59', '#E0D8BC', '#3C493A', '#C29D59', '#C5A963', '#454139'],
      pastel: ['#C1A0BE', '#F2E5E0', '#796A91', '#DFA9A2', '#8AB6C1', '#806A78'],
      dark: ['#383B48', '#AAA4B2', '#24242E', '#D09A51', '#F0C47D', '#5E535C'],
      neon: ['#323044', '#D7D9EA', '#52446B', '#F46BB5', '#70E8EA', '#292735'],
      crimson: ['#39363D', '#D8D0CA', '#B43F49', '#F0A34F', '#E5C87A', '#6B4754'],
      royal: ['#53517F', '#E7DECB', '#2D324E', '#D6AD58', '#73B8C1', '#6B5D78'],
      tidal: ['#397C80', '#EBDDD0', '#263E49', '#D98062', '#E9B75C', '#7E5B63'],
    },
  },
  dragon: {
    name: 'fursona-color-advisor.dragon',
    loadArt: () => import('./templates/dragon').then(module => module.art),
    uses: [use.primaryScales, use.bellyScales, use.darkMarkings, use.wingMembranes, use.eyes, use.hornsClaws],
    palettes: {
      classic: ['#607696', '#E9DDCA', '#34455F', '#86B7BD', '#CE9D45', '#B99A6E'],
      glacier: ['#6888A0', '#E3EAF0', '#344C65', '#A2D2D9', '#D9B66A', '#B6C4CB'],
      twilight: ['#6D618E', '#D9CFDF', '#38334E', '#B69DBE', '#E0B36E', '#8A778F'],
      forest: ['#647C69', '#D8D7B7', '#354C41', '#A3B68C', '#D5AD60', '#9C8666'],
      pastel: ['#9AA7CB', '#F1E8E2', '#6F7696', '#B5DAD9', '#C996AC', '#BDA7BD'],
      dark: ['#343D50', '#A9B1BE', '#1F2635', '#456B77', '#E1B46A', '#717584'],
      neon: ['#394264', '#CFDCE6', '#222B46', '#46D4CD', '#F2B864', '#8972B4'],
      crimson: ['#383B49', '#C7B7B2', '#232531', '#C84C58', '#F6C96C', '#B9A094'],
      royal: ['#354F84', '#EBDFBB', '#252B50', '#B8A0D3', '#F2C45F', '#D8AA55'],
      tidal: ['#356B73', '#E4DCC8', '#263D52', '#D88977', '#E8BD62', '#A9C6B8'],
    },
  },
  jaguar: {
    name: 'fursona-color-advisor.jaguar',
    loadArt: () => import('./templates/jaguar').then(module => module.art),
    uses: [...fur, use.rosettesMarkings, use.accentFur, use.eyes, use.nosePads],
    palettes: {
      classic: ['#C69B60', '#F0E2CE', '#503C35', '#A87542', '#578F9B', '#89615C'],
      glacier: ['#8FA6B3', '#E5E7E1', '#465963', '#6C8798', '#D5AC65', '#716977'],
      twilight: ['#9B7F9F', '#E6D8DD', '#4C3C55', '#746284', '#D6A970', '#8B6576'],
      forest: ['#9B9567', '#E2D9BF', '#454B37', '#777C50', '#80A99B', '#796457'],
      pastel: ['#D5B3A0', '#F5E8DF', '#947782', '#C9A3BA', '#76AFB1', '#AB8190'],
      dark: ['#55505A', '#C2B7B2', '#302A32', '#78644E', '#DDA65B', '#715962'],
      neon: ['#55506C', '#DEDCE5', '#2D293D', '#A785CF', '#59D6D1', '#B6758C'],
      crimson: ['#B7464E', '#E8D7CC', '#302831', '#7A293D', '#8CC5C5', '#65434B'],
      royal: ['#D0AD5C', '#F3E7C9', '#43446D', '#6B548C', '#76B6BE', '#746477'],
      tidal: ['#CD906D', '#F1E3CD', '#27585E', '#54A7A0', '#387C90', '#89626B'],
    },
  },
  tiger: {
    name: 'fursona-color-advisor.tiger',
    loadArt: () => import('./templates/tiger').then(module => module.art),
    uses: [...fur, use.stripes, use.accentFur, use.eyes, use.nosePads],
    palettes: {
      classic: ['#D58C50', '#F0DFCB', '#4C3531', '#D9B46E', '#6A9BAF', '#75575E'],
      glacier: ['#819DB6', '#EEF0EB', '#3C536E', '#B7CED6', '#E3B46F', '#787D91'],
      twilight: ['#9A758A', '#E4D5DE', '#51394F', '#B8A2C6', '#D7AE67', '#825D75'],
      forest: ['#A39357', '#E7DDC4', '#3F4936', '#B9B47B', '#6CA398', '#796454'],
      pastel: ['#D8A58C', '#F5E5DB', '#957381', '#E8C4AD', '#78AAB8', '#B28791'],
      dark: ['#654D45', '#BEB2AC', '#2E252A', '#9C774E', '#E7BC6F', '#71535D'],
      neon: ['#685775', '#E9DEE7', '#32283D', '#E9A052', '#5CD5CB', '#A16B8E'],
      crimson: ['#38343B', '#E6D5CA', '#B63B44', '#9F263B', '#F2C064', '#73505A'],
      royal: ['#67669A', '#F0E5CF', '#C79B43', '#3D3F6E', '#82C8CD', '#79647F'],
      tidal: ['#C76F51', '#F2E6D0', '#29505B', '#78B6AB', '#8AD0C4', '#76515B'],
    },
  },
  'snow-leopard': {
    name: 'fursona-color-advisor.snow-leopard',
    loadArt: () => import('./templates/snow-leopard').then(module => module.art),
    uses: [...fur, use.rosettes, use.accentFur, use.eyes, use.nosePads],
    palettes: {
      classic: ['#C3C4CF', '#F3EFE8', '#626775', '#9B91AD', '#6DA8BD', '#83707D'],
      glacier: ['#ACBAC9', '#F2F4F1', '#556A7F', '#819DB3', '#58A7BC', '#827E99'],
      twilight: ['#A9A0BA', '#EEE3EA', '#645773', '#85779D', '#D8B176', '#95758C'],
      forest: ['#A7B0A0', '#EDE9D9', '#536357', '#788B73', '#BD9B61', '#82796E'],
      pastel: ['#C9BDD8', '#F7EEF0', '#9486A8', '#D1AFC8', '#80B6CA', '#B08CA7'],
      dark: ['#525B6E', '#BAC1CC', '#2F3647', '#77708E', '#E0BE80', '#78647F'],
      neon: ['#7A80A0', '#E6EAF2', '#3A3F60', '#60CFC9', '#E8A1D2', '#AA729E'],
      crimson: ['#D8D3D4', '#F6EDE7', '#3D3440', '#B84253', '#DDA950', '#88515F'],
      royal: ['#D5D3E3', '#F7F2E8', '#535280', '#D6AD5B', '#517E9F', '#8C7391'],
      tidal: ['#ABCAC6', '#F2EDE3', '#355D68', '#D38B7F', '#D98B56', '#8C6871'],
    },
  },
  hyena: {
    name: 'fursona-color-advisor.hyena',
    loadArt: () => import('./templates/hyena').then(module => module.art),
    uses: [...fur, use.spots, use.mane, use.eyes, use.noseClaws],
    palettes: {
      classic: ['#C3A17A', '#E6D3B7', '#785847', '#4D3C39', '#6C9CA8', '#67505A'],
      glacier: ['#8C9FAF', '#E1E7E7', '#586C80', '#394958', '#78B8C6', '#777285'],
      twilight: ['#A18C9F', '#E7D5D6', '#77566B', '#48374F', '#D9AD69', '#836273'],
      forest: ['#A49B68', '#DED5B5', '#6D6846', '#3F503F', '#C7AD67', '#776256'],
      pastel: ['#D2B5A5', '#F3E4D8', '#A38793', '#877489', '#73B4B1', '#B38799'],
      dark: ['#6A5E5C', '#B7ACAA', '#4B3D42', '#2D2933', '#DAA45E', '#68505B'],
      neon: ['#7C727D', '#E6D9D5', '#49364F', '#7964AB', '#5AD6C1', '#9D637F'],
      crimson: ['#A94B46', '#DED2C2', '#4B3038', '#2D2A35', '#E6BC63', '#76515B'],
      royal: ['#B9A26A', '#EEE2C8', '#5F557E', '#374975', '#E8BC58', '#715C79'],
      tidal: ['#A9A77A', '#EAD9B9', '#2F5961', '#C36D5F', '#86C9C0', '#785B62'],
    },
  },
  shark: {
    name: 'fursona-color-advisor.shark',
    loadArt: () => import('./templates/shark').then(module => module.art),
    uses: [use.baseSkin, use.underside, use.darkMarkings, use.accentMarkings, use.eyes, use.innerFins],
    palettes: {
      classic: ['#637B92', '#E4E5E6', '#35475D', '#76B6BC', '#C2A96A', '#A9CCD2'],
      glacier: ['#7A98B4', '#EDF0F2', '#3E5C78', '#82C6D6', '#E1BF79', '#B3DCE3'],
      twilight: ['#6C7194', '#E1DCE9', '#3C3E5F', '#B39AC6', '#D9B272', '#A4B0CF'],
      forest: ['#6D8880', '#E2E9DD', '#355650', '#91B9A2', '#D3AE62', '#BAD1BA'],
      pastel: ['#9DAFCB', '#F2EDF0', '#6D7C9A', '#B4A4D2', '#6CB5BD', '#C3DDDE'],
      dark: ['#35465A', '#A5B0C0', '#202D40', '#498B9A', '#D8B368', '#71909F'],
      neon: ['#394D70', '#CFDBEB', '#202C49', '#3CC8D6', '#E6A3CF', '#7FDCDA'],
      crimson: ['#363D4B', '#D9DBDF', '#252832', '#C84B57', '#F3B865', '#A6475C'],
      royal: ['#46618F', '#ECE2CF', '#30375B', '#D7AE59', '#E2BE70', '#B6A5D4'],
      tidal: ['#327887', '#F0E6DA', '#234B60', '#E08769', '#E5B75E', '#9FD1C2'],
    },
  },
  lion: {
    name: 'fursona-color-advisor.lion',
    loadArt: () => import('./templates/lion').then(module => module.art),
    uses: [...fur, use.darkMarkings, use.maneTail, use.eyes, use.nosePads],
    palettes: {
      classic: ['#CDA16B', '#F0E0C6', '#604841', '#975D43', '#7094A2', '#88675E'],
      glacier: ['#8E9DAA', '#E7E5DF', '#4A5768', '#637E93', '#D8AE65', '#786E78'],
      twilight: ['#AE90A0', '#ECDCD7', '#654555', '#795878', '#DAB477', '#8F6978'],
      forest: ['#A99B68', '#E4DAC0', '#5C513D', '#74704D', '#77A89A', '#846D58'],
      pastel: ['#D6B7A2', '#F6E9DA', '#A08083', '#C19CAF', '#79A9BA', '#B18B89'],
      dark: ['#786555', '#C3B1A0', '#40312F', '#4F3C45', '#D9B86D', '#775653'],
      neon: ['#8C765A', '#E9E0D6', '#493A44', '#A45B86', '#61D0D1', '#A8788C'],
      crimson: ['#BBA08A', '#F0E3D5', '#40333B', '#9C3046', '#E6B658', '#78505A'],
      royal: ['#D3AF65', '#F1E3C5', '#4E3B66', '#484A86', '#82C0C2', '#8A6C86'],
      tidal: ['#C18D61', '#F2E3C9', '#31565B', '#2E7A79', '#E6A36D', '#805D64'],
    },
  },
} as const satisfies Record<string, {
  loadArt: () => Promise<CharacterArt>;
  name: `fursona-color-advisor.${string}`;
  uses: readonly [Use, Use, Use, Use, Use, Use];
  palettes: Record<PresetStyle, PaletteColors>;
}>;

export type TemplateId = keyof typeof templates;
export const templateIds = Object.keys(templates) as TemplateId[];
export const defaultTemplate: TemplateId = 'wolf';

const artCache = new Map<TemplateId, CharacterArt | Promise<CharacterArt>>();

export function cachedTemplateArt(id: TemplateId) {
  const entry = artCache.get(id);
  return entry instanceof Promise ? undefined : entry;
}

export function loadTemplateArt(id: TemplateId): Promise<CharacterArt> {
  const entry = artCache.get(id);
  if (entry) return Promise.resolve(entry);
  const request = templates[id].loadArt().then(art => {
    artCache.set(id, art);
    return art;
  }, error => {
    artCache.delete(id);
    throw error;
  });
  artCache.set(id, request);
  return request;
}

export function isTemplateId(value: unknown): value is TemplateId {
  return typeof value === 'string' && Object.hasOwn(templates, value);
}
