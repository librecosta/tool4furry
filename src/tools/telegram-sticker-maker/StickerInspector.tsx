import { useState, type ReactNode } from 'react';
import { Popover } from '@base-ui/react/popover';
import { ArrowCounterClockwiseIcon, LightningIcon, MagicWandIcon, SparkleIcon } from '@phosphor-icons/react';
import { Button, IconButton } from '../../ui/Button';
import { Accordion } from '../../ui/Disclosure';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { SelectField } from '../../ui/SelectField';
import { SliderField } from '../../ui/SliderField';
import { SwitchField } from '../../ui/SwitchField';
import { HexColorPicker } from '../../ui/color-picker/HexColorPicker';
import { Tooltip } from '../../ui/Tooltip';
import { defaultStickerTarget, defaultWebpQuality, stickerTargets } from './spec';
import { outputDuration, selectedRange, videoRates } from './animation-spec';
import { ClipRangeFields } from './ClipRangeFields';
import { seconds } from './animation-time';
import { type StickerField, type StickerFields, type StickerScope } from './settings';
import { mediaKey, type StickerSession, type StickerView } from './session';
import type { Translate } from '../../i18n/runtime';
import s from './TelegramStickerMaker.module.scss';

const sections = ['removal', 'animation', 'composition', 'appearance', 'encoding', 'fine'] as const;
type Section = typeof sections[number];
const modelLabels = {
  original: 'telegram-sticker-maker.original', u2netp: 'telegram-sticker-maker.quickRemoval', birefnet: 'telegram-sticker-maker.detailedRemoval',
} as const;

function ColorField({ label, value, change, commit }: {
  label: string; value: string; change: (value: string) => void; commit: () => void;
}) {
  return <Popover.Root onOpenChange={open => { if (!open) commit(); }}>
    <Popover.Trigger render={<Button variant="secondary" size="sm" className={s.colorField} aria-label={label}>
      <span className={s.colorSample} style={{ backgroundColor: value }} />{label}<span className={s.hex}>{value.toUpperCase()}</span>
    </Button>} />
    <Popover.Portal>
      <Popover.Positioner className={s.colorPositioner} sideOffset={6} collisionPadding={12}>
        <Popover.Popup className={s.colorPopover} aria-label={label}>
          <div onPointerUp={commit} onKeyUp={commit}>
            <HexColorPicker color={value} onChange={change} label={label} />
          </div>
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>;
}

function FormatControl({ value, onChange, t, className }: {
  value: StickerFields['format']; onChange: (value: StickerFields['format']) => void; t: Translate; className?: string;
}) {
  return <SegmentedControl<StickerFields['format']> label={t('telegram-sticker-maker.format')} value={value} layout="fill" density="compact" className={className}
    items={[{ value: 'auto', label: t('telegram-sticker-maker.auto') }, { value: 'png', label: 'PNG' }, { value: 'webp', label: 'WebP' }]}
    onValueChange={onChange} />;
}

function QualitySlider({ value, onChange, onCommit, t }: {
  value: number; onChange: (value: number) => void; onCommit: () => void; t: Translate;
}) {
  return <SliderField label={t('telegram-sticker-maker.quality')} value={Math.round(value * 100)} unit="%"
    onValueChange={percent => onChange(percent / 100)} onValueCommitted={onCommit} />;
}

export function SingleStickerEncoding({ view, session, t }: {
  view: StickerView; session: StickerSession; t: Translate;
}) {
  const { format, quality } = { ...view.global, ...view.current?.local.fields };
  return <div className={s.fields}>
    <div className={s.outputField}>
      <span>{t('telegram-sticker-maker.format')}</span>
      <FormatControl value={format} onChange={value => session.setSingleFormat(value)} t={t} className={s.outputTrack} />
    </div>
    {format === 'webp' && <QualitySlider value={quality ?? defaultWebpQuality}
      onChange={value => session.setField('current', 'quality', value, true)} onCommit={() => session.commitGesture()} t={t} />}
  </div>;
}

const removalTools = [{ model: 'u2netp', Icon: LightningIcon }, { model: 'birefnet', Icon: SparkleIcon }] as const;

export function StickerRemovalTools({ view, session, t }: { view: StickerView; session: StickerSession; t: Translate }) {
  const item = view.current!;
  const model = item.local.fields.model ?? view.global.model;
  const removeLabel = t('telegram-sticker-maker.forceRemoval');
  return <div className={s.removalTools} role="group" aria-label={t('telegram-sticker-maker.removal')}>
    {removalTools.map(({ model: choice, Icon }) => {
      const label = t(modelLabels[choice]);
      const selected = model === choice;
      return <Tooltip key={choice} content={label}>
        <IconButton size="compact" variant="ghost" label={label} aria-pressed={selected}
          onClick={() => session.setField('current', 'model', selected ? 'original' : choice)}>
          <Icon size={18} aria-hidden />
        </IconButton>
      </Tooltip>;
    })}
    <Tooltip content={removeLabel}>
      <IconButton size="compact" variant="ghost" label={removeLabel}
        disabled={!item.source || item.state === 'queued' || item.state === 'processing'} onClick={() => session.rerun(item.id)}>
        <MagicWandIcon size={18} aria-hidden />
      </IconButton>
    </Tooltip>
  </div>;
}

