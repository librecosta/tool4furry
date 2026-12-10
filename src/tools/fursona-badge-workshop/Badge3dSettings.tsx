import type { Translate } from '../../i18n/runtime';
import { NumberStepper } from '../../ui/NumberStepper';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { SliderField } from '../../ui/SliderField';
import { SwitchField } from '../../ui/SwitchField';
import {
  badgeHoleLimits, badgeLimits, badgePhysical, setBadgeHole, type BadgeEdges, type BadgePhysical, type BadgeShape, type BadgeSize,
  type Finish, type Orientation,
} from './badge-document';
import type { BadgeObservation } from './badge-scene';
import { badgeSurface } from './badge-outline';
import { BadgeContourSettings, type ContourStatus } from './BadgeContourSettings';
import s from './workshop.module.scss';

const orientationLabels = {
  portrait: 'fursona-badge-workshop.portrait', landscape: 'fursona-badge-workshop.landscape',
} as const;
const sizeLabels = {
  standard: 'fursona-badge-workshop.standard', art: 'fursona-badge-workshop.art',
  large: 'fursona-badge-workshop.large', custom: 'fursona-badge-workshop.custom',
} as const;
const finishLabels = {
  glossy: 'fursona-badge-workshop.glossy', matte: 'fursona-badge-workshop.matte',
  frosted: 'fursona-badge-workshop.frosted', grain: 'fursona-badge-workshop.grain',
} as const;
const lightingLabels = {
  studio: 'fursona-badge-workshop.studio', soft: 'fursona-badge-workshop.soft', side: 'fursona-badge-workshop.side',
} as const;
const backgroundLabels = {
  light: 'fursona-badge-workshop.light', gray: 'fursona-badge-workshop.gray', dark: 'fursona-badge-workshop.dark',
} as const;
const edgeLabels = {
  short: 'fursona-badge-workshop.shortEdge', long: 'fursona-badge-workshop.longEdge',
} as const;

export type PhysicalSlider = 'thickness' | 'cornerRadius' | 'holeDiameter' | 'holeInset' |
  'contourColor' | 'contourMargin' | 'contourSmoothing' | 'contourLength';

