import type { Translate } from '../../i18n/runtime';
import { NumberStepper } from '../../ui/NumberStepper';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { SliderField } from '../../ui/SliderField';
import { SwitchField } from '../../ui/SwitchField';
import { TextField } from '../../ui/TextField';
import controls from '../../ui/controls.module.scss';
import { BadgeColorField } from './BadgeColorField';
import { BadgeImageImport } from './BadgeImageImport';
import { lanyardLimits, lanyardStripeCounts, type ImagePosition, type Lanyard,
  type LanyardPrint, type LanyardSide } from './badge-document';
import type { BadgeImages } from './use-badge-images';
import s from './workshop.module.scss';

const measurements = [
  { field: 'width', label: 'fursona-badge-workshop.ribbonWidth', presets: [10, 15, 20, 25, 30], step: 0.1 },
  { field: 'length', label: 'fursona-badge-workshop.ribbonLength', presets: [600, 750, 870, 900, 1000], step: 1 },
] as const;
const printAngles = [-45, -30, -15, 0, 15, 30, 45];
type LanyardFields = {
  lanyard: Lanyard;
  edit: (changes: Partial<Lanyard>, group?: string) => void;
  commit: (group: string) => void;
  locale: string;
  t: Translate;
};

export function LanyardSizeSettings({ lanyard, edit, commit, locale, t }: LanyardFields) {
  return measurements.map(({ field, label, presets, step }) => {
    const name = t(label);
    return <div className={s.imageImport} key={field}>
      <SegmentedControl<number> label={name} layout="fill" density="compact" value={lanyard[field]}
        items={presets.map(value => ({ value, label: value }))} onValueChange={value => edit({ [field]: value })} />
      <NumberStepper label={name} value={lanyard[field]} {...lanyardLimits[field]} step={step} locale={locale}
        fractionDigits={field === 'width' ? 1 : 0}
        decreaseLabel={t('fursona-badge-workshop.decreaseDimension', { label: name })}
        increaseLabel={t('fursona-badge-workshop.increaseDimension', { label: name })}
        onValueChange={value => edit({ [field]: value }, field)} onValueCommitted={() => commit(field)} />
    </div>;
  });
}

