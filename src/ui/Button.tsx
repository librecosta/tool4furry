import styles from './Button.module.scss';
import type { ComponentProps, ReactNode } from 'react';
import { Spinner } from './Spinner';
import controls from './controls.module.scss';

export interface ButtonProps extends ComponentProps<'button'> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'field';
  size?: 'sm' | 'md' | 'compact';
  loading?: boolean;
}

export function Button({
  variant = 'secondary',
  size = 'md',
  loading = false,
  disabled,
  type = 'button',
  className,
  children,
  ...props
}: ButtonProps) {
  const variantClassName = variant === 'field' ? controls.fieldButton : controls[variant];
  const classes = [controls.button, variantClassName, size === 'sm' && controls.small, size === 'compact' && controls.compactButton,
    (props['aria-pressed'] === true || props['aria-pressed'] === 'true') && controls.active,
    className].filter(Boolean).join(' ');
  return (
    <button
      {...props}
      className={classes}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
    >
      <span className={[styles.content, loading && styles.hidden].filter(Boolean).join(' ')}>
        {children}
      </span>
      {loading && <Spinner size="compact" className={styles.spinner} />}
    </button>
  );
}

export function IconButton({
  label,
  size,
  className,
  children,
  ...props
}: Omit<ButtonProps, 'children' | 'aria-label'> & {
  label: string;
  children: ReactNode;
}) {
  return (
    <Button {...props} aria-label={label} size={size}
      className={[size === 'compact' && controls.compactIconButton, className].filter(Boolean).join(' ')}>
      {children}
    </Button>
  );
}
