import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode, type RefObject } from 'react';
import { CursorIcon, HandPalmIcon, MinusIcon, PlusIcon } from '@phosphor-icons/react';
import type { Translate } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { Tooltip } from '../../ui/Tooltip';
import { CanvasToolButton } from '../image/CanvasToolButton';
import type { Rect } from './artwork';
import s from './workshop.module.scss';

export type ArtworkDrag = {
  frame: Rect;
  radius?: number;
  x: number;
  y: number;
  move: (x: number, y: number, preview: boolean) => void;
  finish: (cancel: boolean) => void;
};

const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as const;

function localPoint(event: PointerEvent<HTMLDivElement>) {
  const area = event.currentTarget.getBoundingClientRect();
  return { x: (event.clientX - area.left) / area.width, y: (event.clientY - area.top) / area.height };
}

function ImageFrame({ drag, width, height, t }: { drag: ArtworkDrag; width: number; height: number; t: Translate }) {
  const pointer = useRef<{ id: number; startX: number; startY: number; x: number; y: number }>(null);
  const { frame, radius = 0 } = drag;
  const label = t('fursona-badge-workshop.moveImage');

  function finish(event: PointerEvent<HTMLDivElement>, cancel: boolean) {
    if (pointer.current?.id !== event.pointerId) return;
    pointer.current = null;
    drag.finish(cancel);
  }

  return (
    <div className={s.imageFrame} role="group" tabIndex={0} aria-label={label}
      aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight"
      style={{ left: `${100 * frame.x / width}%`, top: `${100 * frame.y / height}%`,
        width: `${100 * frame.width / width}%`, height: `${100 * frame.height / height}%`,
        borderRadius: `${100 * radius / frame.width}% / ${100 * radius / frame.height}%` }}
      onPointerDown={event => {
        if (pointer.current || event.button !== 0) return;
        const point = localPoint(event);
        pointer.current = { id: event.pointerId, startX: point.x, startY: point.y, x: drag.x, y: drag.y };
        event.currentTarget.focus({ preventScroll: true });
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
      }} />
  );
}

export function FlatArtwork({ canvas, id, label, active, pending, width, height, clipPath, drag, settings, t }: {
  canvas: RefObject<HTMLCanvasElement | null>; id: 'front' | 'back'; label: string; active: boolean;
  width: number; height: number; pending: boolean; clipPath?: string; drag?: ArtworkDrag; settings?: ReactNode; t: Translate;
}) {
  const [zoom, setZoom] = useState(100);
  const [panning, setPanning] = useState(false);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const pointer = useRef<{ id: number; x: number; y: number }>(null);
  const out = t('fursona-badge-workshop.zoomOut');
  const reset = t('fursona-badge-workshop.resetCanvasView');
  const inside = t('fursona-badge-workshop.zoomIn');
  const panLabel = t('fursona-badge-workshop.panCanvas');
  return (
    <div className={s.viewportLayer} hidden={!active}>
      <div className={s.flatViewport} data-badge-flat={id} data-pan={panning || undefined}
        role={panning ? 'group' : undefined} aria-label={panning ? panLabel : undefined}
        tabIndex={panning ? 0 : undefined}
        onPointerDown={event => {
          if (!panning || pointer.current || event.button !== 0) return;
          pointer.current = { id: event.pointerId, x: event.clientX - pan.x, y: event.clientY - pan.y };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={event => {
          const start = pointer.current;
          if (start?.id !== event.pointerId) return;
          setPan({ x: event.clientX - start.x, y: event.clientY - start.y });
        }}
        onLostPointerCapture={event => {
          if (pointer.current?.id === event.pointerId) pointer.current = null;
        }}
        onKeyDown={event => {
          if (!panning || !Object.hasOwn(arrows, event.key)) return;
          event.preventDefault();
          const [x, y] = arrows[event.key as keyof typeof arrows];
          setPan(current => ({ x: current.x + x * 16, y: current.y + y * 16 }));
        }}>
        <div className={s.artboard} style={{
          '--badge-aspect': width / height, '--badge-zoom': zoom / 100, clipPath,
          visibility: pending ? 'hidden' : undefined,
          translate: `${pan.x}px ${pan.y}px`,
        } as CSSProperties}>
          <canvas ref={canvas} data-badge-face={id} role="img" aria-label={label} />
          {drag && !panning && <ImageFrame drag={drag} width={width} height={height} t={t} />}
        </div>
      </div>
      <div className={`${s.viewportTools} ${s.faceModes}`} role="group" aria-label={t('fursona-badge-workshop.faceTools')}>
        <CanvasToolButton label={t('fursona-badge-workshop.selectImage')} icon={CursorIcon}
          pressed={!panning} onClick={() => setPanning(false)} />
        <CanvasToolButton label={panLabel} icon={HandPalmIcon} pressed={panning} onClick={() => setPanning(true)} />
      </div>
      {settings}
      {id === 'front' && active && drag && !panning && <p className={s.viewportHint}>
        {t('fursona-badge-workshop.imageDragHint')}
      </p>}
      <div className={`${s.viewportTools} ${s.viewportActions}`} role="group" aria-label={t('fursona-badge-workshop.canvasZoom')}>
        <CanvasToolButton label={out} icon={MinusIcon} disabled={zoom === 100} onClick={() => setZoom(value => value - 25)} />
        <Tooltip content={reset}><Button aria-label={reset} variant="ghost" size="compact" className={s.zoomValue} onClick={() => {
          setZoom(100);
          setPan({ x: 0, y: 0 });
        }}>
          {zoom}%
        </Button></Tooltip>
        <CanvasToolButton label={inside} icon={PlusIcon} disabled={zoom === 250} onClick={() => setZoom(value => value + 25)} />
      </div>
    </div>
  );
}
