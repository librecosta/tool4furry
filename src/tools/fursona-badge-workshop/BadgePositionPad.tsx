import { ArrowCounterClockwiseIcon } from '@phosphor-icons/react';
import { useRef, useState, type PointerEvent } from 'react';
import type { Translate } from '../../i18n/runtime';
import { CanvasToolButton } from '../image/CanvasToolButton';
import type { OutlinePoint } from './badge-document';
import s from './workshop.module.scss';

const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as const;

function inCircle(x: number, y: number): OutlinePoint {
  const length = Math.max(1, Math.hypot(x, y));
  return [x / length, y / length];
}

function pointerPosition(event: PointerEvent<HTMLDivElement>, plane: HTMLSpanElement) {
  const area = plane.getBoundingClientRect();
  return inCircle(2 * (event.clientX - area.left) / area.width - 1, 2 * (event.clientY - area.top) / area.height - 1);
}

export function BadgePositionPad({ label, value, initial, change, t }: {
  label: string; value: OutlinePoint; initial: OutlinePoint; change: (point: OutlinePoint) => void; t: Translate;
}) {
  const pointer = useRef<number>(null);
  const plane = useRef<HTMLSpanElement>(null);
  const [draft, setDraft] = useState<OutlinePoint>();
  const [x, y] = draft ?? value;

  function commit(point: OutlinePoint) {
    if (point[0] !== value[0] || point[1] !== value[1]) change(point);
  }

  function clearPointer(id: number) {
    if (pointer.current !== id) return false;
    pointer.current = null;
    setDraft(undefined);
    return true;
  }

  return <div className={s.positionField}>
    <div className={s.positionHeader}>
      <span>{label}</span>
      <CanvasToolButton label={t('fursona-badge-workshop.resetPosition')} icon={ArrowCounterClockwiseIcon}
        disabled={!draft && x === initial[0] && y === initial[1]} onClick={() => commit(initial)} />
    </div>
    <div className={s.positionPad} role="group" aria-label={label} tabIndex={0}
      onPointerDown={event => {
        if (pointer.current !== null || event.button !== 0 || !plane.current) return;
        pointer.current = event.pointerId;
        event.currentTarget.setPointerCapture(event.pointerId);
        setDraft(pointerPosition(event, plane.current));
      }}
      onPointerMove={event => {
        if (pointer.current === event.pointerId && plane.current) setDraft(pointerPosition(event, plane.current));
      }}
      onPointerUp={event => {
        if (clearPointer(event.pointerId) && plane.current) commit(pointerPosition(event, plane.current));
      }}
      onPointerCancel={event => clearPointer(event.pointerId)}
      onLostPointerCapture={event => clearPointer(event.pointerId)}
      onKeyDown={event => {
        if (!Object.hasOwn(arrows, event.key)) return;
        event.preventDefault();
        const [dx, dy] = arrows[event.key as keyof typeof arrows];
        const step = event.shiftKey ? 0.2 : 0.05;
        commit(inCircle(x + dx * step, y + dy * step));
      }}>
      <span className={s.positionPlane} ref={plane} aria-hidden="true">
        <span className={s.positionOrigin} />
        <span className={s.positionThumb} style={{ left: (x + 1) * 50 + '%', top: (y + 1) * 50 + '%' }} />
      </span>
    </div>
  </div>;
}
