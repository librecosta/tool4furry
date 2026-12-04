import { useEffect, useRef, useState } from 'react';
import type { ColorQuery, ColorRequest, ColorResponse } from './color.worker';
import type { Mask } from './mask-edits';

type Preview = { file: File; mask: Mask; query: ColorQuery; response: ColorResponse };
type Session = {
  worker: Worker;
  inFlight?: { id: number; query: ColorQuery };
  latest?: ColorQuery;
  serial: number;
};

function sendNext(session: Session) {
  if (!session.latest || session.inFlight) return;
  const request = { id: ++session.serial, query: session.latest };
  session.inFlight = request;
  session.worker.postMessage(request satisfies ColorRequest);
}

export function useColorPreview(file: File | undefined, mask: Mask | undefined, query: ColorQuery | undefined) {
  const active = useRef<Session>(undefined);
  const [preview, setPreview] = useState<Preview>();
  const enabled = !!query;

  useEffect(() => {
    if (!enabled || !file || !mask) {
      setPreview(undefined);
      return;
    }
    let worker: Worker;
    try {
      worker = new Worker(new URL('./color.worker.ts', import.meta.url), { type: 'module' });
    } catch {
      return;
    }
    const session: Session = { worker, serial: 0 };
    active.current = session;
    worker.onmessage = ({ data }: MessageEvent<ColorResponse>) => {
      const job = session.inFlight;
      if (!job || data.id !== job.id || active.current !== session) return;
      session.inFlight = undefined;
      if (job.query === session.latest) setPreview({ file, mask, query: job.query, response: data });
      else sendNext(session);
    };
    worker.onerror = event => {
      event.preventDefault();
      if (session.latest && active.current === session) {
        setPreview({ file, mask, query: session.latest, response: { id: session.serial, error: 'pixels' } });
      }
    };
    worker.postMessage({ file, mask } satisfies ColorRequest);
    return () => {
      active.current = undefined;
      worker.terminate();
    };
  }, [enabled, file, mask]);

  useEffect(() => {
    if (!query || !file || !mask) return;
    const session = active.current;
    if (session) {
      session.latest = query;
      sendNext(session);
    } else {
      setPreview({ file, mask, query, response: { id: 0, error: 'pixels' } });
    }
  }, [query, file, mask]);

  const current = preview && preview.file === file && preview.mask === mask ? preview : undefined;
  return {
    pending: !!query && current?.query !== query,
    response: query && current?.query.seed === query.seed && current.query.direction === query.direction
      ? current.response : undefined,
  };
}
