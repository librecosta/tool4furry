import { useEffect, useRef, useState } from 'react';
import { decodeChecked, readImageSource } from '../image/browser-codec';
import { ImageResources } from '../image/resources';
import { mime } from '../image/types';
import type { BadgeSide, ImageReference } from './badge-document';

export const badgeImageAccept = `${Object.values(mime).join(',')},.png,.jpg,.jpeg,.webp,.avif`;

type SideResource = { request: number; loaded?: { reference: ImageReference; bitmap: ImageBitmap } };
type ImageStatus = 'reading' | 'imageError';

function clear(side: SideResource, resources: ImageResources) {
  side.request++;
  if (side.loaded) resources.close(side.loaded.bitmap);
  side.loaded = undefined;
}

export function useBadgeImages(onImageChange: (side: BadgeSide, image?: ImageReference) => void) {
  const [resources] = useState(() => new ImageResources());
  const sides = useRef<Record<BadgeSide, SideResource>>({ front: { request: 0 }, back: { request: 0 } });
  const [status, setStatus] = useState<Partial<Record<BadgeSide, ImageStatus>>>({});

  function updateStatus(side: BadgeSide, value?: ImageStatus) {
    setStatus(current => ({ ...current, [side]: value }));
  }

  useEffect(() => () => {
    for (const side of Object.values(sides.current)) clear(side, resources);
  }, [resources]);

  async function load(side: BadgeSide, file: File) {
    const owner = sides.current[side];
    const request = ++owner.request;
    updateStatus(side, 'reading');
    try {
      const source = await readImageSource(file);
      if (request !== owner.request) return;
      const bitmap = await decodeChecked(source.blob, source.info, resources);
      if (request !== owner.request) {
        resources.close(bitmap);
        return;
      }
      if (owner.loaded) resources.close(owner.loaded.bitmap);
      const reference = { id: `${side}:${request}`, name: file.name };
      owner.loaded = { reference, bitmap };
      onImageChange(side, reference);
      updateStatus(side);
    } catch {
      if (request === owner.request) updateStatus(side, 'imageError');
    }
  }

  function remove(side: BadgeSide) {
    clear(sides.current[side], resources);
    onImageChange(side);
    updateStatus(side);
  }

  function bitmap(side: BadgeSide, reference: ImageReference | undefined) {
    const loaded = sides.current[side].loaded;
    return loaded && loaded.reference.id === reference?.id ? loaded.bitmap : undefined;
  }

  return { load, remove, bitmap, status };
}
