import { translator } from '../../i18n/runtime';
import type { Locale } from '../../i18n/locale';
import { CheckboxField } from '../../ui/CheckboxField';
import { SelectField } from '../../ui/SelectField';
import { SliderField } from '../../ui/SliderField';

import { QrColorPicker } from './QrColorPicker';
import { QrOptionRow } from './QrOptionRow';
import styles from './qr-parameters.module.scss';
import { defaultGradient, type Paint } from './rendering/paint';

type Props = {
  locale: Locale;
  paint: Paint;
  onPaint: (paint: Paint) => void;
} & (
  | { target: 'finder' }
  | { target: 'body'; syncFinder: boolean; onSyncFinder: (value: boolean) => void; authoredColors: boolean }
);

export function QrPaintControls(props: Props) {
  const { locale, paint, onPaint, target } = props;
  const t = translator(locale);
  const finder = target === 'finder';
  const authoredColors = props.target === 'body' && props.authoredColors;
  const startColor = t("qr-code-generator.startColor");
  const endColor = t("qr-code-generator.endColor");
  const whole = paint.kind !== 'solid' && paint.space === 'whole';

  function changeKind(kind: Paint['kind']) {
    const { from, to, space } = paint.kind === 'solid'
      ? { ...defaultGradient, from: authoredColors ? defaultGradient.from : paint.color, space: finder ? 'symbol' as const : defaultGradient.space }
      : paint;
    if (kind === 'solid') onPaint({ kind, color: from });
    if (kind === 'linear') onPaint({ kind, from, to, space, angle: defaultGradient.angle });
    if (kind === 'radial') onPaint({ kind, from, to, space, x: 0.5, y: 0.5, radius: 0.72 });
  }

  return <div className={styles.creativeControls}>
    <QrOptionRow label={finder ? t("qr-code-generator.finderMaterial") : t("qr-code-generator.fillMaterial")} value={paint.kind}
      options={[
        { value: 'solid', label: authoredColors ? t("qr-code-generator.originalColors") : t("qr-code-generator.solid") },
        { value: 'linear', label: t("qr-code-generator.linearGradient") },
        { value: 'radial', label: t("qr-code-generator.radialGradient") },
      ]} onValueChange={changeKind} />
    {paint.kind === 'solid' ? !authoredColors && <QrColorPicker locale={locale}
      label={finder ? t("qr-code-generator.finderColor") : t("qr-code-generator.bodyColor")}
      value={paint.color} onChange={color => onPaint({ ...paint, color })} /> : <>
      {!finder && <SelectField label={t("qr-code-generator.gradientRange")} value={paint.space}
        options={[
          { value: 'primitive', label: t("qr-code-generator.perShape") },
          { value: 'symbol', label: t("qr-code-generator.entireBody") },
          { value: 'whole', label: t("qr-code-generator.entireQrCode") },
        ]}
        onValueChange={space => {
          if (space === 'symbol' || space === 'primitive' || space === 'whole') onPaint({ ...paint, space });
        }} />}
      <div className={styles.paintColors} role="group" aria-label={t("qr-code-generator.gradientColors")}>
        <span>{startColor}</span>
        <span>{endColor}</span>
        <div className={styles.paintGradient} data-qr-gradient style={{ backgroundImage: `linear-gradient(to right, ${paint.from}, ${paint.to})` }}>
          <QrColorPicker locale={locale} label={startColor} value={paint.from} onChange={from => onPaint({ ...paint, from })}
            trigger={<button type="button" className={styles.gradientStop}><span style={{ backgroundColor: paint.from }} aria-hidden /></button>} />
          <QrColorPicker locale={locale} label={endColor} value={paint.to} onChange={to => onPaint({ ...paint, to })}
            trigger={<button type="button" className={styles.gradientStop}><span style={{ backgroundColor: paint.to }} aria-hidden /></button>} />
        </div>
      </div>
      {paint.kind === 'linear' && <SliderField label={t("qr-code-generator.gradientAngle")} value={paint.angle}
        min={0} max={360} unit="°" onValueChange={angle => onPaint({ ...paint, angle })} />}
      {paint.kind === 'radial' && <>
        <SliderField label={t("qr-code-generator.centerX")} value={paint.x * 100} min={0} max={100} unit="%"
          onValueChange={value => onPaint({ ...paint, x: value / 100 })} />
        <SliderField label={t("qr-code-generator.centerY")} value={paint.y * 100} min={0} max={100} unit="%"
          onValueChange={value => onPaint({ ...paint, y: value / 100 })} />
        <SliderField label={t("qr-code-generator.gradientRadius")} value={paint.radius * 100} min={1} max={150} unit="%"
          onValueChange={value => onPaint({ ...paint, radius: value / 100 })} />
      </>}
    </>}
    {props.target === 'body' && !whole && (!authoredColors || paint.kind !== 'solid') && <div className={styles.paintLink}>
      <CheckboxField label={t("qr-code-generator.syncWithFinderPatterns")} checked={props.syncFinder} onCheckedChange={props.onSyncFinder} />
    </div>}
  </div>;
}
