import { ArrowCounterClockwiseIcon, CheckIcon } from '@phosphor-icons/react';
import { Button } from '../../ui/Button';
import { SliderField } from '../../ui/SliderField';
import { fullCrop } from '../image-resize-crop/geometry';
import { centered, rotatedSize, trim, trims, type Edge } from './layout';
import type { Material } from './materials';
import type { Labels } from './messages';
import { Amount } from './SettingsPanel';
import s from './ImageStitcher.module.scss';

export type Edit = { type: 'frame' | 'crop' | 'seam'; index: number; photos: Material[] };

export function PhotoEditor({ edit, across, t, update, finish }: {
  edit: Edit; across: boolean; t: Labels; update: (changes: Material[]) => void; finish: (commit: boolean) => void;
}) {
  const { type, photos, index } = edit;
  const photo = photos[index];
  const edges: [number, Edge][] = type === 'seam'
    ? [[index, across ? 'right' : 'bottom'], [index + 1, across ? 'left' : 'top']]
    : [[index, 'left'], [index, 'right'], [index, 'top'], [index, 'bottom']];
  function reset() {
    if (type === 'seam') update(edges.map(([i, edge]) => trim(photos[i], edge, 0)));
    else if (type === 'crop') update([{ ...photo, crop: fullCrop(rotatedSize(photo)) }]);
    else update([{ ...photo, focus: centered }]);
  }
  return <div className={s.panel}>
    <strong>{t[type]} · {index + 1}{type === 'seam' && ' / ' + (index + 2)}</strong>
    {type === 'frame' ? <>
      <span>{t.frameHint}</span>
      <SliderField label={t.zoom} min={100} max={500} value={Math.round(photo.focus.zoom * 100)} unit="%"
        onValueChange={v => update([{ ...photo, focus: { ...photo.focus, zoom: v / 100 } }])} />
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
    <Button variant="ghost" size="sm" onClick={reset}><ArrowCounterClockwiseIcon size={16} />{t.reset}</Button>
    <div className={s.pair}>
      <Button onClick={() => finish(false)}>{t.cancel}</Button>
      <Button variant="primary" onClick={() => finish(true)}><CheckIcon size={16} />{t.done}</Button>
    </div>
  </div>;
}
