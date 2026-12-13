import { useState } from 'react';
import { Popover } from '@base-ui/react/popover';
import type { Translate } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { HexColorPicker } from '../../ui/color-picker/HexColorPicker';
import { TextField } from '../../ui/TextField';
import { normalizeHex } from '../image/color';
import s from './workshop.module.scss';

export function BadgeColorField({ label, color, change, commit, locale, t }: {
  label: string; color: string; change: (color: string) => void; commit: () => void; locale: string; t: Translate;
}) {
  const [draft, setDraft] = useState<string>();
  return (
    <div className={s.colorField}>
      <span>{label}</span>
      <Popover.Root onOpenChange={open => {
        if (open) return;
        setDraft(undefined);
        commit();
      }}>
        <Popover.Trigger render={
          <Button variant="secondary" size="compact" aria-label={label}>
            <span className={s.swatch} style={{ backgroundColor: color }} aria-hidden="true" />
            <span className={s.hex}>{color.toUpperCase()}</span>
          </Button>
        } />
        <Popover.Portal>
          <Popover.Positioner sideOffset={8} align="end" collisionPadding={12} className={s.positioner}>
            <Popover.Popup className={s.colorPopup}>
              <HexColorPicker label={label} color={color} lang={locale} onChange={next => {
                setDraft(undefined);
                change(next);
              }} />
              <TextField label={t('fursona-badge-workshop.hex')} value={draft ?? color.toUpperCase()} onChange={next => {
                setDraft(next);
                const valid = normalizeHex(next);
                if (valid) change(valid);
              }} onBlur={() => setDraft(undefined)} spellCheck={false} />
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
}
