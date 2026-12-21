import { useEffect, useRef, useState } from 'react';
import { Button } from '../../ui/Button';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { SelectField } from '../../ui/SelectField';
import { saveBlob } from '../general/ui';
import { icoSizes, websiteSizes, type IconSize } from '../image/ico';
import type { IconSource } from '../image/ico-reader';
import type { ConverterMessages } from './messages';
import type { EncodeSettings } from './presets';
import s from './converter.styles.module.scss';

export function IconSettings({ settings, update, t }: {
  settings: EncodeSettings; update: (patch: Partial<EncodeSettings>) => void; t: ConverterMessages;
}) {
  const sizes = settings.sizes!;
  const preset = sizes.join() === icoSizes.join() ? 'general' : sizes.join() === websiteSizes.join() ? 'website' : 'custom';
  function toggle(size: IconSize) {
    const next = icoSizes.filter(value => sizes.includes(value) !== (value === size));
    if (next.length) update({ sizes: next });
  }
  return <>
    <div className={s.options}>
      <Button size="sm" variant={preset === 'general' ? 'primary' : 'ghost'} aria-pressed={preset === 'general'}
        onClick={() => update({ sizes: icoSizes })}>{t.generalIcon}</Button>
      <Button size="sm" variant={preset === 'website' ? 'primary' : 'ghost'} aria-pressed={preset === 'website'}
        onClick={() => update({ sizes: websiteSizes })}>{t.websiteIcon}</Button>
      {preset === 'custom' && <small>{t.custom}</small>}
    </div>
    <div className={s.options}>
      {icoSizes.map(size => <Button key={size} size="sm" variant={sizes.includes(size) ? 'primary' : 'ghost'}
        aria-pressed={sizes.includes(size)} disabled={sizes.length === 1 && sizes.includes(size)}
        onClick={() => toggle(size)}>{size}</Button>)}
    </div>
    <SegmentedControl label={t.fit} value={!!settings.cover}
      items={[{ value: false, label: t.contain }, { value: true, label: t.cover }]}
      onValueChange={cover => update({ cover })} />
  </>;
}

export function IconEntries({ source, select, t }: {
  source: IconSource; select: (index: number) => void; t: ConverterMessages;
}) {
  const icons = source.icons!;
  const [status, setStatus] = useState<'packing' | 'failed'>();
  const job = useRef<AbortController | undefined>(undefined);
  useEffect(() => () => job.current?.abort(), []);
  async function extract() {
    if (job.current) return;
    const controller = job.current = new AbortController();
    setStatus('packing');
    try {
      const { packZip } = await import('./zip');
      const zip = await packZip(icons.map(({ index, width, height, blob }) => ({
        name: `${index + 1}-${width}x${height}.png`, blob,
      })), controller.signal);
      if (!controller.signal.aborted) {
        saveBlob(zip, 'icons.zip');
        setStatus(undefined);
      }
    } catch {
      if (!controller.signal.aborted) setStatus('failed');
    } finally { job.current = undefined; }
  }
  return <div className={s.options}>
    <SelectField label={t.iconEntry} appearance="quiet"
      value={String(icons.find(entry => entry.blob === source.blob)?.index)}
      options={icons.map(({ index, width, height, payload }) => ({
        value: String(index), label: `#${index + 1} · ${width}×${height} · ${payload}`,
      }))}
      onValueChange={value => select(Number(value))} />
    <Button size="sm" disabled={status === 'packing'} onClick={extract}>
      {status === 'packing' ? t.zip.packing : t.allIcons}
    </Button>
    {status === 'failed' && <small role="alert">{t.zip.failed}</small>}
  </div>;
}
