import { translator } from '../../i18n/runtime';
import { ArrowCounterClockwiseIcon } from '@phosphor-icons/react';
import { Button, IconButton } from '../../ui/Button';
import { SliderField } from '../../ui/SliderField';
import type { ToolProps } from '../types';

import { PresetCarousel } from './QrArtworkControls';
import { QrPaintControls } from './QrPaintControls';
import { applyFinderParameter, finderIds, finderRegistry, type FinderId, type FinderRef } from './finders/catalog';
import { renderFinderThumbnail } from './rendering/artwork';
import type { Paint } from './rendering/paint';
import type { StyleId } from './styles/catalog';
import styles from './qr-finder-controls.module.scss';

type Props = {
  locale: ToolProps['locale'];
  styleId: StyleId;
  finder: FinderRef;
  paint: Paint;
  linked: boolean;
  onChange: (finder: FinderRef, paint: Paint) => void;
};

const thumbnails = Object.fromEntries(finderIds.map(id =>
  [id, 'data:image/svg+xml,' + encodeURIComponent(renderFinderThumbnail(id))])) as Record<FinderId, string>;
const compositionTones = [
  { color: '#0b2d97', title: "qr-code-generator.styleBlue" },
  { color: '#171a17', title: "qr-code-generator.inkTone" },
] as const;

export function QrFinderControls({ locale, styleId, finder, paint, linked, onChange }: Props) {
  const t = translator(locale);
  const definition = finderRegistry[finder.id];
  const params: Readonly<Record<string, number>> = finder.params;
  const resetLabel = t("qr-code-generator.resetFinder");

  return (
    <div className={styles.catalog} data-qr-finder={finder.id}>
      <PresetCarousel label={t("qr-code-generator.finderPatterns")} ids={finderIds} selected={finder.id}
        images={thumbnails} titleOf={id => t(finderRegistry[id].title)}
        onSelect={id => onChange(finderRegistry[id].defaults, paint)} />
      <div className={styles.parameters} data-qr-finder-parameters>
        <div className={styles.colorRow}>
          {linked ? <span className={styles.linked}>{t("qr-code-generator.colorFollowsTheBody")}</span>
            : <QrPaintControls target="finder" locale={locale} paint={paint} onPaint={paint => onChange(finder, paint)} />}
          <IconButton label={resetLabel} title={resetLabel} variant="ghost" className={styles.reset}
            onClick={() => onChange(definition.defaults, paint)}>
            <ArrowCounterClockwiseIcon size={20} aria-hidden />
          </IconButton>
        </div>
        {!linked && styleId === 'sp1' && paint.kind === 'solid' && <div className={styles.finderActions} role="group" aria-label={t("qr-code-generator.finderTone")}>
          {compositionTones.map(({ color, title }) => <Button key={color} size="sm" variant="ghost"
            aria-pressed={paint.color.toLowerCase() === color}
            onClick={() => onChange(finder, { kind: 'solid', color })}>{t(title)}</Button>)}
        </div>}
        <div className={styles.sliderGrid}>
          {Object.entries(definition.controls).map(([key, control]) => (
            <SliderField key={finder.id + ':' + key} label={t(control.label)}
              min={control.min} max={control.max} step={control.step} value={params[key]}
              valueControl={key === 'underlay' ? <span aria-hidden="true">{Math.round(params[key] * 100)}%</span> : undefined}
              onValueChange={value => onChange(applyFinderParameter(finder, key, value), paint)} />
          ))}
        </div>
      </div>
    </div>
  );
}
