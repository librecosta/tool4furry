import { Popover } from '@base-ui/react/popover';
import type { ReactNode } from 'react';
import { IconButton } from '../../ui/Button';
import { Tooltip } from '../../ui/Tooltip';
import s from './BackgroundRemover.module.scss';

export function ToolbarPanel({ label, icon, primary, disabled, showTitle = true, open, onOpenChange, children }: {
  label: string; icon: ReactNode; primary?: boolean; disabled?: boolean; showTitle?: boolean;
  open: boolean; onOpenChange: (open: boolean) => void; children: ReactNode;
}) {
  return <Popover.Root open={open} onOpenChange={onOpenChange}>
    <Tooltip content={label}>
      <Popover.Trigger render={<IconButton size="compact" label={label} className={s.captionButton} variant={primary ? 'primary' : 'ghost'}
        aria-pressed={open || undefined} disabled={disabled}>
        <span className={s.toolbarCaption}>{icon}<span aria-hidden>{label}</span></span>
      </IconButton>} />
    </Tooltip>
    <Popover.Portal>
      <Popover.Positioner className={s.settingsPositioner} sideOffset={8} align="end" collisionPadding={12}>
        <Popover.Popup className={s.settingsPopup} aria-label={showTitle ? undefined : label}>
          {showTitle && <Popover.Title className={s.settingsTitle}>{label}</Popover.Title>}
          {children}
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>;
}
