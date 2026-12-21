import { useState } from 'react';
import { ColumnsIcon, DownloadSimpleIcon, GridFourIcon, PaletteIcon, RowsIcon, SquaresFourIcon, WallIcon } from '@phosphor-icons/react';
import { Button } from '../../ui/Button';
import { InlineAlert } from '../../ui/InlineAlert';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { SelectField } from '../../ui/SelectField';
import { SliderField } from '../../ui/SliderField';
import { Tooltip } from '../../ui/Tooltip';
import { SwitchField } from '../../ui/SwitchField';
import type { ImageLimits } from '../image/limits';
import type { ImageFormat } from '../image/types';
import { fitFor, layout, type Layout, type Plan, type Settings } from './layout';
import type { Document } from './materials';
import type { Labels } from './messages';
import { suggestedScale } from './render';
import { templateCells, templates } from './templates';
import c from '../../ui/controls.module.scss';
import s from './ImageStitcher.module.scss';

const layouts = [
  ['vertical', RowsIcon], ['horizontal', ColumnsIcon], ['grid', GridFourIcon],
  ['justified', WallIcon], ['layouts', SquaresFourIcon],
] as const;
const presets = ['auto', '1:1', '4:3', '3:4', '16:9', '9:16', 'custom'];
const colors = { transparent: 'transparent', white: '#ffffff', black: '#000000' };
const formatNames = { png: 'PNG', jpeg: 'JPEG', webp: 'WebP', avif: 'AVIF' };

export function Amount({ label, value, min = 1, max, change, finish, step = 1 }: {
  label: string; value: number; min?: number; max: number; change: (value: number) => void; finish?: () => void; step?: number;
}) {
  const [draft, setDraft] = useState<string>();
  return <label className={s.amount}>{label}
    <input type="number" className={c.input} min={min} max={max} step={step} value={draft ?? value}
      onChange={e => {
        setDraft(e.target.value);
        if (e.target.value && e.target.validity.valid) change(e.target.valueAsNumber);
      }}
      onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); }}
      onBlur={() => { setDraft(undefined); finish?.(); }} />
  </label>;
}

