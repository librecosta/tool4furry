import { Popover } from '@base-ui/react/popover';
import type { ReactNode } from 'react';
import { IconButton } from '../../ui/Button';
import { Tooltip } from '../../ui/Tooltip';
import s from './BackgroundRemover.module.scss';

export function ToolbarPanel({ label, icon, shortcut, primary, disabled, active, open, onOpenChange, children }: {
  label: string; icon: ReactNode; shortcut?: string; primary?: boolean; disabled?: boolean; active?: boolean;
  open: boolean; onOpenChange: (open: boolean) => void; children: ReactNode;
}) {
  return <Popover.Root open={open} onOpenChange={onOpenChange}>
    <Tooltip content={shortcut ? <>{label} · <kbd>{shortcut}</kbd></> : label}>
      <Popover.Trigger render={<IconButton label={label} variant={primary ? 'primary' : 'ghost'}
        aria-pressed={open || active || undefined} aria-keyshortcuts={shortcut} disabled={disabled}>
        <span className={s.toolbarCaption}>{icon}<span aria-hidden>{label}</span></span>
      </IconButton>} />
    </Tooltip>
    <Popover.Portal>
      <Popover.Positioner className={s.settingsPositioner} sideOffset={8} align="end" collisionPadding={12}>
        <Popover.Popup className={s.settingsPopup}>
          <Popover.Title className={s.settingsTitle}>{label}</Popover.Title>
          {children}
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>;
}
