import { useEffect, useRef, useState } from 'react';
import type { Locale } from '../../i18n/locale';
import { qrImageErrorLabel } from './qr-image';

// Publish a local selection only after it is usable. A failed replacement
// must leave the current artwork (including a built-in preset) intact.
export function useLocalImage<T>(
  locale: Locale,
  load: (file: File, signal: AbortSignal) => Promise<T>,
  release?: (value: T) => void,
) {
  const request = useRef<AbortController>(undefined);
  const owned = useRef<T>(undefined);
  const [ready, setReady] = useState<{ file: File; value: T }>();
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);

  function clear() {
    request.current?.abort();
    if (owned.current) release?.(owned.current);
    owned.current = undefined;
  }
  useEffect(() => clear, []);

  function select(file?: File, commit?: () => void) {
    request.current?.abort();
    setError(undefined);
    setPending(!!file);
    if (!file) {
      clear();
      setReady(undefined);
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    const { signal } = controller;
    void load(file, signal).then(value => {
      if (signal.aborted) return release?.(value);
      if (owned.current) release?.(owned.current);
      owned.current = value;
      setReady({ file, value });
      setPending(false);
      commit?.();
    }, reason => {
      if (signal.aborted) return;
      setPending(false);
      setError(qrImageErrorLabel(reason, locale));
    });
  }

  return { ready, select, pending, error };
}
