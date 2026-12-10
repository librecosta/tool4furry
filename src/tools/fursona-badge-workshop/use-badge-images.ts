import { useEffect, useRef, useState, type RefObject } from 'react';
import { decodeChecked, readImageSource } from '../image/browser-codec';
import { ImageResources } from '../image/resources';
import { mime } from '../image/types';
import type { BadgeImageTarget, BadgeSide, ImageReference, ImageSlot, LanyardSide } from './badge-document';
import { referencedBadgeImages, type BadgeHistory } from './badge-history';

export const badgeImageAccept = `${Object.values(mime).join(',')},.png,.jpg,.jpeg,.webp,.avif`;

type ImageStatus = 'reading' | 'imageError';
type SlotKey = `${BadgeSide}:${ImageSlot}` | `${LanyardSide}:pattern`;

export function imageTargetKey([side, slot]: BadgeImageTarget): SlotKey {
  return `${side}:${slot}` as SlotKey;
}

export function useBadgeImages(history: BadgeHistory, latest: RefObject<BadgeHistory>,
  onImageChange: (target: BadgeImageTarget, image?: ImageReference) => void) {
  const [resources] = useState(() => new ImageResources());
  const assets = useRef(new Map<string, ImageBitmap>());
  const requests = useRef(new Map<SlotKey, number>());
  const [status, setStatus] = useState<Partial<Record<SlotKey, ImageStatus>>>({});

  function updateStatus(key: SlotKey, value?: ImageStatus) {
    setStatus(current => ({ ...current, [key]: value }));
  }

  useEffect(() => {
    const bitmaps = assets.current;
    const pending = requests.current;
    return () => {
      pending.clear();
      for (const bitmap of bitmaps.values()) resources.close(bitmap);
      bitmaps.clear();
    };
  }, [resources]);

  useEffect(() => {
    const referenced = referencedBadgeImages(history);
    // A decode may have committed a new snapshot before React paints it.
    if (latest.current !== history)
      for (const id of referencedBadgeImages(latest.current)) referenced.add(id);
    for (const [id, bitmap] of assets.current) {
      if (referenced.has(id)) continue;
      resources.close(bitmap);
      assets.current.delete(id);
    }
  }, [history, latest, resources]);

  const serial = useRef(0);
  async function load(target: BadgeImageTarget, file: File) {
    const key = imageTargetKey(target);
    const request = ++serial.current;
    requests.current.set(key, request);
    updateStatus(key, 'reading');
    try {
      const source = await readImageSource(file);
      if (requests.current.get(key) !== request) return;
      const bitmap = await decodeChecked(source.blob, source.info, resources);
      if (requests.current.get(key) !== request) {
        resources.close(bitmap);
        return;
      }
      const reference = { id: `${key}:${request}`, name: file.name };
      assets.current.set(reference.id, bitmap);
      requests.current.delete(key);
      onImageChange(target, reference);
      updateStatus(key);
    } catch {
      if (requests.current.get(key) === request) {
        requests.current.delete(key);
        updateStatus(key, 'imageError');
      }
    }
  }

  function remove(target: BadgeImageTarget) {
    const key = imageTargetKey(target);
    requests.current.delete(key);
    onImageChange(target);
    updateStatus(key);
  }

  function cancelPending() {
    requests.current.clear();
    setStatus({});
  }

  return { load, remove, cancelPending, status,
    bitmap: (reference?: ImageReference) => reference && assets.current.get(reference.id),
  };
}

export type BadgeImages = ReturnType<typeof useBadgeImages>;
