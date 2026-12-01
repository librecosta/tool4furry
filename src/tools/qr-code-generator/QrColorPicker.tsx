import { translate } from '../../i18n/runtime';
import { useState, type ReactElement } from 'react';
import { Popover } from '@base-ui/react/popover';
import { HexColorPicker } from 'react-colorful';
import type { Locale } from '../../i18n/locale';
import { IconButton } from '../../ui/Button';
import { TextField } from '../../ui/TextField';

import '../../ui/color-picker/color-picker.css';
import type { HexColor } from './rendering/paint';
import s from './qr-color-picker.module.scss';

const hexColor = /^#[\da-f]{6}$/i;

export function QrColorPicker({ locale, label, value, onChange, trigger }: {
  locale: Locale;
  label: string;
  value: HexColor;
  onChange: (value: HexColor) => void;
  trigger?: ReactElement;
}) {
  const [draft, setDraft] = useState<string>();
  const picker = <Popover.Root onOpenChange={open => { if (!open) setDraft(undefined); }}>
    <Popover.Trigger aria-label={label} title={label} render={trigger ?? (
      <IconButton label={label} variant="ghost" className={s.swatchButton}>
        <span className={s.swatch} style={{ backgroundColor: value }} aria-hidden />
      </IconButton>
    )} />
    <Popover.Portal>
      <Popover.Positioner sideOffset={6} collisionPadding={12} className={s.positioner}>
        <Popover.Popup aria-label={label} className={s.picker}>
          <div data-palette-color-picker>
            <HexColorPicker color={value} onChange={next => {
              setDraft(undefined);
              onChange(next.toUpperCase() as HexColor);
            }} />
          </div>
          <TextField label="HEX" value={draft ?? value.toUpperCase()} maxLength={7} spellCheck={false}
            autoComplete="off" autoCapitalize="off" placeholder="#RRGGBB"
            error={draft !== undefined && !hexColor.test(draft)
              ? translate(locale, "qr-code-generator.useAColorInRrggbbFormat") : undefined}
            onChange={next => {
              setDraft(next);
              if (hexColor.test(next)) onChange(next as HexColor);
            }} />
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>;

  return trigger ? picker : <div className={s.field}><span>{label}</span>{picker}</div>;
}
