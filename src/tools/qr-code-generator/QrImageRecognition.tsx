import { ScanIcon } from '@phosphor-icons/react';
import { useEffect, useEffectEvent, useRef } from 'react';
import type { Locale } from '../../i18n/locale';
import { Button } from '../../ui/Button';
import { ErrorText, tr } from '../general/ui';
import { useJob } from '../general/use-job';
import { qrImageAccept } from './qr-image';
import { recognizeQrImage } from './verification/recognition';

export function QrImageRecognition({ locale, disabled = false, contentRevision, onContent }: {
  locale: Locale;
  disabled?: boolean;
  contentRevision?: string;
  onContent: (text: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const { result, error, busy, run, invalidate } = useJob<{ text: string; revision?: string }>(locale);
  const scanLabel = tr(locale, '识别图片', 'Scan image');
  const invalidateCurrent = useEffectEvent(invalidate);
  const deliver = useEffectEvent((value: NonNullable<typeof result>) => {
    if (!disabled && value.revision === contentRevision) onContent(value.text);
  });

  useEffect(() => {
    invalidateCurrent();
  }, [contentRevision, disabled]);
  useEffect(() => {
    if (result) deliver(result);
  }, [result]);

  return <div>
    <input
      ref={input}
      hidden
      type="file"
      accept={qrImageAccept}
      disabled={disabled || busy}
      data-qr-recognition-input
      onChange={event => {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = '';
        if (file && !disabled) {
          void run(async signal => ({ text: await recognizeQrImage(file, signal), revision: contentRevision }));
        }
      }}
    />
    {busy ? <Button size="sm" variant="secondary" onClick={invalidate}>
      {tr(locale, '取消识别', 'Cancel scan')}
    </Button> : <Button size="sm" variant="secondary" disabled={disabled} onClick={() => input.current?.click()}>
      <ScanIcon size={16} aria-hidden="true" /> {scanLabel}
    </Button>}
    <ErrorText error={error} />
  </div>;
}
