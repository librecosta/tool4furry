import { Popover } from '@base-ui/react/popover';
import { GearIcon, PolygonIcon, RectangleIcon } from '@phosphor-icons/react';
import { useId, useRef, useState, type ReactNode } from 'react';
import type { Translate } from '../../i18n/runtime';
import { CanvasToolButton } from '../image/CanvasToolButton';
import type { BadgeShape } from './badge-document';
import s from './workshop.module.scss';

const shapeTools = [
  { value: 'rectangle', label: 'fursona-badge-workshop.rectangle', icon: RectangleIcon },
  { value: 'silhouette', label: 'fursona-badge-workshop.silhouette', icon: PolygonIcon },
  { value: 'shared', label: 'fursona-badge-workshop.sharedPhysical', icon: GearIcon },
] as const;

export function BadgeShapeTools({ shape, selectShape, commitPending, t, settings }: {
  shape: BadgeShape;
  selectShape: (shape: BadgeShape) => void;
  commitPending: () => void;
  t: Translate;
  settings: Record<(typeof shapeTools)[number]['value'], ReactNode>;
}) {
  const id = useId();
  const toolbar = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState<(typeof shapeTools)[number]>();
  const triggerId = (value: (typeof shapeTools)[number]['value']) => `${id}-${value}`;

  return <Popover.Root onOpenChange={(open, details) => {
    commitPending();
    if (!open) return;
    const next = shapeTools.find(tool => triggerId(tool.value) === details.trigger?.id);
    if (!next) return;
    setMenu(next);
    if (next.value !== 'shared' && next.value !== shape) selectShape(next.value);
  }}>
    <div ref={toolbar} className={`${s.viewportTools} ${s.shapeTools}`} role="group"
      aria-label={t('fursona-badge-workshop.shape')}>
      {shapeTools.map(tool => <CanvasToolButton key={tool.value} label={t(tool.label)} icon={tool.icon}
        pressed={tool.value === 'shared' ? undefined : shape === tool.value}
        render={button => <Popover.Trigger id={triggerId(tool.value)} render={button} />} />)}
    </div>
    <Popover.Portal>
      <Popover.Positioner anchor={toolbar} side="bottom" align="end" sideOffset={8} collisionPadding={12}
        collisionAvoidance={{ side: 'flip', align: 'shift', fallbackAxisSide: 'none' }} className={s.positioner}>
        <Popover.Popup className={s.shapePopup}>
          {menu && <>
            <Popover.Title className={s.panelTitle}>{t(menu.label)}</Popover.Title>
            {settings[menu.value]}
          </>}
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>;
}
