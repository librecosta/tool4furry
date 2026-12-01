import type { ReactNode } from 'react';
import s from './EmptyState.module.scss';

export function EmptyState({
  title, description, icon, action, density = 'regular', className,
}: {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  density?: 'regular' | 'compact';
  className?: string;
}) {
  return (
    <div className={[s.state, density === 'compact' && s.compact, className].filter(Boolean).join(' ')}>
      {icon && <span aria-hidden="true" className={s.icon}>{icon}</span>}
      <div className={s.copy}>
        <p className={s.title}>{title}</p>
        {description && <div className={s.description}>{description}</div>}
      </div>
      {action}
    </div>
  );
}
