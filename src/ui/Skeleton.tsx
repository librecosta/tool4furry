import s from './Skeleton.module.scss';

export function Skeleton({
  shape = 'text', paused = false, className,
}: {
  shape?: 'text' | 'rect' | 'circle';
  paused?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={[s.skeleton, s[shape], className].filter(Boolean).join(' ')}
      data-paused={paused || undefined}
    />
  );
}
