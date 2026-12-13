import fieldStyles from './Field.module.scss';
import type { ComponentProps, ReactNode } from 'react';
import controls from './controls.module.scss';
import { FieldFrame, useField, type FieldProps } from './Field';

type Controlled = FieldProps & {
  value: string;
  onChange: (value: string) => void;
};
export type TextFieldProps = Controlled &
  Omit<
    ComponentProps<'input'>,
    keyof Controlled | 'onChange' | 'defaultValue' | 'type'
  > & { type?: 'text' | 'email' | 'url' | 'password' | 'search' | 'tel' | 'date' | 'time'; labelAction?: ReactNode };
export type TextAreaFieldProps = Controlled &
  Omit<
    ComponentProps<'textarea'>,
    keyof Controlled | 'onChange' | 'defaultValue'
  > & { labelAction?: ReactNode };
export function TextField({
  label,
  labelAction,
  hint,
  error,
  id,
  required,
  value,
  onChange,
  className,
  ...props
}: TextFieldProps) {
  const field = { label, hint, error, id, required };
  const ids = useField(field);
  return (
    <FieldFrame {...field} ids={ids} labelAction={labelAction}>
      <input
        {...props}
        className={[controls.input, className].filter(Boolean).join(' ')}
        id={ids.id}
        required={required}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={!!error || undefined}
        aria-describedby={
          [ids.describedBy, props['aria-describedby']]
            .filter(Boolean)
            .join(' ') || undefined
        }
      />
    </FieldFrame>
  );
}
export function TextAreaField({
  label,
  labelAction,
  hint,
  error,
  id,
  required,
  value,
  onChange,
  className,
  ...props
}: TextAreaFieldProps) {
  const field = { label, hint, error, id, required };
  const ids = useField(field);
  const sx = [
    controls.input,
    fieldStyles.area,
  ].filter(Boolean).join(' ');
  return (
    <FieldFrame {...field} ids={ids} labelAction={labelAction}>
      <textarea
        {...props}
        className={[sx, className].filter(Boolean).join(' ')}
        id={ids.id}
        required={required}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={!!error || undefined}
        aria-describedby={
          [ids.describedBy, props['aria-describedby']]
            .filter(Boolean)
            .join(' ') || undefined
        }
      />
    </FieldFrame>
  );
}
