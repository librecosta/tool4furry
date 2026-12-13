import { useEffect, useRef, useState, type RefObject } from 'react';
import type { InferenceState } from '../background-remover/inference-client';
import type { Model, WorkPhase } from '../background-remover/protocol';
import type { BadgeCutout } from './badge-cutout';
import type { BadgeFace, BadgeSide, ImageReference } from './badge-document';
import type { BadgeHistory } from './badge-history';
import type { BadgeImages } from './use-badge-images';

type CutoutStatus = { side: BadgeSide; phase: WorkPhase; progress?: InferenceState['progress'] };

export function useBadgeCutout(images: BadgeImages, latest: RefObject<BadgeHistory>,
  apply: (side: BadgeSide, previous: ImageReference, original: ImageReference, next: ImageReference) => void) {
  const controller = useRef<BadgeCutout | undefined>(undefined);
  const active = useRef<{ side: BadgeSide; abort: AbortController } | null>(null);
  const [model, setModel] = useState<Model>('u2netp');
  const [status, setStatus] = useState<CutoutStatus>();
  const [failed, setFailed] = useState<BadgeSide>();

  useEffect(() => () => {
    active.current?.abort.abort();
    active.current = null;
    controller.current?.dispose();
    controller.current = undefined;
  }, []);

  function cancel() {
    active.current?.abort.abort();
  }

  function sourceChanged(side: BadgeSide) {
    if (active.current?.side === side) cancel();
    setFailed(previous => previous === side ? undefined : previous);
  }

  async function run(side: BadgeSide) {
    const face: BadgeFace = latest.current.present[side];
    const previous = face.image;
    if (!previous || images.replacing(side) || active.current) return;
    const original = face.originalImage ?? previous;
    const asset = images.hold(original);
    if (!asset) return;
    const job = { side, abort: new AbortController() };
    const { signal } = job.abort;
    active.current = job;
    setFailed(undefined);
    setStatus({ side, phase: 'preparing-resources' });
    try {
      const { BadgeCutout } = await import('./badge-cutout');
      signal.throwIfAborted();
      const next = await (controller.current ??= new BadgeCutout()).run(asset.blob, asset.bitmap, model, signal, state => {
        if (signal.aborted || active.current !== job) return;
        switch (state.phase) {
          case 'preparing-resources':
          case 'initializing-model':
          case 'removing-background':
          case 'preparing-result':
            setStatus({ side, phase: state.phase, progress: state.progress });
            break;
        }
      });
      const current = latest.current.present[side];
      if (signal.aborted || current.image?.id !== previous.id ||
        (current.imageComposition.placement !== 'character' && !current.fullArtwork) ||
        images.replacing(side)) {
        next.close();
        return;
      }
      apply(side, previous, original, images.addDerived(original, next));
    } catch {
      if (!signal.aborted) setFailed(side);
    } finally {
      asset.release();
      if (active.current === job) {
        active.current = null;
        setStatus(undefined);
      }
    }
  }

  return { model, setModel, status, failed, run, cancel, sourceChanged };
}

export type BadgeCutoutControls = ReturnType<typeof useBadgeCutout>;
