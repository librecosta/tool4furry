import { useState } from 'react';
import type { Translate } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { InlineAlert } from '../../ui/InlineAlert';
import { NumberStepper } from '../../ui/NumberStepper';
import { SliderField } from '../../ui/SliderField';
import { SwitchField } from '../../ui/SwitchField';
import { BadgeDimensions, type PhysicalSlider } from './Badge3dSettings';
import { BadgeColorField } from './BadgeColorField';
import { BadgeCutoutSettings } from './BadgeCutoutSettings';
import { BadgeImageImport } from './BadgeImageImport';
import { badgeLimits, contourSource, defaultNameplatePosition, type BadgeFace, type BadgePhysical } from './badge-document';
import { badgeSurface, contourMinimumLength } from './badge-outline';
import { BadgePositionPad } from './BadgePositionPad';
import type { BadgeCutoutControls } from './use-badge-cutout';
import type { BadgeImages } from './use-badge-images';
import s from './workshop.module.scss';

type NumericSetting = 'length' | 'margin' | 'smoothing';

export function BadgeContourSettings({ physical, front, images, cutout, useCharacter, restoreOriginal, update,
  editPhysical, commitPhysical, t, locale }: {
  physical: BadgePhysical;
  front: BadgeFace;
  images: BadgeImages;
  cutout: BadgeCutoutControls;
  useCharacter: () => void;
  restoreOriginal: () => void;
  update: (edit: (physical: BadgePhysical) => BadgePhysical) => void;
  editPhysical: (edit: (physical: BadgePhysical) => BadgePhysical, group: PhysicalSlider) => void;
  commitPhysical: (group: PhysicalSlider) => void;
  t: Translate;
  locale: string;
}) {
  const [draft, setDraft] = useState<{ field: NumericSetting; value: number }>();
  const { contour, contourIssue, contourSettings: settings } = physical;
  const image = contourSource(front);
  const canEditContour = image && contour?.sourceId === image.id && !contourIssue;
  const label = t('fursona-badge-workshop.contourLength');
  const length = physical.contourLength ?? Math.max(physical.width, physical.height);
  const valueOf = (field: NumericSetting, value: number) => draft?.field === field ? draft.value : value;
  const changeNumber = (field: NumericSetting) => (value: number) => setDraft({ field, value });
  const commitNumber = (field: NumericSetting) => (value: number | null) => {
    setDraft(undefined);
    if (value === null || value === (field === 'length' ? length : settings[field])) return;
    update(current => field === 'length' ? { ...current, contourLength: value }
      : { ...current, contourSettings: { ...current.contourSettings, [field]: value } });
  };
  const surface = canEditContour ? badgeSurface(physical) : undefined;

  return <>
    <BadgeImageImport target={['front', 'image']} reference={image} images={images} asCharacter t={t} />
    {!image && !front.fullArtwork && front.image && <Button size="compact" onClick={useCharacter}>
      {t('fursona-badge-workshop.useCharacterImage')}
    </Button>}
    {image && contourIssue && <>
      {contourIssue === 'opaque'
        ? <p className={s.dimensions}>{t('fursona-badge-workshop.contourNeedsCutout')}</p>
        : <InlineAlert tone="danger" announce="polite">{t('fursona-badge-workshop.contourInvalid')}</InlineAlert>}
      {(!cutout.status || cutout.status.side === 'front') &&
        <BadgeCutoutSettings side="front" cutout={cutout} t={t} locale={locale} />}
    </>}
    {image && front.originalImage && <Button size="compact" disabled={!!cutout.status} onClick={restoreOriginal}>
      {t('fursona-badge-workshop.restoreOriginalImage')}
    </Button>}
    {canEditContour && surface && <>
      <NumberStepper label={label} locale={locale} step={0.1} fractionDigits={1}
        value={valueOf('length', length)} min={contourMinimumLength(contour)} max={badgeLimits.dimension.max}
        decreaseLabel={t('fursona-badge-workshop.decreaseDimension', { label })}
        increaseLabel={t('fursona-badge-workshop.increaseDimension', { label })}
        onValueChange={changeNumber('length')} onValueCommitted={commitNumber('length')} />
      <BadgeDimensions width={surface.width} height={surface.height} locale={locale} label={t('fursona-badge-workshop.size')} />
      <SliderField label={t('fursona-badge-workshop.contourMargin')} value={valueOf('margin', settings.margin)}
        min={1} max={6} step={0.5} unit=" mm" onValueChange={changeNumber('margin')} onValueCommitted={commitNumber('margin')} />
      <SliderField label={t('fursona-badge-workshop.contourSmoothing')} value={valueOf('smoothing', settings.smoothing)}
        min={badgeLimits.contourSmoothing.min} max={badgeLimits.contourSmoothing.max} step={badgeLimits.contourSmoothing.step}
        onValueChange={changeNumber('smoothing')} onValueCommitted={commitNumber('smoothing')} />
      <BadgeColorField label={t('fursona-badge-workshop.contourColor')} color={settings.color} t={t} locale={locale}
        change={color => editPhysical(current => ({ ...current, contourSettings: { ...current.contourSettings, color } }), 'contourColor')}
        commit={() => commitPhysical('contourColor')} />
      <SwitchField label={t('fursona-badge-workshop.contourNameplate')} checked={settings.nameplate}
        onCheckedChange={nameplate => update(current => ({ ...current, contourSettings: { ...current.contourSettings, nameplate } }))} />
      {settings.nameplate && <>
        <BadgePositionPad label={t('fursona-badge-workshop.nameplatePosition')} value={settings.nameplatePosition}
          initial={defaultNameplatePosition} t={t} change={nameplatePosition => update(current => ({
            ...current, contourSettings: { ...current.contourSettings, nameplatePosition },
          }))} />
        <BadgeColorField label={t('fursona-badge-workshop.nameplateColor')} color={settings.nameplateColor} t={t} locale={locale}
          change={nameplateColor => editPhysical(current => ({
            ...current, contourSettings: { ...current.contourSettings, nameplateColor },
          }), 'nameplateColor')} commit={() => commitPhysical('nameplateColor')} />
      </>}
    </>}
  </>;
}
