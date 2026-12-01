import type { ReactNode } from 'react';
import { CheckCircleIcon, InfoIcon, WarningCircleIcon, WarningIcon } from '@phosphor-icons/react';
import s from './InlineAlert.module.scss';

const icons = {
  info: InfoIcon,
  positive: CheckCircleIcon,
  warning: WarningIcon,
  danger: WarningCircleIcon,
};

export function InlineAlert({
  tone = 'info', announce, children, className,
}: {
  tone?: keyof typeof icons;
  announce?: 'polite' | 'assertive';
  children: ReactNode;
  className?: string;
}) {
  const Icon = icons[tone];
  const role = announce === 'assertive' ? 'alert' : announce === 'polite' ? 'status' : undefined;
  return (
    <div role={role} className={[s.alert, s[tone], className].filter(Boolean).join(' ')}>
      <Icon size={18} className={s.icon} aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}
