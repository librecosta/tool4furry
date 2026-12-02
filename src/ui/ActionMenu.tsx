import { useRef, useState, type KeyboardEventHandler, type ReactElement, type ReactNode } from 'react';
import { ContextMenu as BaseContextMenu } from '@base-ui/react/context-menu';
import { Menu } from '@base-ui/react/menu';
import s from '../styles/menu.module.scss';

export function DropdownMenu({ trigger, children, container }: {
  trigger: ReactElement;
  children: ReactNode;
  container?: Menu.Portal.Props['container'];
}) {
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger render={trigger} />
      <Menu.Portal container={container}>
        <Menu.Positioner align="end" sideOffset={8} collisionPadding={12} className={s.positioner}>
          <Menu.Popup className={`${s.popup} ${s.animated}`}>{children}</Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

export function ContextMenu({ label, children, actions, className, container, onKeyDown }: {
  label: string;
  children: ReactNode;
  actions: ReactNode;
  className?: string;
  container?: Menu.Portal.Props['container'];
  onKeyDown?: KeyboardEventHandler<HTMLDivElement>;
}) {
  const trigger = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [keyboardAnchor, setKeyboardAnchor] = useState(false);

  return (
    <BaseContextMenu.Root open={open} onOpenChange={nextOpen => {
      if (nextOpen) setKeyboardAnchor(false);
      setOpen(nextOpen);
    }}>
      <BaseContextMenu.Trigger ref={trigger} role="group" aria-label={label} aria-haspopup="menu" tabIndex={0}
        className={className} onKeyDown={event => {
          onKeyDown?.(event);
          if (event.defaultPrevented || event.target !== event.currentTarget) return;
          if (event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey)) {
            event.preventDefault();
            setKeyboardAnchor(true);
            setOpen(true);
          }
        }}>
        {children}
      </BaseContextMenu.Trigger>
      <BaseContextMenu.Portal container={container}>
        <BaseContextMenu.Positioner anchor={keyboardAnchor ? trigger : undefined} collisionPadding={12}
          className={s.positioner}>
          <BaseContextMenu.Popup aria-label={label} className={`${s.popup} ${s.animated}`}
            finalFocus={keyboardAnchor ? trigger : undefined}>
            {actions}
          </BaseContextMenu.Popup>
        </BaseContextMenu.Positioner>
      </BaseContextMenu.Portal>
    </BaseContextMenu.Root>
  );
}

export function MenuItem({ label, icon, shortcut, onSelect, intent, disabled, className }: {
  label: string;
  icon?: ReactNode;
  shortcut?: string;
  onSelect?: () => void;
  intent?: 'danger';
  disabled?: boolean;
  className?: string;
}) {
  return (
    <Menu.Item label={label} onClick={onSelect} disabled={disabled} data-intent={intent}
      className={[s.item, className].filter(Boolean).join(' ')}>
      {icon && <span className={s.icon} aria-hidden>{icon}</span>}
      <span>{label}</span>
      {shortcut && <kbd className={s.shortcut} aria-hidden>{shortcut}</kbd>}
    </Menu.Item>
  );
}

export function MenuSeparator() {
  return <Menu.Separator className={s.separator} />;
}
