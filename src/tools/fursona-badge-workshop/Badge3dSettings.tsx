import type { Translate } from '../../i18n/runtime';
import { NumberStepper } from '../../ui/NumberStepper';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { SliderField } from '../../ui/SliderField';
import {
  badgeHoleLimits, badgeLimits, badgePhysical, setBadgeHole, type BadgeEdges, type BadgePhysical, type BadgeShape, type BadgeSize,
  type Orientation,
} from './badge-document';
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
const edgeLabels = {
  short: 'fursona-badge-workshop.shortEdge', long: 'fursona-badge-workshop.longEdge',
} as const;

export type PhysicalSlider = 'thickness' | 'cornerRadius' | 'holeDiameter' | 'holeInset' |
  'contourColor' | 'contourMargin' | 'contourSmoothing' | 'contourLength';

export function Badge3dSettings({ physical, editPhysical, commitPhysical,
  shape, selectShape, contourSource, contourStatus, generateContour, locale, t }: {
  physical: BadgePhysical;
  editPhysical: (update: (physical: BadgePhysical) => BadgePhysical, group?: PhysicalSlider) => void;
  commitPhysical: (group: PhysicalSlider) => void;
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
  );
}
