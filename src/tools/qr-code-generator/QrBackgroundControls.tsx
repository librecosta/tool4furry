import type { Locale } from '../../i18n/locale';
import { tr } from '../general/ui';
import { PresetCarousel } from './QrArtworkControls';
import { QrColorPicker } from './QrColorPicker';
import type { HexColor } from './rendering/paint';

const presets = {
  '#FFFFFF': { zh: '纯白', en: 'White' },
  '#FAF4E8': { zh: '奶油', en: 'Cream' },
  '#F2E6D6': { zh: '浅沙', en: 'Sand' },
  '#F4DFAD': { zh: '蜂蜜', en: 'Honey' },
  '#F8DFE6': { zh: '花瓣粉', en: 'Petal' },
  '#EAE5F7': { zh: '薰衣草', en: 'Lavender' },
  '#E3EDF8': { zh: '冰蓝', en: 'Ice blue' },
  '#E2F0E9': { zh: '薄荷', en: 'Mint' },
  '#E3EBDC': { zh: '鼠尾草', en: 'Sage' },
  '#46566D': { zh: '岩蓝', en: 'Slate' },
  '#32283E': { zh: '深梅紫', en: 'Plum' },
} as const;
type PresetColor = keyof typeof presets;
const colors = Object.keys(presets) as PresetColor[];
const thumbnails = Object.fromEntries(colors.map(color => [
  color,
  'data:image/svg+xml,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="4.5" y="4.5" width="55" height="55" rx="9" fill="${color}"/></svg>`,
  ),
])) as Record<PresetColor, string>;

export function QrBackgroundControls({ locale, color, onChange }: {
  locale: Locale;
  color: HexColor;
  onChange: (color: HexColor) => void;
}) {
  const normalized = color.toUpperCase();
  const selected = colors.find(preset => preset === normalized);

  return <>
    <PresetCarousel label={tr(locale, '背景色预设', 'Background presets')} ids={colors} selected={selected}
      images={thumbnails} titleOf={id => presets[id][locale]} onSelect={onChange} />
    <QrColorPicker locale={locale} label={tr(locale, '自定义颜色', 'Custom color')} value={color} onChange={onChange} />
  </>;
}
