import { CheckboxField } from '../../ui/CheckboxField';
import { TextField } from '../../ui/TextField';
import { Button } from '../../ui/Button';
import { PositionGrid } from '../image/PositionGrid';
import type { ImageFormat } from '../image/types';
import { centered, type Fit } from '../image/placement';
import { ParameterChoices, type ResizeMessages } from './ParameterControls';
import { canvasRule, effectiveFit, type Sizing } from './batch';
import s from './resize.styles.module.scss';

type Props = {
  t: ResizeMessages;
  settings: Sizing;
  change: (patch: Partial<Sizing>) => void;
};

export function SizingModes({t, settings, change, batch, disabled}: Props & { batch?: boolean; disabled?: boolean }) {
  const regular = batch ? 'longest' : 'manual';
  return <div className={s.actions} role="group" aria-label={t.settings}>
    {([regular, 'squareCrop', 'squarePad', 'fixed'] as const).map(rule =>
      <Button key={rule} size="sm" disabled={disabled}
        aria-pressed={rule === regular ? !canvasRule(settings.rule) : rule === settings.rule}
        onClick={() => change({rule, ...(rule === 'squarePad' ? {fit: 'fit'} : rule === 'squareCrop' ? {fit: 'fill'} : {})})}>
        {canvasRule(rule) ? t[rule] : t.resize}
      </Button>)}
  </div>;
}

export function CanvasControls({t, settings, change, advanced, format, background, setColor, batch}: Props & {
  advanced: boolean; format: ImageFormat; background: string;
  setColor: (color: string, solid: boolean) => void; batch?: boolean;
}) {
  const {rule, widthText, heightText, inset, noUpscale, focus} = settings;
  const fit = effectiveFit(settings);
  const color = format !== 'jpeg' && !settings.solid ? 'transparent'
    : background.toUpperCase() === '#FFFFFF' ? 'white' : background === '#000000' ? 'black' : 'custom';
  return <>
    {rule === 'fixed' && <>
      <div className={s.pair}>
        <TextField label={t.width} inputMode="numeric" value={widthText} onChange={widthText => change({widthText})} />
        <TextField label={t.height} inputMode="numeric" value={heightText} onChange={heightText => change({heightText})} />
      </div>
      <ParameterChoices label={t.composition} value={fit}
        options={(['fit','fill','stretch'] as Fit[]).filter(mode => mode !== 'stretch' || advanced || mode === fit)
          .map(value => ({value, label: t[value]}))}
        onValueChange={fit => change({fit})}/>
      {fit === 'stretch' && <span>{t.stretchHint}</span>}
      {fit === 'fit' && <CheckboxField label={t.noUpscale} checked={noUpscale} onCheckedChange={noUpscale => change({noUpscale})}/>}
    </>}
    {rule !== 'squareCrop' && <TextField label={t.padding} inputMode="numeric" value={inset} onChange={inset => change({inset})} />}
    <div className={s.actions}>
      <ParameterChoices label={t.canvasBackground} value={color}
        options={(['transparent','white','black'] as const).filter(v => format !== 'jpeg' || v !== 'transparent')
          .map(value => ({value,label:t[value]}))}
        onValueChange={value => setColor(value === 'transparent' ? background : value === 'white' ? '#FFFFFF' : '#000000', value !== 'transparent')}/>
      <label className={s.swatch}>{t.custom}<input type="color" aria-label={t.pickBackground}
        value={background} className={s.colorPicker} onChange={e => setColor(e.target.value, true)}/></label>
    </div>
    {batch && fit !== 'stretch' && <div className={s.actions}>
      <PositionGrid labels={t} focus={focus} onChange={point => change({focus:{...focus,...point}})}/>
      <Button variant="ghost" size="sm" onClick={() => change({focus: centered})}>{t.resetFrame}</Button>
    </div>}
  </>;
}