export function SettingsPanel({ doc, plan, t, advanced, webp, avif, limits, change, finish, save, failed }: {
  doc: Document; plan: Plan; t: Labels; advanced: boolean; webp: boolean; avif: boolean; limits: ImageLimits;
  change: (patch: Partial<Settings>, group?: string) => void; finish: () => void; save: () => void; failed: boolean;
}) {
  const [tab, setTab] = useState<'layout' | 'style' | 'export'>('layout');
  const { photos, settings: config } = doc;
  const { layout: kind, columns, sizing, format, background, scale } = config;
  const grid = kind === 'grid', collage = kind === 'layouts', across = kind === 'horizontal';
  const strip = kind === 'vertical' || across;
  const choices = templates.filter(v => v.cells.length === photos.length);
  const output = suggestedScale(plan, config, limits);
  const small = plan.items.some(i => !i.cell.width || !i.cell.height);
  const reduced = failed ? Math.floor(Math.min(output, scale / 2) * 100) / 100 : output;
  const smaller = reduced > 0 && reduced < scale ? layout(photos, { ...config, scale: reduced }) : undefined;
  const slider = (key: 'padding' | 'gap' | 'radius' | 'quality', max: number) =>
    <SliderField density="compact" label={t[key]} value={config[key]} min={key === 'quality' ? 1 : 0} max={max}
      unit={key === 'quality' ? '%' : 'px'} onValueChange={v => change({ [key]: v }, key)} onValueCommitted={finish} />;
  const number = (key: 'target' | 'width' | 'rowHeight' | 'customWidth' | 'customHeight', label: string, max = 65500) =>
    <Amount label={label} value={config[key]} max={max} change={value => change({ [key]: value }, key)} finish={finish} />;
  const color = (key: 'background' | 'matte') =>
    <input aria-label={key === 'matte' ? t.matte : t.custom} type="color" className={s.color}
      value={config[key] === 'transparent' ? '#ffffff' : config[key]}
      onChange={e => change({ [key]: e.target.value }, key)} onBlur={finish} />;
  const named = <T extends keyof Labels,>(value: T) => ({ value, label: t[value] });
  const choose = (value: Layout) => { if (kind !== value) change({ layout: value }); };
  return <div className={s.panel}>
    {advanced && <SegmentedControl label={t.mode} value={tab} layout="fill" density="compact"
      items={[named('layout'), named('style'), named('export')]} onValueChange={setTab} />}
    {(!advanced || tab === 'layout') && <>
      <div className={s.kinds} role="group" aria-label={t.layout}>
        {layouts.map(([value, Icon]) => {
          const button = <button key={value} type="button" disabled={value === 'layouts' && !choices.length}
            aria-pressed={kind === value} onClick={() => choose(value)}>
            <Icon size={22} weight={kind === value ? 'duotone' : 'regular'} aria-hidden />{t[value]}</button>;
          return value === 'justified' ? <Tooltip key={value} content={t.justifiedHint}>{button}</Tooltip> : button;
        })}
      </div>
      {collage && <div className={s.templates} role="group" aria-label={t.template}>
        {choices.map((v, i) => <button type="button" key={v.id} aria-label={`${t.template} ${i + 1}`}
          aria-pressed={v.id === config.template} onClick={() => { if (v.id !== config.template) change({ template: v.id }); }}>
          <svg viewBox="0 0 72 54" aria-hidden>
            {templateCells(v, 72, 54, 3).map((cell, index) => <rect key={index} {...cell} rx="2"
              fill="currentColor" data-main={index === 0 && v.main || undefined} />)}
          </svg>
        </button>)}
      </div>}
      {grid && <SelectField label={t.columns} value={String(columns)}
        options={Array.from({ length: Math.min(12, photos.length) + 1 }, (_, i) => ({ value: String(i), label: i ? String(i) : t.auto }))}
        onValueChange={v => change({ columns: Number(v) })} />}
      {strip && <SelectField label={t.sizing} value={sizing} onValueChange={v => change({ sizing: v as Settings['sizing'] })}
        options={[named('smallest'), named('largest'), named('original'), named('limit'), named('target')]} />}
      {strip && (sizing === 'limit' || sizing === 'target') && number('target', across ? t.height : t.width)}
      {(grid || collage) && <div className={s.field}>{t.fit}
        <SegmentedControl label={t.fit} layout="fill" value={fitFor(config)}
          items={[{ ...named('contain'), tooltip: t.containHint }, { ...named('cover'), tooltip: t.coverHint }]}
          onValueChange={value => { if (value !== fitFor(config)) change(collage ? { templateFit: value } : { fit: value }); }} />
      </div>}
      {advanced && <>
        {(grid || collage) && <>
          <SelectField label={grid ? t.cellRatio : t.ratio} value={config.ratio}
            options={presets.map(value => ({ value, label: value === 'auto' || value === 'custom' ? t[value] : value }))}
            onValueChange={ratio => change({ ratio })} />
          {config.ratio === 'custom' && <div className={s.pair}>
            {number('customWidth', t.rw, 1000)}{number('customHeight', t.rh, 1000)}
          </div>}
        </>}
        {!strip && <>
          <SwitchField label={t.customSize} checked={config.width > 0}
            onCheckedChange={custom => change({ width: custom ? Math.min(65500, Math.max(1, Math.round(plan.width * 100 / scale) - 2 * config.padding)) : 0 })} />
          {config.width > 0 && number('width', t.width)}
        </>}
        {kind === 'justified' && number('rowHeight', t.rowHeight, 10000)}
        {!collage && (!strip || sizing === 'original' || sizing === 'limit') && <div className={s.field}>
          {strip ? t.align : t.lastRow}
          <SegmentedControl label={strip ? t.align : t.lastRow} layout="fill" density="compact" value={config.align}
            onValueChange={align => change({ align })}
            items={[{ value: 'start', label: across ? t.top : t.left }, named('center'), { value: 'end', label: across ? t.bottom : t.right }]} />
        </div>}
      </>}
    </>}
    {(!advanced || tab === 'style') && <>
      {slider('gap', 200)}
      {advanced && <>{slider('padding', 400)}{slider('radius', 300)}</>}
      <div className={s.field}>{t.background}
        <div className={s.swatches} role="group" aria-label={t.background}>
          {(['transparent', 'white', 'black'] as const).map(key =>
            <button type="button" key={key} aria-label={t[key]} title={t[key]} style={{ backgroundColor: colors[key] }}
              className={key === 'transparent' ? s.checker : undefined} aria-pressed={background === colors[key]}
              onClick={() => change({ background: colors[key] })} />)}
          <label className={s.custom} title={t.custom} data-selected={!Object.values(colors).includes(background)}>
            <PaletteIcon size={21} aria-hidden />{color('background')}
          </label>
        </div>
      </div>
    </>}
    {(!advanced || tab === 'export') && <>
      {advanced && <>
        <output>{plan.width} × {plan.height} px</output>
        <Amount label={t.scale + ' (%)'} value={scale} min={.01} max={400} step={.01}
          change={value => change({ scale: value }, 'scale')} finish={finish} />
      </>}
      <div className={s.field}>{t.format}
        <SegmentedControl<ImageFormat> label={t.format} value={format} layout="fill" density="compact"
          onValueChange={value => change({ format: value })}
          items={(['png', 'jpeg', 'webp', 'avif'] as const).filter(f => f === 'webp' ? webp : f !== 'avif' || avif).map(value => ({ value, label: formatNames[value] }))} />
      </div>
      {advanced && format !== 'png' && slider('quality', 100)}
      {format === 'jpeg' && background === 'transparent' && <label className={s.row}>{t.matte}{color('matte')}</label>}
    </>}
    <div className={s.delivery}>
      {(failed || small || output < scale) && <InlineAlert announce="polite" tone="warning">
        {small ? t.small : failed ? t.failed : t.tooLarge}
      </InlineAlert>}
      {smaller && !smaller.items.some(i => !i.cell.width || !i.cell.height) && <Button size="sm"
        onClick={() => change({ scale: reduced })}>{t.smaller} · {smaller.width} × {smaller.height}</Button>}
      <Button variant="primary" disabled={small || output < scale} onClick={save}>
        <DownloadSimpleIcon size={18} aria-hidden />{t.download}
      </Button>
    </div>
  </div>;
}
