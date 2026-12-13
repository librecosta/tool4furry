import type { Icon } from '@phosphor-icons/react';
import { isValidElement, type ReactElement } from 'react';
import { IconButton } from '../../ui/Button';
import { Tooltip } from '../../ui/Tooltip';

export function CanvasToolButton({ label, icon: Icon, onClick, pressed, disabled, shortcut, size = 'compact', render }: {
  label: string;
  icon: Icon | ReactElement;
  onClick?: () => void;
  pressed?: boolean;
  disabled?: boolean;
  shortcut?: string | { label: string; aria: string };
  size?: 'compact' | 'sm';
  render?: (button: ReactElement) => ReactElement;
}) {
  const key = typeof shortcut === 'string' ? { label: shortcut, aria: shortcut } : shortcut;
  const button = <IconButton label={label} size={size} variant="ghost" onClick={onClick} aria-pressed={pressed}
    aria-keyshortcuts={key?.aria} disabled={disabled}>
    {isValidElement(Icon) ? Icon : <Icon size={size === 'sm' ? 20 : 18} aria-hidden />}
  </IconButton>;
  return <Tooltip content={key ? <>{label} · <kbd>{key.label}</kbd></> : label}>
    {render ? render(button) : button}
  </Tooltip>;
}
