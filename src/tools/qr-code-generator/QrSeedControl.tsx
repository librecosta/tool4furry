import { translate } from '../../i18n/runtime';
import { useState, type RefObject } from 'react';
import { ShuffleIcon } from '@phosphor-icons/react';
import type { Locale } from '../../i18n/locale';
import { IconButton } from '../../ui/Button';
import { Tooltip } from '../../ui/Tooltip';

import s from './qr-workspace.module.scss';

function validSeed(value: string) {
  return /^\d{1,10}$/.test(value) && Number(value) <= 0xffffffff;
}

export function QrSeedControl({ locale, value, onChange, container }: {
  locale: Locale;
  value: number;
  onChange: (value: number) => void;
  container?: RefObject<HTMLDivElement | null>;
}) {
  const [draft, setDraft] = useState<string>();
  const invalid = draft !== undefined && !validSeed(draft);
  const label = translate(locale, "qr-code-generator.seed");
  const shuffle = translate(locale, "qr-code-generator.newSeed");
  return <div className={s.seedControl}>
    <label>
      <span className={s.seedLabel}>{label}</span>
      <input aria-label={label} value={draft ?? String(value)} inputMode="numeric" maxLength={10} autoComplete="off"
        aria-invalid={invalid || undefined}
        aria-description={invalid ? translate(locale, "qr-code-generator.useAnIntegerFrom0To4294967295") : undefined}
        onBlur={() => setDraft(undefined)} onChange={event => {
          const next = event.target.value;
          setDraft(next);
          if (validSeed(next)) onChange(Number(next));
        }} />
    </label>
    <Tooltip borderless content={shuffle} container={container}>
      <IconButton variant="ghost" label={shuffle} className={s.shuffleSeed} onClick={() => {
        setDraft(undefined);
        const [next] = crypto.getRandomValues(new Uint32Array(1));
        onChange(next === value ? (next + 1) >>> 0 : next);
      }}><ShuffleIcon size={18} aria-hidden /></IconButton>
    </Tooltip>
  </div>;
}