export function LanyardPrintSettings({ lanyard, side, edit, editPrint, commit, images, locale, t }: LanyardFields & {
  side: LanyardSide;
  editPrint: (side: LanyardSide, change: (print: LanyardPrint) => LanyardPrint, group?: string) => void;
  images: BadgeImages;
}) {
  const print = lanyard[side];
  const { mode, imagePosition } = print;
  const change = (change: Partial<LanyardPrint>, group?: string) =>
    editPrint(side, current => ({ ...current, ...change }), group && `${side}:${group}`);
  const commitPrint = (field: string) => commit(`${side}:${field}`);
  const position = (change: Partial<ImagePosition>, field?: string) =>
    editPrint(side, current => ({ ...current, imagePosition: { ...current.imagePosition, ...change } }),
      field && `${side}:${field}`);
  const positionSlider = (field: 'scale' | 'offsetX' | 'offsetY') => ({
    value: Math.round(imagePosition[field] * 100), unit: '%',
    onValueChange: (value: number) => position({ [field]: value / 100 }, field),
    onValueCommitted: () => commitPrint(field),
  });
  const color = (field: 'color' | 'ink') => ({
    color: print[field], locale, t, change: (value: string) => change({ [field]: value }, field), commit: () => commitPrint(field),
  });
  const showPeriod = mode !== 'solid' && (mode !== 'stripe' || print.stripe === 'transverse');
  const editInside = side === 'inner';
  const stripeCountLabel = t('fursona-badge-workshop.stripeCount');

  return (
    <>
      {editInside && <SwitchField label={t('fursona-badge-workshop.reuseOuter')} checked={lanyard.reuseOuter}
        onCheckedChange={reuseOuter => edit({ reuseOuter })} />}
      {!(editInside && lanyard.reuseOuter) && <>
        <SegmentedControl label={t('fursona-badge-workshop.printMode')} layout="fill" density="compact" value={mode} items={[
          { value: 'solid', label: t('fursona-badge-workshop.solidPrint') },
          { value: 'stripe', label: t('fursona-badge-workshop.stripePrint') },
          { value: 'typography', label: t('fursona-badge-workshop.typePrint') },
          { value: 'pattern', label: t('fursona-badge-workshop.patternPrint') },
        ]} onValueChange={mode => change({ mode })} />
        <BadgeColorField key={side + ':base'} label={t('fursona-badge-workshop.lanyardColor')} {...color('color')} />
        {(mode === 'stripe' || mode === 'typography') &&
          <BadgeColorField key={side + ':ink'} label={t('fursona-badge-workshop.printColor')} {...color('ink')} />}
        {mode === 'stripe' && <>
          <SegmentedControl label={t('fursona-badge-workshop.stripeDirection')} layout="fill"
            value={print.stripe} items={[
              { value: 'longitudinal', label: t('fursona-badge-workshop.longitudinal') },
              { value: 'transverse', label: t('fursona-badge-workshop.transverse') },
            ]} onValueChange={stripe => change({ stripe })} />
          <div className={controls.field}>
            <span aria-hidden="true">{stripeCountLabel}</span>
            <SegmentedControl label={stripeCountLabel} layout="fill" density="compact"
              value={print.stripeCount} items={lanyardStripeCounts.map(value => ({ value, label: value }))}
              onValueChange={stripeCount => change({ stripeCount })} />
          </div>
        </>}
        {mode === 'typography' && <>
          <TextField label={t('fursona-badge-workshop.printText')} value={print.text}
            onChange={text => change({ text }, 'text')} onBlur={() => commitPrint('text')} />
          <SliderField label={t('fursona-badge-workshop.printTextSize')} min={15} max={90} unit="%"
            value={print.textSize} onValueChange={textSize => change({ textSize }, 'textSize')}
            onValueCommitted={() => commitPrint('textSize')} />
        </>}
        {mode === 'pattern' && <>
          <BadgeImageImport target={[side, 'pattern']} reference={print.image} images={images} t={t} />
          {print.image && <>
            <SegmentedControl label={t('fursona-badge-workshop.imageFit')} layout="fill" value={imagePosition.fit} items={[
              { value: 'contain', label: t('fursona-badge-workshop.contain') },
              { value: 'cover', label: t('fursona-badge-workshop.cover') },
            ]} onValueChange={fit => position({ fit })} />
            <SliderField label={t('fursona-badge-workshop.imageScale')} min={25} max={300} {...positionSlider('scale')} />
            <SliderField label={t('fursona-badge-workshop.patternX')} min={-100} max={100} {...positionSlider('offsetX')} />
            <SliderField label={t('fursona-badge-workshop.patternY')} min={-100} max={100} {...positionSlider('offsetY')} />
          </>}
        </>}
        {showPeriod && <SliderField label={t('fursona-badge-workshop.printPeriod')} {...lanyardLimits.period} step={1}
          unit=" mm" value={print.period} onValueChange={period => change({ period }, 'period')}
          onValueCommitted={() => commitPrint('period')} />}
        {(mode === 'typography' || mode === 'pattern') && <>
          <SliderField label={t('fursona-badge-workshop.printAngle')} {...lanyardLimits.angle} unit="°" zeroOrigin density="compact"
            value={print.angle ?? 0} onValueChange={angle => change({ angle }, 'angle')}
            onValueCommitted={() => commitPrint('angle')} />
          <SegmentedControl label={t('fursona-badge-workshop.printAnglePresets')} layout="fill" density="compact"
            value={print.angle ?? 0} items={printAngles.map(value => ({ value, label: value + '°' }))}
            onValueChange={angle => change({ angle })} />
          <SegmentedControl label={t('fursona-badge-workshop.printDirection')} layout="fill" value={print.direction} items={[
            { value: 'forward', label: t('fursona-badge-workshop.forward') },
            { value: 'reverse', label: t('fursona-badge-workshop.reverse') },
          ]} onValueChange={direction => change({ direction })} />
        </>}
      </>}
    </>
  );
}
