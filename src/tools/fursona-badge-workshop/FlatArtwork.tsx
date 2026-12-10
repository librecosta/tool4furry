import { useRef, useState, type CSSProperties, type PointerEvent, type RefObject } from 'react';
import { ArrowsOutCardinalIcon, MinusIcon, PlusIcon } from '@phosphor-icons/react';
import type { Translate } from '../../i18n/runtime';
import { Button, IconButton } from '../../ui/Button';
import { Tooltip } from '../../ui/Tooltip';
import type { Rect } from './artwork';
import s from './workshop.module.scss';

export type ArtworkDrag = {
  frame: Rect;
  x: number;
  y: number;
  move: (x: number, y: number, preview: boolean) => void;
  finish: (cancel: boolean) => void;
};

function localPoint(event: PointerEvent<HTMLDivElement>) {
  const area = event.currentTarget.getBoundingClientRect();
  return { x: (event.clientX - area.left) / area.width, y: (event.clientY - area.top) / area.height };
}

function ImageFrame({ drag, width, height, t }: { drag: ArtworkDrag; width: number; height: number; t: Translate }) {
  const pointer = useRef<{ id: number; startX: number; startY: number; x: number; y: number }>(null);
  const { frame } = drag;
  const label = t('fursona-badge-workshop.moveImage');
  const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as const;

  function finish(event: PointerEvent<HTMLDivElement>, cancel: boolean) {
    if (pointer.current?.id !== event.pointerId) return;
    pointer.current = null;
    drag.finish(cancel);
  }

  return (
    <div className={s.imageFrame} role="group" tabIndex={0} aria-label={label}
      aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight"
      style={{ left: `${100 * frame.x / width}%`, top: `${100 * frame.y / height}%`,
        width: `${100 * frame.width / width}%`, height: `${100 * frame.height / height}%` }}
      onPointerDown={event => {
        if (pointer.current || event.button !== 0) return;
        const point = localPoint(event);
        pointer.current = { id: event.pointerId, startX: point.x, startY: point.y, x: drag.x, y: drag.y };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={event => {
        const start = pointer.current;
        if (!start || start.id !== event.pointerId) return;
        const point = localPoint(event);
        drag.move(start.x + point.x - start.startX, start.y + point.y - start.startY, true);
      }}
      onPointerUp={event => finish(event, false)}
      onLostPointerCapture={event => finish(event, false)}
      onPointerCancel={event => finish(event, true)}
      onKeyDown={event => {
        if (!Object.hasOwn(arrows, event.key)) return;
        event.preventDefault();
        const [x, y] = arrows[event.key as keyof typeof arrows];
        const step = event.shiftKey ? 0.05 : 0.01;
        drag.move(drag.x + x * step, drag.y + y * step, false);
      }}>
      <ArrowsOutCardinalIcon className={s.moveIcon} size={18} aria-hidden="true" />
    </div>
  );
}

export function FlatArtwork({ canvas, id, label, active, width, height, clipPath, drag, t }: {
  canvas: RefObject<HTMLCanvasElement | null>; id: 'front' | 'back' | 'lanyard'; label: string; active: boolean;
  width: number; height: number; clipPath?: string; drag?: ArtworkDrag; t: Translate;
}) {
  const [zoom, setZoom] = useState(100);
  const out = t('fursona-badge-workshop.zoomOut');
  const reset = t('fursona-badge-workshop.resetZoom');
  const inside = t('fursona-badge-workshop.zoomIn');
  return (
    <section className={s.stage} hidden={!active} aria-label={label}>
      <div className={s.flatViewport} data-badge-flat={id}>
        <div className={s.artboard} style={{ '--badge-aspect': width / height, '--badge-zoom': zoom / 100, clipPath } as CSSProperties}>
          <canvas ref={canvas} data-badge-face={id} role="img" aria-label={label} />
          {drag && <ImageFrame drag={drag} width={width} height={height} t={t} />}
        </div>
      </div>
      <div className={s.camera} role="group" aria-label={t('fursona-badge-workshop.canvasZoom')}>
        <Tooltip content={out}><IconButton label={out} variant="ghost" size="compact" disabled={zoom === 100}
          onClick={() => setZoom(value => value - 25)}><MinusIcon size={16} aria-hidden="true" /></IconButton></Tooltip>
        <Tooltip content={reset}><Button aria-label={reset} variant="ghost" size="compact" onClick={() => setZoom(100)}>
          {zoom}%
        </Button></Tooltip>
        <Tooltip content={inside}><IconButton label={inside} variant="ghost" size="compact" disabled={zoom === 250}
          onClick={() => setZoom(value => value + 25)}><PlusIcon size={16} aria-hidden="true" /></IconButton></Tooltip>
      </div>
    </section>
  );
}
