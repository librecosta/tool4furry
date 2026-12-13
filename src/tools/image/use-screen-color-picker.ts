import { useEffect, useRef, useState } from 'react';

type ScreenPicker = { open: (options: { signal: AbortSignal }) => Promise<{ sRGBHex: string }> };
const getScreenPicker = () => (window as Window & { EyeDropper?: new () => ScreenPicker }).EyeDropper;

export function useScreenColorPicker<T extends string>() {
  const [available, setAvailable] = useState(false);
  const [picking, setPicking] = useState<T>();
  const pending = useRef<{ target: T; controller: AbortController }>(null);

  useEffect(() => {
    setAvailable(typeof getScreenPicker() === 'function');
    return () => {
      const request = pending.current;
      pending.current = null;
      request?.controller.abort();
    };
  }, []);

  function cancel(target?: T) {
    const request = pending.current;
    if (!request || (target !== undefined && target !== request.target)) return;
    pending.current = null;
    request.controller.abort();
    setPicking(undefined);
  }

  async function pick(target: T, apply: (hex: string) => void, onError: () => void) {
    const EyeDropper = getScreenPicker();
    if (!EyeDropper) return;
    cancel();
    const controller = new AbortController();
    const request = { target, controller };
    pending.current = request;
    setPicking(target);
    try {
      const { sRGBHex } = await new EyeDropper().open({ signal: controller.signal });
      if (pending.current === request) apply(sRGBHex.toUpperCase());
    } catch (error) {
      if (pending.current === request && !(error instanceof DOMException && error.name === 'AbortError')) onError();
    } finally {
      if (pending.current === request) {
        pending.current = null;
        setPicking(undefined);
      }
    }
  }

  return { available, picking, pick, cancel };
}
