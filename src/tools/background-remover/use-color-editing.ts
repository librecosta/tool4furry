import { useCallback, useEffect, useRef, useState } from 'react';
import type { ColorQuery, ColorRequest, ColorResponse } from './color.worker';
import type { Mask } from './mask-edits';

type Job = { id: number; complete: (response: ColorResponse) => void };
type Session = { file: File; worker: Worker; job?: Job };

export function useColorEditing() {
  const session = useRef<Session>(undefined);
  const serial = useRef(0);
  const [pending, setPending] = useState(false);

  const cancel = useCallback(() => {
    if (session.current) session.current.job = undefined;
    setPending(false);
  }, []);
  const release = useCallback(() => {
    session.current?.worker.terminate();
    session.current = undefined;
  }, []);
  useEffect(() => release, [release]);

  const run = (file: File, mask: Mask, query: ColorQuery, complete: Job['complete']) => {
    if (session.current?.job) return;
    const id = ++serial.current;
    try {
      if (session.current?.file !== file) {
        release();
        const worker = new Worker(new URL('./color.worker.ts', import.meta.url), { type: 'module' });
        const active: Session = { file, worker };
        session.current = active;
        worker.onmessage = ({ data }: MessageEvent<ColorResponse>) => {
          if (session.current !== active || active.job?.id !== data.id) return;
          const { complete } = active.job;
          active.job = undefined;
          setPending(false);
          complete(data);
        };
        worker.onerror = event => {
          event.preventDefault();
          if (session.current !== active) return;
          const job = active.job;
          release();
          setPending(false);
          job?.complete({ id: job.id, error: 'pixels' });
        };
        worker.postMessage({ file } satisfies ColorRequest);
      }
      const active = session.current;
      active.job = { id, complete };
      active.worker.postMessage({ id, mask, query } satisfies ColorRequest);
      setPending(true);
    } catch {
      release();
      setPending(false);
      complete({ id, error: 'pixels' });
    }
  };

  return { pending, run, cancel, release };
}
