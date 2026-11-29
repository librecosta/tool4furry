import { ArrowCounterClockwiseIcon } from '@phosphor-icons/react';
import { Button, IconButton } from '../../ui/Button';
import { SliderField } from '../../ui/SliderField';
import type { ToolProps } from '../types';
import { tr } from '../general/ui';
import { PresetCarousel } from './QrArtworkControls';
import { QrColorPicker } from './QrColorPicker';
import { applyFinderParameter, finderIds, finderRegistry, type FinderId, type FinderRef } from './finders/catalog';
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
  [id, 'data:image/svg+xml,' + encodeURIComponent(renderFinderThumbnail(id))])) as Record<FinderId, string>;
const compositionTones = [
  { color: '#0b2d97', title: { zh: '风格蓝', en: 'Style blue' } },
  { color: '#171a17', title: { zh: '无色相', en: 'Ink tone' } },
] as const;

export function QrFinderControls({ locale, styleId, finder, ink, onChange }: Props) {
  const t = (zh: string, en: string) => tr(locale, zh, en);
  const definition = finderRegistry[finder.id];
  const params: Readonly<Record<string, number>> = finder.params;
  const resetLabel = t('重置定位图案', 'Reset finder');

  return (
    <div className={styles.catalog} data-qr-finder={finder.id}>
      <PresetCarousel label={t('定位图案', 'Finder patterns')} ids={finderIds} selected={finder.id}
        images={thumbnails} titleOf={id => finderRegistry[id].title[locale]}
        onSelect={id => onChange(finderRegistry[id].defaults, ink)} />
      <div className={styles.parameters} data-qr-finder-parameters>
        <div className={styles.colorRow}>
          <QrColorPicker locale={locale} label={t('定位颜色', 'Finder color')} value={ink}
            onChange={color => onChange(finder, color)} />
          <IconButton label={resetLabel} title={resetLabel} variant="ghost" className={styles.reset}
            onClick={() => onChange(definition.defaults, ink)}>
            <ArrowCounterClockwiseIcon size={20} aria-hidden />
          </IconButton>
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
    </div>
  );
}
