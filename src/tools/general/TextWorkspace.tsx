import { translate } from '../../i18n/runtime';
import type { ReactNode } from 'react';
import type { Locale } from '../../i18n/locale';
import { TextAreaField } from '../../ui/TextField';
import { Button } from '../../ui/Button';
import { Frame, ErrorText, TextDelivery } from './ui';
import s from './ui.module.scss';
export default function TextWorkspace({
  locale,
  input,
  onInput,
  output,
  error,
  children,
  filename,
  maxLength = 500000,
}: {
  locale: Locale;
  input: string;
  onInput: (s: string) => void;
  output: string;
  error?: string;
  children?: ReactNode;
  filename?: string;
  maxLength?: number;
}) {
  return (
    <Frame locale={locale}>
      {children}
      <div className={s.columns}>
        <TextAreaField
          label={translate(locale, "general.input")}
          rows={14}
          maxLength={maxLength}
          value={input}
          onChange={onInput}
        />
        <TextAreaField
          label={translate(locale, "general.result")}
          rows={14}
          value={output}
          readOnly
          onChange={() => {}}
        />
      </div>
      <ErrorText error={error} />
      <div className={s.row}>
        <TextDelivery
          value={output}
          locale={locale}
          filename={filename}
          enabled={!!input && !error}
        />
        <Button onClick={() => onInput('')}>
          {translate(locale, "general.clear")}
        </Button>
      </div>
    </Frame>
  );
}
