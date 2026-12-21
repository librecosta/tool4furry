import { useEffect, useRef, useState, type RefObject } from 'react';
import type { CreativeAsset } from '../../assets/creative';
import type { Locale } from '../../i18n/locale';
import { decodeChecked, readImageSource } from '../image/browser-codec';
import { ImageResources } from '../image/resources';
import { failureCode } from '../image/types';
import { defaultBadgeBackground, defaultBadgeCharacter, isDefaultBadgeImage, type BadgeImageTarget, type BadgeSide,
  type ImageReference, type ImageSlot, type LanyardSide } from './badge-document';
import { referencedBadgeImages, type BadgeHistory } from './badge-history';

export { imageAccept as badgeImageAccept } from '../image/formats';

type ImageStatus = 'reading' | 'imageError' | 'image.dimensions' | 'image.firstFrame' | 'image.heif' | 'general.fileIsTooLarge';
type SlotKey = `${BadgeSide}:${ImageSlot}` | `${LanyardSide}:pattern`;
type ImageAsset = { bitmap: ImageBitmap; blob?: Blob };

async function creativeBackgroundBlob(asset: CreativeAsset, signal: AbortSignal) {
  const { creativeImageUrl } = await import('../../assets/creative/image-urls');
  const url = await creativeImageUrl(asset);
  signal.throwIfAborted();
  if (!url) throw new Error('Background image is unavailable.');
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error('Background image is unavailable.');
  return response.blob();
}

export function imageTargetKey([side, slot]: BadgeImageTarget): SlotKey {
  return `${side}:${slot}` as SlotKey;
}

export function useBadgeImages(history: BadgeHistory, latest: RefObject<BadgeHistory>,
  onImageChange: (target: BadgeImageTarget, image?: ImageReference, asCharacter?: boolean) => void) {
  const [resources] = useState(() => new ImageResources());
  const assets = useRef(new Map<string, ImageAsset>());
  const inUse = useRef(new Map<string, number>());
  const requests = useRef(new Map<SlotKey, AbortController>());
  const [status, setStatus] = useState<Partial<Record<SlotKey, ImageStatus>>>({});
  const defaultsReady = useRef<Promise<void>>(null);
  const [defaultsPending, setDefaultsPending] = useState(true);
  const [defaultCharacter, setDefaultCharacter] = useState<ImageBitmap | null>();

  function updateStatus(key: SlotKey, value?: ImageStatus) {
    setStatus(current => ({ ...current, [key]: value }));
  }

  useEffect(() => {
    const bitmaps = assets.current;
    const pending = requests.current;
    const controller = new AbortController();
    const { signal } = controller;
    async function loadDefault(reference: ImageReference, file: Promise<Blob>) {
      const blob = await file;
      signal.throwIfAborted();
      const bitmap = await resources.bitmap(blob);
      if (signal.aborted) {
        resources.close(bitmap);
        signal.throwIfAborted();
      }
      bitmaps.set(reference.id, { bitmap, blob });
      return bitmap;
    }
    defaultsReady.current = Promise.allSettled([
      loadDefault(defaultBadgeBackground, import('../../assets/creative').then(({ getCreativeAsset }) => {
        const asset = getCreativeAsset(defaultBadgeBackground.creativeId);
        if (!asset) throw new Error('Background image is unavailable.');
        return creativeBackgroundBlob(asset, signal);
      })),
      loadDefault(defaultBadgeCharacter, import('./default-character').then(({ defaultCharacterBlob }) =>
        defaultCharacterBlob(resources, signal))).then(bitmap => {
        if (!signal.aborted) setDefaultCharacter(bitmap);
      }, () => {
        if (!signal.aborted) setDefaultCharacter(null);
      }),
    ]).then(() => {
      if (!signal.aborted) setDefaultsPending(false);
    });
    return () => {
      controller.abort();
      for (const request of pending.values()) request.abort();
      pending.clear();
      for (const { bitmap } of bitmaps.values()) resources.close(bitmap);
      bitmaps.clear();
    };
  }, [resources]);

  function releaseUnused() {
    const referenced = referencedBadgeImages(latest.current);
    for (const [id, { bitmap }] of assets.current) {
      if (isDefaultBadgeImage(id) || referenced.has(id) || inUse.current.has(id)) continue;
      resources.close(bitmap);
      assets.current.delete(id);
    }
  }
  useEffect(releaseUnused, [history, latest, resources]);

  const serial = useRef(0);
  async function loadSource(target: BadgeImageTarget, fileFor: (signal: AbortSignal) => File | Promise<File>,
    asCharacter?: boolean, creativeId?: string) {
    const key = imageTargetKey(target);
    const id = ++serial.current;
    const request = new AbortController();
    requests.current.get(key)?.abort();
    requests.current.set(key, request);
    updateStatus(key, 'reading');
    try {
      const file = await fileFor(request.signal);
      if (requests.current.get(key) !== request) return;
      const source = await readImageSource(file);
      if (requests.current.get(key) !== request) return;
      const bitmap = await decodeChecked(source.blob, source.info, resources);
      if (requests.current.get(key) !== request) {
        resources.close(bitmap);
        return;
      }
      const reference = { id: `${key}:${id}`, name: file.name, creativeId };
      assets.current.set(reference.id, { bitmap, blob: target[1] === 'image' ? source.blob : undefined });
      requests.current.delete(key);
      onImageChange(target, reference, asCharacter);
      releaseUnused();
      updateStatus(key, source.info.firstFrame ? 'image.firstFrame' : undefined);
    } catch (error) {
      if (requests.current.get(key) === request) {
        requests.current.delete(key);
        const code = failureCode(error);
        updateStatus(key, code === 'dimensions' ? 'image.dimensions' : code === 'bytes' ? 'general.fileIsTooLarge'
          : code === 'heif' ? 'image.heif' : 'imageError');
      }
    }
  }

  function load(target: BadgeImageTarget, file: File, asCharacter?: boolean) {
    return loadSource(target, () => file, asCharacter);
  }

  function loadCreativeBackground(side: BadgeSide, asset: CreativeAsset, locale: Locale) {
    return loadSource([side, 'backgroundImage'], async signal => {
      const { getAssetTitle } = await import('../../assets/creative');
      const blob = await creativeBackgroundBlob(asset, signal);
      return new File([blob], getAssetTitle(asset, locale), { type: blob.type });
    }, undefined, asset.id);
  }

  function remove(target: BadgeImageTarget) {
    const key = imageTargetKey(target);
    requests.current.get(key)?.abort();
    requests.current.delete(key);
    onImageChange(target);
    updateStatus(key);
  }

  function cancelPending() {
    for (const request of requests.current.values()) request.abort();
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
      if (!asset && isDefaultBadgeImage(reference.id)) continue;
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

  return { load, loadCreativeBackground, remove, cancelPending, status, defaultsReady, defaultCharacter,
    visibleReference: (reference?: ImageReference) =>
      reference && (defaultsPending || !isDefaultBadgeImage(reference.id) || assets.current.has(reference.id)) ? reference : undefined,
    hold, retain, addDerived, replacing: (side: BadgeSide) => requests.current.has(`${side}:image`),
    bitmap: (reference?: ImageReference) => reference && assets.current.get(reference.id)?.bitmap,
  };
}

export type BadgeImages = ReturnType<typeof useBadgeImages>;