export function Badge3dSettings({ physical, finish, observation, showLanyard, editPhysical, commitPhysical,
  changeFinish, changeObservation, changeLanyard, shape, selectShape, contourSource, contourStatus, generateContour, locale, t }: {
  physical: BadgePhysical;
  finish: Finish;
  observation: BadgeObservation;
  showLanyard: boolean;
  editPhysical: (update: (physical: BadgePhysical) => BadgePhysical, group?: PhysicalSlider) => void;
  commitPhysical: (group: PhysicalSlider) => void;
  changeFinish: (value: Finish) => void;
  changeObservation: (change: Partial<BadgeObservation>) => void;
  changeLanyard: (visible: boolean) => void;
  shape: BadgeShape;
  selectShape: (shape: BadgeShape) => void;
  contourSource?: string;
  contourStatus?: ContourStatus;
  generateContour: () => void;
  locale: string;
  t: Translate;
}) {
  const dimensions = new Intl.NumberFormat(locale);
  const surface = badgeSurface(physical);
  const sizeLabel = t('fursona-badge-workshop.size');
  const { customSize } = physical;
  const { diameter, inset } = badgeHoleLimits(physical, physical.hole.radius);
  const cornerMax = Math.min(badgeLimits.cornerRadius, physical.width / 2, physical.height / 2);
  const previewPhysical = (field: 'thickness' | 'cornerRadius') => (value: number) =>
    editPhysical(current => ({ ...current, [field]: value }), field);

  return (
    <>
      <section className={s.panel} aria-label={t('fursona-badge-workshop.specifications')}>
        <h2 className={s.panelTitle}>{t('fursona-badge-workshop.specifications')}</h2>
        <SegmentedControl label={t('fursona-badge-workshop.shape')} value={shape} layout="fill"
          items={[
            { value: 'rectangle', label: t('fursona-badge-workshop.rectangle') },
            { value: 'silhouette', label: t('fursona-badge-workshop.silhouette') },
            { value: 'crest', label: t('fursona-badge-workshop.crest') },
          ]} onValueChange={selectShape} />
        {shape === 'silhouette' ? <BadgeContourSettings physical={physical} sourceId={contourSource} status={contourStatus}
          generate={generateContour} edit={editPhysical} commit={commitPhysical} t={t} locale={locale} /> : <>
        <SegmentedControl label={t('fursona-badge-workshop.orientation')} value={physical.orientation} layout="fill"
          items={(Object.keys(orientationLabels) as Orientation[]).map(value => ({ value, label: t(orientationLabels[value]) }))}
          onValueChange={orientation => editPhysical(current => badgePhysical(current.preset, orientation, current))} />
        <SegmentedControl label={sizeLabel} value={physical.preset} layout="fill"
          items={(Object.keys(sizeLabels) as BadgeSize[]).map(value => ({ value, label: t(sizeLabels[value]) }))}
          onValueChange={size => editPhysical(current => badgePhysical(size, current.orientation, current))} />
        {physical.preset === 'custom' && customSize && (
          <div className={s.fieldPair}>
            {(Object.keys(edgeLabels) as (keyof BadgeEdges)[]).map(edge => {
              const label = t(edgeLabels[edge]);
              return <NumberStepper key={edge} label={label} value={customSize[edge]} locale={locale}
                min={edge === 'short' ? badgeLimits.dimension.min : customSize.short}
                max={edge === 'long' ? badgeLimits.dimension.max : customSize.long}
                step={0.1} fractionDigits={1}
                decreaseLabel={t('fursona-badge-workshop.decreaseDimension', { label })}
                increaseLabel={t('fursona-badge-workshop.increaseDimension', { label })}
                onValueChange={value => editPhysical(current => {
                  if (current.preset !== 'custom' || !current.customSize) return current;
                  return badgePhysical('custom', current.orientation, current, { ...current.customSize, [edge]: value });
                })} />;
            })}
          </div>
        )}
        </>}
        <output className={s.dimensions} aria-label={sizeLabel}>
          {dimensions.format(surface.width)} × {dimensions.format(surface.height)} mm
        </output>
        <SliderField label={t('fursona-badge-workshop.thickness')} value={physical.thickness}
          {...badgeLimits.thickness} unit=" mm" onValueChange={previewPhysical('thickness')}
          onValueCommitted={() => commitPhysical('thickness')} />
        {shape === 'rectangle' && <SliderField label={t('fursona-badge-workshop.cornerRadius')} value={Math.min(physical.cornerRadius, cornerMax)}
          min={0} max={cornerMax} step={0.1} unit=" mm" onValueChange={previewPhysical('cornerRadius')}
          onValueCommitted={() => commitPhysical('cornerRadius')} />}
        {shape !== 'silhouette' && <>
        <SliderField label={t('fursona-badge-workshop.holeDiameter')} value={physical.hole.radius * 2}
          {...diameter} step={0.2} unit=" mm"
          onValueChange={value => editPhysical(current => setBadgeHole(current, { radius: value / 2 }), 'holeDiameter')}
          onValueCommitted={() => commitPhysical('holeDiameter')} />
        <SliderField label={t('fursona-badge-workshop.holeInset')} value={physical.hole.topInset}
          {...inset} step={0.1} unit=" mm"
          onValueChange={value => editPhysical(current => setBadgeHole(current, { topInset: value }), 'holeInset')}
          onValueCommitted={() => commitPhysical('holeInset')} />
        </>}
      </section>

      <section className={s.panel} aria-label={t('fursona-badge-workshop.finish')}>
        <h2 className={s.panelTitle}>{t('fursona-badge-workshop.finish')}</h2>
        <SegmentedControl label={t('fursona-badge-workshop.finish')} value={finish} layout="fill"
          items={(Object.keys(finishLabels) as Finish[]).map(value => ({ value, label: t(finishLabels[value]) }))}
          onValueChange={changeFinish} />
      </section>

      <section className={s.panel} aria-label={t('fursona-badge-workshop.observation')}>
        <h2 className={s.panelTitle}>{t('fursona-badge-workshop.observation')}</h2>
        <SegmentedControl label={t('fursona-badge-workshop.lighting')} value={observation.lighting} layout="fill"
          items={(Object.keys(lightingLabels) as BadgeObservation['lighting'][]).map(value => ({ value, label: t(lightingLabels[value]) }))}
          onValueChange={lighting => changeObservation({ lighting })} />
        <SegmentedControl label={t('fursona-badge-workshop.sceneBackground')} value={observation.background} layout="fill"
          items={(Object.keys(backgroundLabels) as BadgeObservation['background'][]).map(value => ({ value, label: t(backgroundLabels[value]) }))}
          onValueChange={background => changeObservation({ background })} />
      </section>

      <div className={s.panel}>
        <SwitchField label={t('fursona-badge-workshop.showLanyard')} checked={showLanyard} onCheckedChange={changeLanyard} />
      </div>
    </>
  );
}
