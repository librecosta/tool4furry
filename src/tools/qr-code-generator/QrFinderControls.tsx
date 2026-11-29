import { Button } from '../../ui/Button';
import { SliderField } from '../../ui/SliderField';
import type { ToolProps } from '../types';
import { tr } from '../general/ui';
import { applyFinderParameter, finderIds, finderRegistry, type FinderRef } from './finders/catalog';
import { renderFinderThumbnail } from './rendering/artwork';
import type { HexColor } from './rendering/paint';
import styles from './qr-studio.module.scss';

type Props = {
  locale: ToolProps['locale'];
  finder: FinderRef;
  ink: HexColor;
  defaultInk: HexColor;
  onChange: (finder: FinderRef, ink: HexColor) => void;
};

const thumbnails = Object.fromEntries(finderIds.map(id =>
  [id, 'data:image/svg+xml,' + encodeURIComponent(renderFinderThumbnail(id))]));

export function QrFinderControls({ locale, finder, ink, defaultInk, onChange }: Props) {
  const t = (zh: string, en: string) => tr(locale, zh, en);
  const definition = finderRegistry[finder.id];
  const title = definition.title[locale];
  const params: Readonly<Record<string, number>> = finder.params;
  const experimental = (id: FinderRef['id']) => finderRegistry[id].status === 'experimental';

  return (
    <details className={styles.creativeDetails} data-qr-finder={finder.id}>
      <summary>{t('定位图案', 'Finder pattern')} · {title}</summary>
      <div className={styles.creativeControls}>
        <div className={styles.finderOptions} role="group" aria-label={t('定位图案', 'Finder patterns')}>
          {finderIds.map(id => {
            const option = finderRegistry[id];
            const name = option.title[locale];
            return <button key={id} type="button" aria-pressed={id === finder.id} className={styles.finderOption}
              aria-label={experimental(id) ? t(name + '（实验）', name + ' (experimental)') : name}
              onClick={() => { if (id !== finder.id) onChange(option.defaults, ink); }}>
              <img src={thumbnails[id]} width={36} height={36} alt="" />
              <span>{name}{experimental(id) && <small>{t('实验', 'Experimental')}</small>}</span>
            </button>;
          })}
        </div>
        {definition.status === 'experimental' && <p className={styles.status}>
          {t('实验图案可能无法识读。请以当前作品的文件验码结果为准。', 'Experimental pattern. Check the current file verification result before use.')}
        </p>}
        <div className={styles.finderActions}>
          <label className={styles.paintColor}>{t('定位颜色', 'Finder color')}
            <input type="color" value={ink}
              onChange={event => onChange(finder, event.target.value as HexColor)} />
          </label>
          <Button onClick={() => onChange(definition.defaults, defaultInk)}>{t('重置定位图案', 'Reset finder')}</Button>
        </div>
        {Object.entries(definition.controls).map(([key, control]) => (
          <SliderField key={finder.id + ':' + key} label={control.label[locale]}
            min={control.min} max={control.max} step={control.step} value={params[key]}
            onValueChange={value => onChange(applyFinderParameter(finder, key, value), ink)} />
        ))}
      </div>
    </details>
  );
}
