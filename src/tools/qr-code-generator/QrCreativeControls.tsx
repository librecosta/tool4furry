import { translator } from '../../i18n/runtime';
import { SliderField } from '../../ui/SliderField';
import type { ToolProps } from '../types';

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
  square: "qr-code-generator.square", circle: "qr-code-generator.circle", rounded: "qr-code-generator.roundedSquare",
  connected: "qr-code-generator.connected", hexagon: "qr-code-generator.hexagon",
} as const;

export function QrCreativeControls({ locale, body, appearance, onBody, onAppearance }: Props) {
  const t = translator(locale);
  const [min, max] = moduleSizeRange(body.shape, body.pointExpansion);
  const { size } = body;
  const setSize = (next: ModuleSize) => onBody({ ...body, size: next });
  const sizeSlider = (label: string, value: number, change: (value: number) => void) =>
    <SliderField label={label} value={Math.round(value * 100)} min={Math.round(min * 100)} max={Math.round(max * 100)}
      unit="%" onValueChange={value => change(value / 100)} />;
  return (
    <div className={styles.creativeControls}>
      <QrOptionRow label={t("qr-code-generator.moduleShape")} value={body.shape}
        options={moduleShapes.map(value => {
          return { value, label: t(shapeTitles[value]) };
        })}
        onValueChange={shape => {
          const pointExpansion = shape === 'square' || shape === 'circle' ? body.pointExpansion : 1;
          const [lower, upper] = moduleSizeRange(shape, pointExpansion);
          const fit = (value: number) => Math.min(upper, Math.max(lower, value));
          onBody({ ...body, shape, pointExpansion,
            size: size.kind === 'fixed' ? { kind: 'fixed', value: fit(size.value) } : { kind: 'seeded', min: fit(size.min), max: fit(size.max) } });
        }} />
      <QrOptionRow label={t("qr-code-generator.sizeStrategy")} value={size.kind}
        options={[{ value: 'fixed', label: t("qr-code-generator.fixed") }, { value: 'seeded', label: t("qr-code-generator.seededRange") }]}
        onValueChange={kind => {
          if (kind === 'seeded' && size.kind === 'fixed') setSize({ kind, min: Math.max(min, 0.3), max: Math.min(max, 1) });
          if (kind === 'fixed' && size.kind === 'seeded') setSize({ kind, value: size.max });
        }} />
      {size.kind === 'fixed' ? sizeSlider(t("qr-code-generator.moduleSize"), size.value, value => setSize({ ...size, value })) : <>
        {sizeSlider(t("qr-code-generator.minimumSize"), size.min, min => setSize({ ...size, min, max: Math.max(min, size.max) }))}
        {sizeSlider(t("qr-code-generator.maximumSize"), size.max, max => setSize({ ...size, max, min: Math.min(max, size.min) }))}
      </>}
      <SliderField label={t("qr-code-generator.bodyOpacity")} value={Math.round(appearance.opacity * 100)}
        min={5} max={100} unit="%" onValueChange={value => onAppearance({ ...appearance, opacity: value / 100 })} />
    </div>
  );
}
