import type { Locale } from '../../i18n/locale';
import { CheckboxField } from '../../ui/CheckboxField';
import { SelectField } from '../../ui/SelectField';
import { SliderField } from '../../ui/SliderField';
import { tr } from '../general/ui';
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
  const t = (zh: string, en: string) => tr(locale, zh, en);
  const finder = target === 'finder';
  const authoredColors = props.target === 'body' && props.authoredColors;
  const startColor = t('起始颜色', 'Start color');
  const endColor = t('终止颜色', 'End color');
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
    <QrOptionRow label={finder ? t('定位材料', 'Finder material') : t('填充材料', 'Fill material')} value={paint.kind}
      options={[
        { value: 'solid', label: authoredColors ? t('原始配色', 'Original colors') : t('纯色', 'Solid') },
        { value: 'linear', label: t('线性渐变', 'Linear gradient') },
        { value: 'radial', label: t('径向渐变', 'Radial gradient') },
      ]} onValueChange={changeKind} />
    {paint.kind === 'solid' ? !authoredColors && <QrColorPicker locale={locale}
      label={finder ? t('定位颜色', 'Finder color') : t('主体颜色', 'Body color')}
      value={paint.color} onChange={color => onPaint({ ...paint, color })} /> : <>
      {!finder && <SelectField label={t('渐变范围', 'Gradient range')} value={paint.space}
        options={[
          { value: 'primitive', label: t('逐图元', 'Per shape') },
          { value: 'symbol', label: t('整个内容区', 'Entire body') },
          { value: 'whole', label: t('整张二维码', 'Entire QR code') },
        ]}
        onValueChange={space => {
          if (space === 'symbol' || space === 'primitive' || space === 'whole') onPaint({ ...paint, space });
        }} />}
      <div className={styles.paintColors} role="group" aria-label={t('渐变颜色', 'Gradient colors')}>
        <span>{startColor}</span>
        <span>{endColor}</span>
        <div className={styles.paintGradient} data-qr-gradient style={{ backgroundImage: `linear-gradient(to right, ${paint.from}, ${paint.to})` }}>
          <QrColorPicker locale={locale} label={startColor} value={paint.from} onChange={from => onPaint({ ...paint, from })}
            trigger={<button type="button" className={styles.gradientStop}><span style={{ backgroundColor: paint.from }} aria-hidden /></button>} />
          <QrColorPicker locale={locale} label={endColor} value={paint.to} onChange={to => onPaint({ ...paint, to })}
            trigger={<button type="button" className={styles.gradientStop}><span style={{ backgroundColor: paint.to }} aria-hidden /></button>} />
        </div>
      </div>
      {paint.kind === 'linear' && <SliderField label={t('渐变方向', 'Gradient angle')} value={paint.angle}
        min={0} max={360} unit="°" onValueChange={angle => onPaint({ ...paint, angle })} />}
      {paint.kind === 'radial' && <>
        <SliderField label={t('中心 X', 'Center X')} value={paint.x * 100} min={0} max={100} unit="%"
          onValueChange={value => onPaint({ ...paint, x: value / 100 })} />
        <SliderField label={t('中心 Y', 'Center Y')} value={paint.y * 100} min={0} max={100} unit="%"
          onValueChange={value => onPaint({ ...paint, y: value / 100 })} />
        <SliderField label={t('渐变半径', 'Gradient radius')} value={paint.radius * 100} min={1} max={150} unit="%"
          onValueChange={value => onPaint({ ...paint, radius: value / 100 })} />
      </>}
    </>}
    {props.target === 'body' && !whole && (!authoredColors || paint.kind !== 'solid') && <div className={styles.paintLink}>
      <CheckboxField label={t('与定位图案同步', 'Sync with finder patterns')} checked={props.syncFinder} onCheckedChange={props.onSyncFinder} />
    </div>}
  </div>;
}
