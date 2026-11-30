import { SliderField } from '../../ui/SliderField';
import type { ToolProps } from '../types';
import { tr } from '../general/ui';
import { moduleShapes, moduleSizeRange, type ModuleBody, type ModuleSize } from './engines/module';
import type { CreativeQrRecipe } from './recipe/creative';
import { QrOptionRow } from './QrOptionRow';
import styles from './qr-parameters.module.scss';

type Props = {
  locale: ToolProps['locale'];
  body: ModuleBody;
  appearance: CreativeQrRecipe['appearance'];
  onBody: (body: ModuleBody) => void;
  onAppearance: (value: CreativeQrRecipe['appearance']) => void;
};

const shapeTitles = {
  square: ['方形', 'Square'], circle: ['圆形', 'Circle'], rounded: ['圆角方形', 'Rounded square'],
  connected: ['流线', 'Connected'], hexagon: ['六边形', 'Hexagon'],
} as const;

export function QrCreativeControls({ locale, body, appearance, onBody, onAppearance }: Props) {
  const t = (zh: string, en: string) => tr(locale, zh, en);
  const [min, max] = moduleSizeRange(body.shape, body.pointExpansion);
  const { size } = body;
  const setSize = (next: ModuleSize) => onBody({ ...body, size: next });
  const sizeSlider = (label: string, value: number, change: (value: number) => void) =>
    <SliderField label={label} value={Math.round(value * 100)} min={Math.round(min * 100)} max={Math.round(max * 100)}
      unit="%" onValueChange={value => change(value / 100)} />;
  return (
    <div className={styles.creativeControls}>
      <QrOptionRow label={t('模块形状', 'Module shape')} value={body.shape}
        options={moduleShapes.map(value => {
          const [zh, en] = shapeTitles[value];
          return { value, label: t(zh, en) };
        })}
        onValueChange={shape => {
          const pointExpansion = shape === 'square' || shape === 'circle' ? body.pointExpansion : 1;
          const [lower, upper] = moduleSizeRange(shape, pointExpansion);
          const fit = (value: number) => Math.min(upper, Math.max(lower, value));
          onBody({ ...body, shape, pointExpansion,
            size: size.kind === 'fixed' ? { kind: 'fixed', value: fit(size.value) } : { kind: 'seeded', min: fit(size.min), max: fit(size.max) } });
        }} />
      <QrOptionRow label={t('尺寸策略', 'Size strategy')} value={size.kind}
        options={[{ value: 'fixed', label: t('固定', 'Fixed') }, { value: 'seeded', label: t('随机区间', 'Seeded range') }]}
        onValueChange={kind => {
          if (kind === 'seeded' && size.kind === 'fixed') setSize({ kind, min: Math.max(min, 0.3), max: Math.min(max, 1) });
          if (kind === 'fixed' && size.kind === 'seeded') setSize({ kind, value: size.max });
        }} />
      {size.kind === 'fixed' ? sizeSlider(t('模块尺寸', 'Module size'), size.value, value => setSize({ ...size, value })) : <>
        {sizeSlider(t('最小尺寸', 'Minimum size'), size.min, min => setSize({ ...size, min, max: Math.max(min, size.max) }))}
        {sizeSlider(t('最大尺寸', 'Maximum size'), size.max, max => setSize({ ...size, max, min: Math.min(max, size.min) }))}
      </>}
      <SliderField label={t('主体不透明度', 'Body opacity')} value={Math.round(appearance.opacity * 100)}
        min={5} max={100} unit="%" onValueChange={value => onAppearance({ ...appearance, opacity: value / 100 })} />
    </div>
  );
}
