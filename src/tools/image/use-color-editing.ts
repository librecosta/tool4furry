import { useCallback, useEffect, useRef, useState } from 'react';
import type { ColorQuery, ColorRequest, ColorResponse } from './color.worker';
import type { Mask } from './mask-edits';

type Job = { id: number; complete: (response: ColorResponse) => void };
type Source = File | HTMLImageElement;
type Session = { source: Source; worker: Worker; ready: Promise<void>; job?: Job };

export function useColorEditing() {
  const session = useRef<Session>(undefined);
  const serial = useRef(0);
  const [pending, setPending] = useState(false);

  const release = useCallback(() => {
    session.current?.worker.terminate();
    session.current = undefined;
  }, []);
  useEffect(() => release, [release]);
  const cancel = useCallback(() => {
    if (session.current?.job) release();
    setPending(false);
  }, [release]);

  const run = async (source: Source, mask: Mask, query: ColorQuery, complete: Job['complete'], tiles = false) => {
    if (session.current?.job) return;
    const id = ++serial.current;
    let active: Session | undefined;
    try {
      if (session.current?.source !== source) {
        release();
        const worker = new Worker(new URL('./color.worker.ts', import.meta.url), { type: 'module' });
        const current: Session = { source, worker, ready: Promise.resolve() };
        active = session.current = current;
        worker.onmessage = ({ data }: MessageEvent<ColorResponse>) => {
          if (session.current !== current || current.job?.id !== data.id) return;
          const { complete } = current.job;
          current.job = undefined;
          setPending(false);
          complete(data);
        };
        worker.onerror = event => {
          event.preventDefault();
          if (session.current !== current) return;
          const job = current.job;
          release();
          setPending(false);
          job?.complete({ id: job.id, error: 'pixels' });
        };
        if (source instanceof Blob) {
          worker.postMessage({ source } satisfies ColorRequest);
        } else {
          current.ready = createImageBitmap(source).then(bitmap => {
            if (session.current !== current) bitmap.close();
            else worker.postMessage({ source: bitmap } satisfies ColorRequest, [bitmap]);
          });
        }
      }
      active = session.current;
      active.job = { id, complete };
      setPending(true);
      await active.ready;
      if (session.current === active && active.job?.id === id)
        active.worker.postMessage({ id, mask, query, tiles } satisfies ColorRequest);
    } catch {
      if (active && session.current !== active) return;
      release();
      setPending(false);
      complete({ id, error: 'pixels' });
    }
  };

  return { pending, run, cancel, release };
}
