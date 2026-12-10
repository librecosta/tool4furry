import type { Translate } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { InlineAlert } from '../../ui/InlineAlert';
import { NumberStepper } from '../../ui/NumberStepper';
import { SliderField } from '../../ui/SliderField';
import { SwitchField } from '../../ui/SwitchField';
import { BadgeColorField } from './BadgeColorField';
import type { PhysicalSlider } from './Badge3dSettings';
import { badgeLimits, type BadgePhysical, type ContourSettings } from './badge-document';
import { contourMinimumLength } from './badge-outline';
import s from './workshop.module.scss';

export type ContourStatus = 'working' | 'unusable';

export function BadgeContourSettings({ physical, sourceId, status, generate, edit, commit, t, locale }: {
  physical: BadgePhysical; sourceId?: string; status?: ContourStatus; generate: () => void;
  edit: (update: (physical: BadgePhysical) => BadgePhysical, group?: PhysicalSlider) => void;
  commit: (group: PhysicalSlider) => void; t: Translate; locale: string;
}) {
  const { contour, contourSettings: settings } = physical;
  const label = t('fursona-badge-workshop.contourLength');
  const change = (values: Partial<ContourSettings>, group?: PhysicalSlider) =>
    edit(current => ({ ...current, contourSettings: { ...current.contourSettings, ...values } }), group);
  return <>
    <NumberStepper label={label} locale={locale} step={0.1} fractionDigits={1}
      value={physical.contourLength ?? Math.max(physical.width, physical.height)}
      min={contour ? contourMinimumLength(contour) : badgeLimits.dimension.min} max={badgeLimits.dimension.max}
      decreaseLabel={t('fursona-badge-workshop.decreaseDimension', { label })}
      increaseLabel={t('fursona-badge-workshop.increaseDimension', { label })}
      onValueChange={contourLength => edit(current => ({ ...current, contourLength }), 'contourLength')}
      onValueCommitted={() => commit('contourLength')} />
    <SliderField label={t('fursona-badge-workshop.contourMargin')} value={settings.margin} min={1} max={6} step={0.5} unit=" mm"
      onValueChange={margin => change({ margin }, 'contourMargin')} onValueCommitted={() => commit('contourMargin')} />
    <SliderField label={t('fursona-badge-workshop.contourSmoothing')} value={settings.smoothing} min={0} max={5} step={1}
      onValueChange={smoothing => change({ smoothing }, 'contourSmoothing')}
      onValueCommitted={() => commit('contourSmoothing')} />
    <SwitchField label={t('fursona-badge-workshop.contourNameplate')} checked={settings.nameplate}
      onCheckedChange={nameplate => change({ nameplate })} />
    <BadgeColorField label={t('fursona-badge-workshop.contourColor')} color={settings.color} t={t} locale={locale}
      change={color => change({ color }, 'contourColor')} commit={() => commit('contourColor')} />
    <Button size="compact" variant="primary" loading={status === 'working'} disabled={!sourceId} onClick={generate}>
      {t(contour ? 'fursona-badge-workshop.regenerateContour' : 'fursona-badge-workshop.generateContour')}
    </Button>
    {sourceId && contour && <p className={s.dimensions}>{t(contour.sourceId === sourceId
      ? 'fursona-badge-workshop.contourUpdate' : 'fursona-badge-workshop.contourSourceChanged')}</p>}
    {!sourceId && <p className={s.dimensions}>{t('fursona-badge-workshop.contourNeedsImage')}</p>}
    {status === 'unusable' && <InlineAlert tone="danger" announce="polite">{t('fursona-badge-workshop.contourInvalid')}</InlineAlert>}
  </>;
}
