import type { ReactNode } from 'react';
import { ArrowCounterClockwiseIcon } from '@phosphor-icons/react';
import type { Translate } from '../../i18n/runtime';
import { IconButton } from '../../ui/Button';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { SliderField } from '../../ui/SliderField';
import { SwitchField } from '../../ui/SwitchField';
import { TextField } from '../../ui/TextField';
import { Tooltip } from '../../ui/Tooltip';
import type { ToolMode } from '../processing-state';
import type { ImageSettings } from './output';
import form from '../../workbench/form-tool-layout.module.scss';
import s from './images.module.scss';

export type Settings = {
  format: ImageSettings['format'];
  resolution: string;
  quality: number;
  color: string;
  transparent: boolean;
};

export const defaults: Settings = {
  format: 'png', resolution: '150', quality: 90, color: '#ffffff', transparent: false,
};

const presets = [72, 150, 300];

export function outputSettings({ format, resolution, quality, color, transparent }: Settings): ImageSettings {
  const dpi = /^\d+$/.test(resolution.trim()) && Number.isSafeInteger(Number(resolution)) ? Number(resolution) : 0;
  return {
    format, dpi, quality: format === 'png' ? defaults.quality : quality,
    background: transparent && format !== 'jpeg' ? 'transparent' : color,
  };
}

export function OutputSettings({ t, mode, settings, onChange, webp, avif, busy, estimate, children }: {
  t: Translate; mode: ToolMode; settings: Settings; onChange: (settings: Settings) => void;
  webp: boolean; avif?: boolean; busy: boolean; estimate: ReactNode; children: ReactNode;
}) {
  const { format, resolution, color, transparent } = settings;
  const { dpi, quality, background } = outputSettings(settings);
  const advanced = mode === 'advanced';
  const custom = [
    dpi && !presets.includes(dpi) ? dpi + ' DPI' : '',
    quality !== defaults.quality ? quality + '%' : '',
    background === 'transparent' ? t('pdf-to-images.transparent') : background !== defaults.color ? color.toUpperCase() : '',
  ].filter(Boolean);
  const reset = <Tooltip content={t('pdf-to-images.reset')}>
    <IconButton size="compact" variant="ghost" label={t('pdf-to-images.reset')} disabled={busy}
      onClick={() => onChange(defaults)}><ArrowCounterClockwiseIcon size={18} aria-hidden /></IconButton>
  </Tooltip>;

  return <div className={form.settingsPanel}>
    <div className={s.field}>
      <span>{t('pdf-to-images.format')}</span>
      <SegmentedControl<Settings['format']> layout="fill" label={t('pdf-to-images.format')} density="compact"
        disabled={busy} value={format} onValueChange={value => onChange({ ...settings, format: value })}
        items={[
          { value: 'png', label: 'PNG' }, { value: 'jpeg', label: 'JPEG' },
          ...(avif && (advanced || format === 'avif') ? [{ value: 'avif' as const, label: 'AVIF' }] : []),
          ...(webp ? [{ value: 'webp' as const, label: 'WebP' }] : []),
        ]} />
    </div>
    <div className={s.field}>
      <span>{t('pdf-to-images.resolution')}</span>
      <SegmentedControl label={t('pdf-to-images.resolution')} value={dpi} disabled={busy} layout="fill" density="compact"
        items={presets.map(value => ({ value, label: value + ' DPI' }))}
        onValueChange={value => onChange({ ...settings, resolution: String(value) })} />
      {advanced && <TextField label={t('pdf-to-images.dpi')} inputMode="numeric" value={resolution}
        disabled={busy} error={!dpi ? t('pdf-to-images.invalid') : undefined}
        onChange={value => onChange({ ...settings, resolution: value })} />}
      {estimate}
    </div>
    {advanced && <>
      {format !== 'png' && <SliderField label={t('pdf-to-images.quality')} min={1} max={100} unit="%" step={1}
        accent="lavender" density="compact" disabled={busy} value={quality}
        onValueChange={value => onChange({ ...settings, quality: value })} />}
      {format !== 'jpeg' && <SwitchField label={t('pdf-to-images.transparent')} checked={transparent}
        disabled={busy} onCheckedChange={value => onChange({ ...settings, transparent: value })} />}
      {background !== 'transparent' && <label className={s.color}>
        {t('pdf-to-images.color')}
        <span aria-hidden>{color.toUpperCase()}</span>
        <input type="color" value={color} disabled={busy}
          onChange={event => onChange({ ...settings, color: event.currentTarget.value })} />
      </label>}
    </>}
    {!advanced && (custom.length > 0 || !dpi) && <div className={s.custom}>
      <span>{dpi ? [t('pdf-to-images.custom'), ...custom].join(' · ') : t('pdf-to-images.invalid')}</span>
      {reset}
    </div>}
    {children}
  </div>;
}
