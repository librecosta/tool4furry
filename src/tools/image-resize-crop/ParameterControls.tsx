import { useId } from 'react';
import { SegmentedControl } from '../../ui/SegmentedControl';
import motion from '../../styles/motion.module.scss';
import type { Capabilities } from '../image/browser-codec';
import type { NativeImageFormat } from '../image/types';
import imageStyles from '../image/image-workbench.module.scss';
import s from './resize.styles.module.scss';
import type { ResizeMessages } from './messages';

export type { ResizeMessages } from './messages';

export function ParameterChoices<Value extends string>({
  label, value, options, disabled, onValueChange,
}: {
  label: string;
  value: Value;
  options: readonly {value: Value; label: string}[];
  disabled?: boolean;
  onValueChange: (value: Value) => void;
}) {
  const name = useId();
  return (
    <fieldset className={imageStyles.group}>
      <legend className={imageStyles.legend}>{label}</legend>
      <div className={s.parameterChoices}>
        {options.map(option => (
          <label key={option.value} className={[
            s.parameterChoice, motion.selection,
            value === option.value && s.parameterChosen,
            disabled && imageStyles.disabled,
          ].filter(Boolean).join(' ')}>
            <input
              type="radio" name={name} value={option.value}
              checked={value === option.value} disabled={disabled}
              onChange={() => onValueChange(option.value)}
              className={imageStyles.radio}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function ParameterModes({
  advanced,
  onChange,
  t,
}: {
  advanced: boolean;
  onChange: (advanced: boolean) => void;
  t: ResizeMessages;
}) {
  return (
    <SegmentedControl
      label={t.parameterModes}
      value={advanced}
      items={[
        { value: false, label: t.quick },
        { value: true, label: t.advanced },
      ]}
      onValueChange={onChange}
    />
  );
}

export function FormatChoices({
  value,
  onChange,
  capabilities,
  disabled,
  t,
}: {
  value: NativeImageFormat;
  onChange: (format: NativeImageFormat) => void;
  capabilities?: Capabilities;
  disabled?: boolean;
  t: ResizeMessages;
}) {
  const name = useId();
  return (
    <fieldset className={imageStyles.group}>
      <legend className={imageStyles.legend}>{t.format}</legend>
      <div className={[imageStyles.choices, s.formats].filter(Boolean).join(' ')}>
        {(['png', 'jpeg', 'webp'] as const).map((format) => {
          const unavailable = disabled || !capabilities?.[format]?.supported;
          return (
            <label
              key={format}
              className={[
                imageStyles.choice,
                value === format && !unavailable && imageStyles.chosen,
                unavailable && imageStyles.disabled,
              ].filter(Boolean).join(' ')}
            >
              <input
                type="radio"
                name={name}
                value={format}
                checked={value === format}
                disabled={unavailable}
                aria-description={
                  capabilities && !capabilities[format]?.supported
                    ? t.unsupported
                    : undefined
                }
                onChange={() => onChange(format)}
                className={imageStyles.radio}
              />
              <span className={imageStyles.choiceLabel}>
                {format === 'jpeg' ? 'JPEG' : format.toUpperCase()}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
