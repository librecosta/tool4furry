import { useEffect, useMemo } from 'react';
import { AnimationClient } from './animation-client';

type PosterJob = (client: AnimationClient, signal: AbortSignal) => Promise<void>;

export function useAnimationPosters(paused: boolean) {
  const requests = useMemo(() => {
    const client = new AnimationClient();
    let lifetime: AbortController | undefined;
    let picture: PosterJob | undefined;
    let thumbnail: PosterJob | undefined;
    let active = false;

    async function pump() {
      const signal = lifetime?.signal;
      if (!signal || signal.aborted || active) return;
      active = true;
      try {
        while (!signal.aborted) {
          const next = picture ?? thumbnail;
          if (!next) break;
          if (picture) picture = undefined;
          else thumbnail = undefined;
          try { await next(client, signal); } catch { /* Keep the last decoded preview. */ }
        }
      } finally {
        active = false;
        if (lifetime?.signal !== signal) void pump();
      }
    }

    return {
      start() { lifetime = new AbortController(); void pump(); },
      stop() {
        lifetime?.abort();
        picture = thumbnail = undefined;
        client.close();
      },
      picture(job?: PosterJob) { picture = job; void pump(); },
      thumbnails(job?: PosterJob) { thumbnail = job; void pump(); },
    };
  }, []);

  useEffect(() => {
    if (paused) return;
    requests.start();
    return () => requests.stop();
  }, [paused, requests]);
  return requests;
}
