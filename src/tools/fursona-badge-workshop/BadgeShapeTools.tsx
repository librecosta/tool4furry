import { Popover } from '@base-ui/react/popover';
import { PolygonIcon, RectangleIcon, ShieldIcon } from '@phosphor-icons/react';
import { useId, useRef, type ReactNode } from 'react';
import type { Translate } from '../../i18n/runtime';
import { CanvasToolButton } from '../image/CanvasToolButton';
import type { BadgeShape } from './badge-document';
import s from './workshop.module.scss';

const shapeTools = [
  { shape: 'rectangle', label: 'fursona-badge-workshop.rectangle', icon: RectangleIcon },
  { shape: 'silhouette', label: 'fursona-badge-workshop.silhouette', icon: PolygonIcon },
  { shape: 'crest', label: 'fursona-badge-workshop.crest', icon: ShieldIcon },
] as const;

export function BadgeShapeTools({ shape, selectShape, commitPending, t, children }: {
  shape: BadgeShape;
  selectShape: (shape: BadgeShape) => void;
  commitPending: () => void;
  t: Translate;
  children: ReactNode;
}) {
  const id = useId();
  const toolbar = useRef<HTMLDivElement>(null);
  const triggerId = (value: BadgeShape) => `${id}-${value}`;

  return <Popover.Root onOpenChange={(open, details) => {
    if (!open) {
      commitPending();
      return;
    }
    const next = shapeTools.find(tool => triggerId(tool.shape) === details.trigger?.id)?.shape;
    if (next && next !== shape) {
      commitPending();
      selectShape(next);
    }
  }}>
    <div ref={toolbar} className={`${s.viewportTools} ${s.shapeTools}`} role="group"
      aria-label={t('fursona-badge-workshop.shape')}>
      {shapeTools.map(tool => <CanvasToolButton key={tool.shape} label={t(tool.label)} icon={tool.icon}
        pressed={shape === tool.shape} render={button => <Popover.Trigger id={triggerId(tool.shape)} render={button} />} />)}
    </div>
    <Popover.Portal>
      <Popover.Positioner anchor={toolbar} side="bottom" align="end" sideOffset={8} collisionPadding={12}
        collisionAvoidance={{ side: 'flip', align: 'shift', fallbackAxisSide: 'none' }} className={s.positioner}>
        <Popover.Popup className={s.shapePopup}>
          <Popover.Title className={s.panelTitle}>{t('fursona-badge-workshop.specifications')}</Popover.Title>
          {children}
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>;
}
