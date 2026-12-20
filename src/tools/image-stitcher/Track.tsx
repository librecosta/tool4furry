import { useLayoutEffect, useRef, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { PlusIcon, XIcon } from '@phosphor-icons/react';
import { Tooltip } from '../../ui/Tooltip';
import { useGalleryDrag, type GalleryDrop } from '../comic-page-organizer/use-gallery-drag';
import { place } from './layout';
import type { Material } from './materials';
import type { Labels } from './messages';
import { paint } from './render';
import s from './ImageStitcher.module.scss';

export function Thumbnail({ photo }: { photo: Material }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const canvas = ref.current!, ctx = canvas.getContext('2d')!;
    const cell = { x: 0, y: 0, width: canvas.width, height: canvas.height };
    ctx.clearRect(0, 0, cell.width, cell.height);
    paint(ctx, place(photo, cell, 'contain', 0), photo.preview, photo);
  }, [photo]);
  return <canvas width={144} height={108} ref={ref} aria-hidden />;
}

export function Track({ photos, selected, t, add, remove, select, move, preview, disabled }: {
  preview: RefObject<GalleryDrop | null>; disabled: boolean;
  photos: Material[]; selected: string; t: Labels;
  add: () => void; remove: (id: string) => void; select: (id: string) => void; move: (id: string, target: number) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const interaction = useGalleryDrag(host, disabled ? [] : photos.map(p => p.id), move, 'x', preview);
  const { drag } = interaction;
  const dragged = photos.find(p => p.id === drag?.id);
  useLayoutEffect(() => {
    interaction.cancel();
  }, [photos, disabled]);
  useLayoutEffect(() => {
    const rail = host.current!, active = rail.querySelector<HTMLElement>('[aria-pressed=true]');
    if (!active) return;
    const left = active.parentElement!.offsetLeft - 4, right = left + active.offsetWidth + 8;
    if (left < rail.scrollLeft) rail.scrollLeft = left;
    else if (right > rail.scrollLeft + rail.clientWidth) rail.scrollLeft = right - rail.clientWidth;
  }, [selected, photos]);

  return <div ref={host} className={s.track} role="group" aria-label={t.order} onClickCapture={interaction.clickCapture}>
    {photos.map((p, index) => <div key={p.id} data-page-id={p.id} className={s.slot}
      data-insert={drag?.insertion?.anchor === index ? drag.insertion.side : undefined}
      data-dragging={p.id === drag?.id || undefined}>
      <Tooltip content={`${p.file.name} · ${p.width} × ${p.height} px`}>
        <div role="button" tabIndex={0} className={s.thumb} aria-label={`${index + 1}. ${p.file.name}`}
          aria-pressed={selected === p.id} aria-description={t.moveHint}
          onPointerDown={e => interaction.pointerDown(p.id, e)} onTouchStart={e => interaction.touchStart(p.id, e)}
          onContextMenu={interaction.contextMenu} onClick={() => select(p.id)}
          onKeyDown={e => {
            if (e.altKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
              const to = index + (e.key === 'ArrowLeft' ? -1 : 1);
              if (photos[to]) move(p.id, to);
            } else if (e.key === 'Enter' || e.key === ' ') select(p.id);
            else return;
            e.preventDefault();
          }}>
          <Thumbnail photo={p} /><span>{index + 1}</span>
        </div>
      </Tooltip>
      <button className={s.remove} type="button" aria-label={`${t.remove} ${index + 1}`} onClick={() => remove(p.id)}>
        <XIcon size={14} weight="bold" aria-hidden />
      </button>
    </div>)}
    <button className={s.append} type="button" aria-label={t.add} onClick={add}><PlusIcon size={22} aria-hidden /></button>
    {drag && dragged && createPortal(<div aria-hidden className={s.ghost}
      style={{ left: drag.x + 12, top: drag.y + 12 }}><Thumbnail photo={dragged} /></div>, document.body)}
  </div>;
}
