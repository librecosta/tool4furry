import { ArrowCounterClockwiseIcon, ArrowDownIcon, ArrowDownLeftIcon, ArrowDownRightIcon, ArrowLeftIcon,
  ArrowRightIcon, ArrowUpIcon, ArrowUpLeftIcon, ArrowUpRightIcon, CheckIcon, CrosshairSimpleIcon } from '@phosphor-icons/react';
import { Button } from '../../ui/Button';
import { SliderField } from '../../ui/SliderField';
import { CanvasToolButton } from '../image/CanvasToolButton';
import { fullCrop, type CropRect } from '../image-resize-crop/geometry';
import { centered, coverFrame, reframe, rotatedSize, trim, trims, type Edge, type Framing } from './layout';
import type { Material } from './materials';
import type { Labels } from './messages';
import { Amount } from './SettingsPanel';
import s from './ImageStitcher.module.scss';

export type Edit = { type: 'frame' | 'crop' | 'seam'; index: number; photos: Material[] };

export type EditChange = Material[] | ((photo: Material) => Framing);

const arrows = [
  ArrowUpLeftIcon, ArrowUpIcon, ArrowUpRightIcon,
  ArrowLeftIcon, CrosshairSimpleIcon, ArrowRightIcon,
  ArrowDownLeftIcon, ArrowDownIcon, ArrowDownRightIcon,
];

export function PhotoEditor({ edit, cell, across, t, update, finish }: {
  edit: Edit; cell: CropRect; across: boolean; t: Labels; update: (changes: EditChange) => void; finish: (commit: boolean) => void;
}) {
  const { type, photos, index } = edit;
  const photo = photos[index];
  const frame = type === 'frame' ? coverFrame(photo, cell) : undefined;
  const edges: [number, Edge][] = type === 'seam'
    ? [[index, across ? 'right' : 'bottom'], [index + 1, across ? 'left' : 'top']]
    : [[index, 'left'], [index, 'right'], [index, 'top'], [index, 'bottom']];
  function reset() {
    if (type === 'seam') update(edges.map(([i, edge]) => trim(photos[i], edge, 0)));
    else if (type === 'crop') update([{ ...photo, crop: fullCrop(rotatedSize(photo)) }]);
    else update(() => centered);
  }
  return <div className={s.panel}>
    <strong>{t[type]} · {index + 1}{type === 'seam' && ' / ' + (index + 2)}</strong>
    {frame ? <>
      <span>{t.frameHint}</span>
      <SliderField label={t.zoom} min={100} max={500} value={Math.round(photo.focus.zoom * 100)} unit="%"
        onValueChange={v => update(p => reframe(p, cell, v / 100))} />
      <div className={s.field}>
        <span>{t.position}</span>
        <div role="group" aria-label={t.position} className={s.positions}>
          {arrows.map((icon, i) => {
            const x = i % 3 / 2, y = Math.floor(i / 3) / 2;
            const disabled = (!frame.x && x !== .5) || (!frame.y && y !== .5) || (!frame.x && !frame.y);
            const pressed = !disabled && (!frame.x || photo.focus.x === x) && (!frame.y || photo.focus.y === y);
            return <CanvasToolButton key={i} label={t.positions[i]} icon={icon} size="sm" disabled={disabled}
              pressed={pressed} onClick={() => update(({ focus }) => ({
                ...focus, x: frame.x ? x : focus.x, y: frame.y ? y : focus.y,
              }))} />;
          })}
        </div>
      </div>
    </> : <>
      {type === 'crop' && <span>{t.cropHint}</span>}
      {edges.map(([i, edge]) => {
        const p = photos[i], value = trims(p)[edge];
        const max = value + (edge === 'left' || edge === 'right' ? p.crop.width : p.crop.height) - 1;
        const prefix = type === 'seam' ? (i === index ? t.previous : t.next) + ' · ' : '';
        const label = prefix + t[edge];
        const change = (v: number) => update([trim(p, edge, v)]);
        return <div key={edge} className={s.trim}>
          <SliderField density="compact" label={label} value={value} min={0} max={Math.max(1, max)}
            unit="px" disabled={!max} onValueChange={change} />
          <Amount label={label + ' (px)'} min={0} max={max} value={value} change={change} />
        </div>;
      })}
    </>}
    <Button variant="ghost" size="sm" onClick={reset}><ArrowCounterClockwiseIcon size={16} />{frame ? t.resetFrame : t.reset}</Button>
    <div className={s.pair}>
      <Button onClick={() => finish(false)}>{t.cancel}</Button>
      <Button variant="primary" onClick={() => finish(true)}><CheckIcon size={16} />{t.done}</Button>
    </div>
  </div>;
}
