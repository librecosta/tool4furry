import { ArrowDownIcon, ArrowDownLeftIcon, ArrowDownRightIcon, ArrowLeftIcon,
  ArrowRightIcon, ArrowUpIcon, ArrowUpLeftIcon, ArrowUpRightIcon, CrosshairSimpleIcon } from '@phosphor-icons/react';
import { CanvasToolButton } from './CanvasToolButton';
import type { PreviewPoint } from './preview-geometry';
import s from './PositionGrid.module.scss';

const arrows = [
  ArrowUpLeftIcon, ArrowUpIcon, ArrowUpRightIcon,
  ArrowLeftIcon, CrosshairSimpleIcon, ArrowRightIcon,
  ArrowDownLeftIcon, ArrowDownIcon, ArrowDownRightIcon,
];

export function PositionGrid({labels, range, focus, onChange}: {
  labels: {position: string; positions: readonly string[]};
  range?: PreviewPoint;
  focus: PreviewPoint;
  onChange: (point: PreviewPoint) => void;
}) {
  const horizontal = !range || !!range.x, vertical = !range || !!range.y;
  return <div role="group" aria-label={labels.position} className={s.positions}>
    {arrows.map((icon, i) => {
      const x = i % 3 / 2, y = Math.floor(i / 3) / 2;
      const disabled = (!horizontal && x !== .5) || (!vertical && y !== .5) || (!horizontal && !vertical);
      const pressed = !disabled && (!horizontal || focus.x === x) && (!vertical || focus.y === y);
      return <CanvasToolButton key={i} label={labels.positions[i]} icon={icon} size="sm" disabled={disabled}
        pressed={pressed} onClick={() => onChange({ x: horizontal ? x : focus.x, y: vertical ? y : focus.y })} />;
    })}
  </div>;
}
