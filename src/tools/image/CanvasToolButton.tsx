import type { Icon } from '@phosphor-icons/react';
import { IconButton } from '../../ui/Button';
import { Tooltip } from '../../ui/Tooltip';

export function CanvasToolButton({ label, icon: Icon, onClick, pressed, disabled, shortcut, size = 'compact' }: {
  label: string;
  icon: Icon;
  onClick: () => void;
  pressed?: boolean;
  disabled?: boolean;
  shortcut?: string | { label: string; aria: string };
  size?: 'compact' | 'sm';
}) {
  const key = typeof shortcut === 'string' ? { label: shortcut, aria: shortcut } : shortcut;
  return <Tooltip content={key ? <>{label} · <kbd>{key.label}</kbd></> : label}>
    <IconButton label={label} size={size} variant="ghost" onClick={onClick} aria-pressed={pressed}
      aria-keyshortcuts={key?.aria} disabled={disabled}>
      <Icon size={size === 'sm' ? 20 : 18} aria-hidden />
    </IconButton>
  </Tooltip>;
}