export function StickerInspector({ view, scope, session, t, singleStatic }: {
  view: StickerView; scope: StickerScope; session: StickerSession; t: Translate; singleStatic: boolean;
}) {
  const [expanded, setExpanded] = useState<Section[]>(() =>
    view.workflow === 'photo' ? ['removal', 'composition', 'appearance']
      : view.workflow === 'animation' ? ['animation', 'composition', 'appearance'] : ['composition', 'appearance']);
  const animating = view.workflow === 'animation';
  const item = view.current!;
  const { global, target } = view;
  const fields = scope === 'global' ? global : { ...global, ...item.local.fields };
  const geometry = item.local.geometry;
  const duration = item.media?.duration;
  const range = duration === undefined ? undefined : selectedRange(duration, geometry.range);
  const factor = stickerTargets[target].edge / stickerTargets[defaultStickerTarget].edge;
  const commit = () => session.commitGesture();
  const set = <K extends StickerField>(field: K, value: StickerFields[K], live = false) => session.setField(scope, field, value, live);
  const pixels = (n: number) => Math.round(n * factor);
  const withOverride = (field: StickerField, label: string, control: ReactNode) => {
    const overridden = scope === 'current' && Object.hasOwn(item.local.fields, field);
    const restore = t('telegram-sticker-maker.restoreField', { name: label });
    return <div className={s.fieldOverride} data-overridden={overridden ? field : undefined}>
      {control}
      {overridden && <Tooltip content={restore}><IconButton size="compact" variant="ghost" className={s.inherit}
        label={restore} onClick={() => session.inherit(field)}><ArrowCounterClockwiseIcon size={16} aria-hidden /></IconButton></Tooltip>}
    </div>;
  };
  const switchField = (field: 'autoTrim' | 'outlineEnabled' | 'shadowEnabled', label: string) => withOverride(field, label,
    <SwitchField label={label} checked={fields[field]} onCheckedChange={value => set(field, value)} />);
  const colorField = (field: 'outlineColor' | 'shadowColor', label: string) => withOverride(field, label,
    <ColorField label={label} value={fields[field]} change={value => set(field, value, true)} commit={commit} />);
  const numeric = (field: 'padding' | 'alphaThreshold' | 'outlineWidth' | 'shadowOpacity' | 'shadowX' | 'shadowY' | 'shadowBlur' | 'speed', label: string,
    { min = 0, max = 100, step, scale = 1, unit, disabled }: { min?: number; max?: number; step?: number; scale?: number; unit?: string; disabled?: boolean }) =>
    withOverride(field, label, <SliderField label={label} min={min} max={max} step={step}
      value={field === 'speed' ? fields.speed : Math.round(fields[field] * scale)}
      zeroOrigin={min < 0} unit={unit} disabled={disabled}
      onValueChange={value => set(field, value / scale, true)} onValueCommitted={commit} />);
  const model = t('telegram-sticker-maker.model');
  const canvas = t('telegram-sticker-maker.canvas');
  const format = t('telegram-sticker-maker.format');
  const qualityMode = t('telegram-sticker-maker.qualityMode');
  const fps = t('telegram-sticker-maker.frameRate');
  const speed = t('telegram-sticker-maker.speed');
  const bitrate = t('telegram-sticker-maker.bitrate');

  const removal = { value: 'removal' as const, title: t('telegram-sticker-maker.removal'), content: <div className={s.fields}>
      {withOverride('model', model, <SelectField label={model} value={fields.model}
        options={Object.entries(modelLabels).map(([value, key]) => ({ value, label: t(key) }))}
        onValueChange={value => { if (value) set('model', value as StickerFields['model']); }} />)}
      {scope === 'current' && fields.model !== 'original' && <Button size="sm" disabled={item.state === 'processing'}
        onClick={() => session.rerun(item.id)}>{t('telegram-sticker-maker.rerun')}</Button>}
    </div> };

  return <Accordion<Section> label={t('telegram-sticker-maker.settings')} value={expanded} onValueChange={setExpanded} multiple items={[
    ...(!singleStatic && view.workflow === 'photo' ? [removal] : []),
    ...(animating ? [{ value: 'animation' as const, title: t('telegram-sticker-maker.animation'), content: <div className={s.fields}>
      {scope === 'current' && duration !== undefined && range && <ClipRangeFields key={mediaKey(item)} t={t} range={range}
        duration={duration} changeRange={next => session.setRange(item.id, next.start === 0 && next.end === duration ? undefined : next)} />}
      {numeric('speed', speed, { min: .25, max: 4, step: .05, unit: '×' })}
      {withOverride('fps', fps, <SelectField label={fps} value={String(fields.fps)}
        options={videoRates.map(value => ({ value: String(value), label: value + ' FPS' }))}
        onValueChange={value => { const rate = videoRates.find(rate => String(rate) === value); if (rate) set('fps', rate); }} />)}
      {scope === 'current' && range && <span className={s.hint}>
        {t('telegram-sticker-maker.outputDuration', { seconds: seconds(outputDuration(range, fields.speed)) })}
      </span>}
    </div> }] : []),
    { value: 'composition', title: t('telegram-sticker-maker.composition'), content: <div className={s.fields}>
      {switchField('autoTrim', t('telegram-sticker-maker.trim'))}
      {target === 'sticker' && withOverride('square', canvas, <SegmentedControl label={canvas} layout="fill" density="compact" value={fields.square}
        items={[{ value: false, label: t('telegram-sticker-maker.autoRatio') }, { value: true, label: t('telegram-sticker-maker.square') }]}
        onValueChange={square => set('square', square)} />)}
      {numeric('padding', t('telegram-sticker-maker.padding'), { max: 30, scale: 100, unit: '%' })}
      {scope === 'current' && <>
        <SliderField label={t('telegram-sticker-maker.positionX')} value={Math.round(geometry.position.x * 100)} unit="%"
          onValueChange={value => session.setGeometry({ position: { ...geometry.position, x: value / 100 } }, true)} onValueCommitted={commit} />
        <SliderField label={t('telegram-sticker-maker.positionY')} value={Math.round(geometry.position.y * 100)} unit="%"
          onValueChange={value => session.setGeometry({ position: { ...geometry.position, y: value / 100 } }, true)} onValueCommitted={commit} />
      </>}
    </div> },
    { value: 'appearance', title: t('telegram-sticker-maker.appearance'), content: <div className={s.fields}>
      {switchField('outlineEnabled', t('telegram-sticker-maker.outline'))}
      {fields.outlineEnabled && <>
        {numeric('outlineWidth', t('telegram-sticker-maker.width'), { max: pixels(26), scale: factor, unit: ' px' })}
        {colorField('outlineColor', t('telegram-sticker-maker.outlineColor'))}
      </>}
      {switchField('shadowEnabled', t('telegram-sticker-maker.shadow'))}
      {fields.shadowEnabled && numeric('shadowOpacity', t('telegram-sticker-maker.opacity'), { scale: 100, unit: '%' })}
    </div> },
    ...(!singleStatic && view.workflow === 'artwork' ? [removal] : []),
    ...(!singleStatic ? [{ value: 'encoding' as const, title: t('telegram-sticker-maker.encoding'), content: <div className={s.fields}>
      {animating ? <>
        {withOverride('bitrate', bitrate, <SegmentedControl label={bitrate} value={fields.bitrate !== null} layout="fill" density="compact"
          items={[{ value: false, label: t('telegram-sticker-maker.auto') }, { value: true, label: t('telegram-sticker-maker.manual') }]}
          onValueChange={manual => set('bitrate', manual ? 500 : null)} />)}
        {fields.bitrate !== null && <SliderField label={bitrate} value={fields.bitrate} min={40} max={2400} step={10} unit=" kbps"
          onValueChange={value => set('bitrate', value, true)} onValueCommitted={commit} />}
      </> : <>
      {withOverride('format', format, <FormatControl value={fields.format} onChange={value => set('format', value)} t={t} />)}
      {fields.format === 'webp' && <>
        {withOverride('quality', qualityMode, <SegmentedControl label={qualityMode} value={fields.quality !== null} layout="fill" density="compact"
          items={[{ value: false, label: t('telegram-sticker-maker.auto') }, { value: true, label: t('telegram-sticker-maker.manual') }]}
          onValueChange={manual => { if (manual !== (fields.quality !== null)) set('quality', manual ? defaultWebpQuality : null); }} />)}
        {fields.quality !== null && <QualitySlider value={fields.quality}
          onChange={value => set('quality', value, true)} onCommit={commit} t={t} />}
      </>}
      </>}
    </div> }] : []),
    { value: 'fine', title: t('telegram-sticker-maker.fine'), content: <div className={s.fields}>
      {numeric('alphaThreshold', t('telegram-sticker-maker.alpha'), { min: 1, max: 255, disabled: !fields.autoTrim })}
      {fields.shadowEnabled && <>
        {colorField('shadowColor', t('telegram-sticker-maker.shadowColor'))}
        {numeric('shadowX', t('telegram-sticker-maker.shadowX'), { min: -pixels(28), max: pixels(28), scale: factor, unit: ' px' })}
        {numeric('shadowY', t('telegram-sticker-maker.shadowY'), { min: -pixels(28), max: pixels(28), scale: factor, unit: ' px' })}
        {numeric('shadowBlur', t('telegram-sticker-maker.blur'), { max: pixels(18), scale: factor, unit: ' px' })}
      </>}
    </div> },
  ]} />;
}
