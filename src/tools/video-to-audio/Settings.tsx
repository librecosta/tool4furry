import type { Translate } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { CheckboxField } from '../../ui/CheckboxField';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { SelectField } from '../../ui/SelectField';
import { TextField } from '../../ui/TextField';
import { bitrates, choices, lossy, ratesFor, recommended, sameSettings, targetChannels, type Choice } from './core';
import type { Session, View } from './session';
import s from './video.module.scss';

export function channelText(t: Translate, channels: number) {
  return channels === 1 ? t('video-to-audio.mono') : channels === 2 ? t('video-to-audio.stereo')
    : t('video-to-audio.multi', { count: channels });
}
export const rateText = (rate: number) => rate / 1000 + ' kHz';
const formatText = (t: Translate, f: Choice) => f === 'original' ? t('video-to-audio.original') : f.toUpperCase();

export function SettingsPanel({ t, view, session, suffix, setSuffix }: {
  t: Translate; view: View; session: Session; suffix: string; setSuffix: (name: string) => void;
}) {
  const { settings, mode } = view.controls;
  const { format, rate, bitrate, channels } = settings;
  const caps = view.caps!;
  const advanced = mode === 'advanced';
  const tracks = view.tasks.flatMap(task => task.track ? [task.track] : []);
  const multipleChannels = tracks.some(track => [4, 6].includes(track.channels));
  const canMix = !tracks.length || tracks.some(track => [1, 2, 4, 6].includes(track.channels));
  const sourceChannels = [...new Set(tracks.map(track => track.channels))];
  const targets = (setting: typeof channels) => (sourceChannels.length ? sourceChannels : [1, 2])
    .map(count => targetChannels(count, setting));
  const rates = [...new Set(targets(channels).flatMap(ch => ratesFor(settings, ch, caps)))];
  const available = bitrates(format, caps);
  const qualities = [
    { value: recommended(format).settings.bitrate, label: t('video-to-audio.standard') },
    { value: recommended(format, true).settings.bitrate, label: t('video-to-audio.high') },
  ];
  const custom = ![false, true].some(high => sameSettings(settings, recommended(format, high).settings));
  const change = (patch: Partial<typeof settings>) => {
    const next = { ...settings, ...patch };
    if (next.rate && !targets(next.channels).some(ch => ratesFor(next, ch, caps).includes(next.rate)))
      next.rate = 0;
    session.configure(next);
  };
  return <>
    <fieldset className={s.group}>
      <legend>{t('video-to-audio.format')}</legend>
      <div className={s.formats}>
        {choices.map(f => <Button key={f} variant="field" aria-pressed={format === f}
          disabled={f === 'flac' ? !caps.wasm : lossy(f) && !bitrates(f, caps).length}
          onClick={() => { if (format !== f) session.preset(f); }}>
          {formatText(t, f)}
        </Button>)}
      </div>
    </fieldset>
    {format === 'original' && <p className={s.note}>{t('video-to-audio.copyNote')}</p>}
    {!advanced && lossy(format) && <fieldset className={s.group}>
      <legend>{t('video-to-audio.quality')}</legend>
      <SegmentedControl label={t('video-to-audio.quality')} value={custom ? 0 : bitrate} layout="fill"
        items={qualities.map(q => ({ ...q, disabled: !available.includes(q.value),
          label: <span className={s.quality}>{q.label}<small>{q.value} kbps</small></span> }))}
        onValueChange={value => session.preset(format, value === qualities[1].value)} />
    </fieldset>}
    {!advanced && lossy(format) && (channels === 'downmix' || (multipleChannels && !channels)) &&
      <CheckboxField label={t('video-to-audio.mix')} hint={tracks.some(track => track.channels === 6) ? t('video-to-audio.mixHint') : undefined}
        checked={channels === 'downmix'} onCheckedChange={checked => change({ channels: checked ? 'downmix' : 0 })} />}
    {!advanced && custom && <p className={s.note}>{t('video-to-audio.custom')} · {formatText(t, format)}
      {bitrate > 0 && ` · ${bitrate} kbps`}{rate > 0 && ` · ${rateText(rate)}`}
      {typeof channels === 'number' && channels > 0 && ` · ${channelText(t, channels)}`}{suffix && ` · ${suffix}`}</p>}
    {advanced && format !== 'original' && <>
      {lossy(format) && <SelectField label={t('video-to-audio.bitrate')} value={String(bitrate)}
        options={available.map(b => ({ value: String(b), label: b + ' kbps' }))}
        onValueChange={value => change({ bitrate: Number(value) })} />}
      <SelectField label={t('video-to-audio.rate')} value={String(rate)}
        options={[{ value: '0', label: format === 'wav' ? t('video-to-audio.keep') : t('video-to-audio.auto') },
          ...rates.map(r => ({ value: String(r), label: rateText(r) }))]}
        onValueChange={value => change({ rate: Number(value) })} />
      <SelectField label={t('video-to-audio.channels')} value={String(channels)}
        hint={tracks.some(track => track.channels === 6) && channels !== 0 ? t('video-to-audio.mixHint') : undefined}
        options={[{ value: '0', label: t('video-to-audio.keep') },
          ...(channels === 'downmix' ? [{ value: 'downmix', label: t('video-to-audio.mix') }] : []),
          ...[1, 2].map(ch => ({
          value: String(ch), label: channelText(t, ch), disabled: !canMix || !ratesFor(settings, ch, caps).length,
        }))]} onValueChange={value => change({ channels: value === 'downmix' ? value : Number(value) })} />
    </>}
    {advanced && <>
      <TextField label={t('video-to-audio.suffix')} value={suffix} placeholder={t('video-to-audio.suffixHint')}
        maxLength={48} onChange={setSuffix} />
      <Button variant="ghost" size="sm" onClick={() => { setSuffix(''); session.preset(caps.wasm ? 'mp3' : 'wav'); }}>
        {t('video-to-audio.restore')}
      </Button>
    </>}
  </>;
}
