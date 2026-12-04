import { Popover } from '@base-ui/react/popover';
import type { ReactNode } from 'react';
import { IconButton } from '../../ui/Button';
import s from './BackgroundRemover.module.scss';

export function ToolbarPanel({ label, icon, shortcut, primary, disabled, active, open, onOpenChange, children }: {
  label: string; icon: ReactNode; shortcut?: string; primary?: boolean; disabled?: boolean; active?: boolean;
  open: boolean; onOpenChange: (open: boolean) => void; children: ReactNode;
}) {
  return <Popover.Root open={open} onOpenChange={onOpenChange}>
    <Popover.Trigger render={<IconButton label={label} title={shortcut ? `${label} (${shortcut})` : label}
      variant={primary ? 'primary' : 'ghost'} aria-pressed={open || active || undefined} aria-keyshortcuts={shortcut} disabled={disabled}>
      {icon}
    </IconButton>} />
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
