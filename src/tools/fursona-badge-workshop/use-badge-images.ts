import { useEffect, useRef, useState, type RefObject } from 'react';
import { decodeChecked, readImageSource } from '../image/browser-codec';
import { ImageResources } from '../image/resources';
import { mime } from '../image/types';
import type { BadgeImageTarget, BadgeSide, ImageReference, ImageSlot, LanyardSide } from './badge-document';
import { referencedBadgeImages, type BadgeHistory } from './badge-history';

export const badgeImageAccept = `${Object.values(mime).join(',')},.png,.jpg,.jpeg,.webp,.avif`;

type ImageStatus = 'reading' | 'imageError';
type SlotKey = `${BadgeSide}:${ImageSlot}` | `${LanyardSide}:pattern`;
type ImageAsset = { bitmap: ImageBitmap; blob?: Blob };

export function imageTargetKey([side, slot]: BadgeImageTarget): SlotKey {
  return `${side}:${slot}` as SlotKey;
}

export function useBadgeImages(history: BadgeHistory, latest: RefObject<BadgeHistory>,
  onImageChange: (target: BadgeImageTarget, image?: ImageReference, asCharacter?: boolean) => void) {
  const [resources] = useState(() => new ImageResources());
  const assets = useRef(new Map<string, ImageAsset>());
  const inUse = useRef(new Map<string, number>());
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
      for (const { bitmap } of bitmaps.values()) resources.close(bitmap);
      bitmaps.clear();
    };
  }, [resources]);

  function releaseUnused() {
    const referenced = referencedBadgeImages(latest.current);
    for (const [id, { bitmap }] of assets.current) {
      if (referenced.has(id) || inUse.current.has(id)) continue;
      resources.close(bitmap);
      assets.current.delete(id);
    }
  }
  useEffect(releaseUnused, [history, latest, resources]);

  const serial = useRef(0);
  async function load(target: BadgeImageTarget, file: File, asCharacter?: boolean) {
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
      assets.current.set(reference.id, { bitmap, blob: target[1] === 'image' ? source.blob : undefined });
      requests.current.delete(key);
      onImageChange(target, reference, asCharacter);
      releaseUnused();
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

  function hold(reference: ImageReference) {
    const asset = assets.current.get(reference.id);
    if (!asset?.blob) return undefined;
    return { bitmap: asset.bitmap, blob: asset.blob, release: retain([reference]).release };
  }

  function retain(references: readonly (ImageReference | undefined)[]) {
    const bitmaps = new Map<string, ImageBitmap>();
    for (const reference of references) {
      if (!reference || bitmaps.has(reference.id)) continue;
      const asset = assets.current.get(reference.id);
      if (!asset) throw new Error('Badge image is unavailable.');
      bitmaps.set(reference.id, asset.bitmap);
    }
    for (const id of bitmaps.keys()) inUse.current.set(id, (inUse.current.get(id) ?? 0) + 1);
    return { bitmap: (reference?: ImageReference) => reference ? bitmaps.get(reference.id) : undefined, release: () => {
      for (const id of bitmaps.keys()) {
        const count = inUse.current.get(id) ?? 0;
        if (count <= 1) inUse.current.delete(id);
        else inUse.current.set(id, count - 1);
      }
      bitmaps.clear();
      releaseUnused();
    } };
  }

  function addDerived(source: ImageReference, bitmap: ImageBitmap): ImageReference {
    const reference = { id: `cutout:${++serial.current}`, name: source.name };
    assets.current.set(reference.id, { bitmap });
    return reference;
  }

  return { load, remove, cancelPending, status,
    hold, retain, addDerived, replacing: (side: BadgeSide) => requests.current.has(`${side}:image`),
    bitmap: (reference?: ImageReference) => reference && assets.current.get(reference.id)?.bitmap,
  };
}

export type BadgeImages = ReturnType<typeof useBadgeImages>;
