import { Button } from '../../ui/Button';
import { SliderField } from '../../ui/SliderField';
import type { ToolProps } from '../types';
import { tr } from '../general/ui';
import { QrColorPicker } from './QrColorPicker';
import { applyFinderParameter, finderIds, finderRegistry, type FinderRef } from './finders/catalog';
import { renderFinderThumbnail } from './rendering/artwork';
import type { HexColor } from './rendering/paint';
import type { StyleId } from './styles/catalog';
import styles from './qr-finder-controls.module.scss';

type Props = {
  locale: ToolProps['locale'];
  styleId: StyleId;
  finder: FinderRef;
  ink: HexColor;
  onChange: (finder: FinderRef, ink: HexColor) => void;
};

const thumbnails = Object.fromEntries(finderIds.map(id =>
  [id, 'data:image/svg+xml,' + encodeURIComponent(renderFinderThumbnail(id))]));
const compositionTones = [
  { color: '#0b2d97', title: { zh: '风格蓝', en: 'Style blue' } },
  { color: '#171a17', title: { zh: '无色相', en: 'Ink tone' } },
] as const;

export function QrFinderControls({ locale, styleId, finder, ink, onChange }: Props) {
  const t = (zh: string, en: string) => tr(locale, zh, en);
  const definition = finderRegistry[finder.id];
  const title = definition.title[locale];
  const params: Readonly<Record<string, number>> = finder.params;
  const experimental = (id: FinderRef['id']) => finderRegistry[id].status === 'experimental';

  return (
    <section className={styles.catalog} data-qr-finder={finder.id}>
      <div className={styles.finderOptions} role="group" aria-label={t('定位图案', 'Finder patterns')}>
        {finderIds.map(id => {
          const option = finderRegistry[id];
          const name = option.title[locale];
          return <Button key={id} variant="ghost" aria-pressed={id === finder.id} className={styles.finderOption}
            data-qr-finder-option={id}
            aria-label={experimental(id) ? t(name + '（实验）', name + ' (experimental)') : name}
            onClick={() => onChange(option.defaults, ink)}>
            <span className={styles.optionContents}>
              <img src={thumbnails[id]} width={28} height={28} alt="" />
              <span>{name}{experimental(id) && <small>{t('实验', 'Experimental')}</small>}</span>
            </span>
          </Button>;
        })}
      </div>
      <div className={styles.parameters} data-qr-finder-parameters>
        <h3>{t('定位参数', 'Finder parameters')} · {title}</h3>
        {definition.status === 'experimental' && <p className={styles.status}>
          {t('实验图案可能无法识读。请以当前作品的文件验码结果为准。', 'Experimental pattern. Check the current file verification result before use.')}
        </p>}
        <div className={styles.finderActions}>
          <QrColorPicker locale={locale} label={t('定位颜色', 'Finder color')} value={ink}
            onChange={color => onChange(finder, color)} />
          <Button size="sm" onClick={() => onChange(definition.defaults, ink)}>{t('重置定位图案', 'Reset finder')}</Button>
        </div>
        {styleId === 'sp1' && <div className={styles.finderActions} role="group" aria-label={t('定位色相', 'Finder tone')}>
          {compositionTones.map(({ color, title }) => <Button key={color} size="sm" variant="ghost" aria-pressed={ink.toLowerCase() === color}
            onClick={() => onChange(finder, color)}>{title[locale]}</Button>)}
        </div>}
        <div className={styles.sliderGrid}>
          {Object.entries(definition.controls).map(([key, control]) => (
            <SliderField key={finder.id + ':' + key} label={control.label[locale]}
              min={control.min} max={control.max} step={control.step} value={params[key]}
              valueControl={key === 'underlay' ? <span aria-hidden="true">{Math.round(params[key] * 100)}%</span> : undefined}
              onValueChange={value => onChange(applyFinderParameter(finder, key, value), ink)} />
          ))}
        </div>
      </div>
    </section>
  );
}
