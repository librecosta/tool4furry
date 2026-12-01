import { translator } from '../../i18n/runtime';
import { useState } from 'react';
import { DownloadSimpleIcon } from '@phosphor-icons/react';
import type { Locale } from '../../i18n/locale';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { Button } from '../../ui/Button';
import { CheckboxField } from '../../ui/CheckboxField';
import { SelectField } from '../../ui/SelectField';
import { TextField } from '../../ui/TextField';
import { ErrorText, errorText } from '../general/ui';
import { displayTime, framePlan, galleryLimit, outputSize, VideoError, type FramePlan, type ImageFormat, type ImageSettings,
  type Mode, type SizePreset } from './core';
import type { VideoInfo } from './protocol';
import s from './video.module.scss';

export function ExtractionSettings({ info, timestamp, locale, disabled, onExtract }: {
  info: VideoInfo; timestamp?: number; locale: Locale; disabled: boolean;
  onExtract: (plan: FramePlan, settings: ImageSettings, zip: boolean) => void;
}) {
  const t = translator(locale);
  const [mode, setMode] = useState<Mode>('single');
  const [start, setStart] = useState('00:00.000'), [end, setEnd] = useState(displayTime(info.duration, 6));
  const [interval, setInterval] = useState('5'), [fps, setFps] = useState('1');
  const [sampling, setSampling] = useState<'seconds' | 'fps'>('seconds'), [count, setCount] = useState('12');
  const [preset, setPreset] = useState<SizePreset>('original'), [format, setFormat] = useState<ImageFormat>('png');
  const [width, setWidth] = useState(String(info.width)), [height, setHeight] = useState(String(info.height));
  const [quality, setQuality] = useState('90'), [zip, setZip] = useState(false);
  let plan: FramePlan | undefined, settings: ImageSettings | undefined, error: string | undefined;
  try {
    if (mode !== 'single' || timestamp !== undefined) {
      plan = framePlan({ mode, start, end, interval: sampling === 'seconds' ? interval : fps, sampling, count }, info.duration, timestamp);
    }
    if (format !== 'png' && (!/^\d+$/.test(quality) || Number(quality) < 1 || Number(quality) > 100)) throw new VideoError('encode');
    settings = { size: outputSize(info, preset, { width: Number(width), height: Number(height) }),
      format, quality: format === 'png' ? 1 : Number(quality) / 100 };
  } catch (cause) { error = errorText(cause, locale); }
  const estimate = !plan ? undefined : plan.mode === 'single' ? 1 : plan.mode === 'every'
    ? Math.ceil((plan.end - plan.start) * info.fps) : plan.count;

  return <section className={s.settings} aria-labelledby="video-settings">
    <h2 id="video-settings">{t("video-frame-extractor.extractionSettings")}</h2>
    <SegmentedControl<Mode> label={t("video-frame-extractor.extractionMode")} value={mode} disabled={disabled}
      items={[
        { value: 'single', label: t("video-frame-extractor.singleFrame") },
        { value: 'interval', label: t("video-frame-extractor.interval") },
        { value: 'count', label: t("video-frame-extractor.count") },
        { value: 'every', label: t("video-frame-extractor.everyFrame") },
      ]} onValueChange={setMode} className={s.modes} density="compact" unstyled buttonFeedback />
    {mode !== 'single' && <div className={s.fields}>
      <TextField label={t("video-frame-extractor.start")} value={start} onChange={setStart} disabled={disabled} />
      <TextField label={t("video-frame-extractor.endExclusive")} value={end} onChange={setEnd} disabled={disabled} />
    </div>}
    {mode === 'interval' && <div className={s.fields}>
      <SelectField label={t("video-frame-extractor.samplingUnit")} value={sampling} onValueChange={value => setSampling(value as typeof sampling)}
        disabled={disabled} options={[{ value: 'seconds', label: t("video-frame-extractor.seconds") }, { value: 'fps', label: t("video-frame-extractor.sampleFps") }]} />
      {sampling === 'seconds'
        ? <TextField label={t("video-frame-extractor.intervalSeconds")} value={interval} onChange={setInterval} inputMode="decimal" disabled={disabled} />
        : <TextField label={t("video-frame-extractor.samplesPerSecond")} value={fps} onChange={setFps} inputMode="decimal" disabled={disabled} />}
    </div>}
    {mode === 'count' && <TextField label={t("video-frame-extractor.sampleCount")} value={count} onChange={setCount} inputMode="numeric" disabled={disabled} />}
    <div className={s.fields}>
      <SelectField label={t("video-frame-extractor.imageFormat")} value={format} onValueChange={value => setFormat(value as ImageFormat)}
        disabled={disabled} options={[{ value: 'png', label: 'PNG' }, { value: 'jpeg', label: 'JPEG' }, { value: 'webp', label: 'WebP' }]} />
      <SelectField label={t("video-frame-extractor.outputSize")} value={preset} onValueChange={value => setPreset(value as SizePreset)}
        disabled={disabled} options={[{ value: 'original', label: t("video-frame-extractor.originalSize") },
          { value: '1080', label: '1080p' }, { value: '720', label: '720p' }, { value: 'custom', label: t("video-frame-extractor.custom") }]} />
    </div>
    {preset === 'custom' && <div className={s.fields}>
      <TextField label={t("video-frame-extractor.maximumWidth")} value={width} onChange={setWidth} inputMode="numeric" disabled={disabled} />
      <TextField label={t("video-frame-extractor.maximumHeight")} value={height} onChange={setHeight} inputMode="numeric" disabled={disabled} />
    </div>}
    {format !== 'png' && <TextField label={t("video-frame-extractor.imageQuality1100")} value={quality}
      onChange={setQuality} inputMode="numeric" disabled={disabled} />}
    <div className={s.extractBottom}>
      <CheckboxField checked={zip} onCheckedChange={setZip} label={t("video-frame-extractor.exportZipOnly")} disabled={disabled} />
      {info.hdr && <p className={s.note}>{t("video-frame-extractor.hdrFramesAreConvertedTo8Bit")}</p>}
      {estimate !== undefined && <p className={s.note}>
        {mode === 'count' || mode === 'interval'
          ? t("video-frame-extractor.samplesDuplicateFramesAreSkipped", { estimate })
          : t("video-frame-extractor.estimatedFrames", { estimate })}
        {settings && ' · ' + settings.size.width + ' × ' + settings.size.height}
      </p>}
      {!zip && estimate !== undefined && estimate > galleryLimit && <p className={s.note}>
        {t("video-frame-extractor.forLargeBatchesUseExportZipOnly")}
      </p>}
      {!plan && mode === 'single' && !error && <p className={s.note}>{t("video-frame-extractor.pauseOrSeekToExtractTheDisplayed")}</p>}
      <ErrorText error={error} />
      <Button variant="primary" disabled={disabled || !plan || !settings}
        onClick={() => { if (plan && settings) onExtract(plan, settings, zip); }}>
        <DownloadSimpleIcon size={16} aria-hidden="true" /> {t("video-frame-extractor.extractImages")}
      </Button>
    </div>
  </section>;
}
