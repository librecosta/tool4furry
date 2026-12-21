import { useAvifSupport } from '../image/use-avif-support';
import { useState } from 'react';
import { ArrowCounterClockwiseIcon } from '@phosphor-icons/react';
import { IconButton } from '../../ui/Button';
import { Tooltip } from '../../ui/Tooltip';
import { TextField } from '../../ui/TextField';
import { SelectField } from '../../ui/SelectField';
import { SliderField } from '../../ui/SliderField';
import { SegmentedControl } from '../../ui/SegmentedControl';
import imageStyles from '../image/image-workbench.module.scss';
import form from '../../workbench/form-tool-layout.module.scss';
import { isLossy, recommendedQuality, validPagePrefix, type ComicImageFormat, type ExportSettings as Settings } from './export-settings';
import type { ComicLabels } from './messages';
import s from './styles.module.scss';

export function ComicExportSettings({settings, configure, pdf, avifIssue, cbz, t}: {
  settings: Settings; configure: (patch: Partial<Settings>) => void; pdf: boolean; cbz: boolean;
  avifIssue?: 'avifDevice' | 'avifBudget'; t: ComicLabels;
}) {
  const [advanced, setAdvanced] = useState(false);
  const avif = useAvifSupport();
  if (pdf) return <h2 className={form.settingsTitle}>{t.exportSettings}</h2>;
  const lossy = isLossy(settings.format) ? settings.format : undefined;
  const quality = lossy ? settings.qualities[lossy] : undefined;
  const setQuality = (value: number) => {if (lossy) configure({qualities: {...settings.qualities, [lossy]: value}});};
  return <div data-comic-parameters={advanced ? 'advanced' : 'quick'} className={s.stack}>
    <div className={form.settingsHeader}>
      <h2 className={form.settingsTitle}>{t.exportSettings}</h2>
      <SegmentedControl label={t.parameterModes} value={advanced}
        items={[
          { value: false, label: t.quick },
          { value: true, label: t.advanced },
        ]}
        onValueChange={setAdvanced}/>
    </div>
    <div className={s.exportFields}>
      <TextField label={t.prefix} value={settings.prefix} onChange={prefix => configure({prefix})} error={validPagePrefix(settings.prefix) ? undefined : t.prefixError} spellCheck={false}/>
      <SelectField appearance="quiet" label={t.imageFormat} value={settings.format} onValueChange={format => configure({format: format as ComicImageFormat})}
        options={(['original','jpeg','png','webp','avif'] as const).map(value => ({value, label: value === 'original' ? t.keepOriginal : value.toUpperCase(), disabled: value === 'avif' && (!avif || !!avifIssue)}))}/>
    </div>
    {lossy && (!advanced ? <fieldset className={imageStyles.group}><legend className={imageStyles.legend}>{t.strength} · {quality}%</legend>
      <SegmentedControl label={t.strength} value={settings.qualities[lossy]} className={`${s.row} ${imageStyles.inlineSegments}`}
        items={(['light', 'balanced', 'strong'] as const).map(strength => ({
          value: recommendedQuality(lossy, strength),
          label: t[strength],
        }))}
        onValueChange={setQuality}/>
    </fieldset> : <div className={[s.exportTuning, settings.format === 'jpeg' && s.jpegTuning].filter(Boolean).join(' ')}>
      <SliderField label={t.quality} value={quality!} onValueChange={setQuality} min={1} max={100} unit="%" accent="lavender"
        valueControl={<div className={s.qualityValue}><span>{quality}%</span><Tooltip content={t.recommend}><IconButton label={t.recommend} className={[s.action, s.exportSecondary, s.restoreQuality].filter(Boolean).join(' ')} onClick={() => setQuality(recommendedQuality(lossy))}><ArrowCounterClockwiseIcon size={18}/></IconButton></Tooltip></div>}/>
      {settings.format === 'jpeg' && <div className={s.jpegBackground}><TextField label={t.background} value={settings.jpegBackground} onChange={jpegBackground => configure({jpegBackground})}
        error={/^#[0-9a-f]{6}$/i.test(settings.jpegBackground) ? undefined : t.backgroundError} maxLength={7} spellCheck={false}/></div>}
    </div>)}
    {!advanced && settings.format === 'jpeg' && !/^#[0-9a-f]{6}$/i.test(settings.jpegBackground) && <p role="alert" className={[imageStyles.note, s.error].filter(Boolean).join(' ')}>{t.backgroundError}</p>}
    {settings.format === 'avif' && avifIssue && <p role="alert" className={[imageStyles.note, s.error].filter(Boolean).join(' ')}>{t[avifIssue]}</p>}
    {cbz && ['webp','avif'].includes(settings.format) && <p className={imageStyles.note}>{t.readerFormats}</p>}
  </div>;
}
