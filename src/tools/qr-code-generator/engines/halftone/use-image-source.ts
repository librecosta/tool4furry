import { useEffect, useMemo, useState } from 'react';
import { getAssetTitle, creativeImageUrl, getCreativeAsset, type CreativeAsset } from '../../../../assets/creative';
import { translate } from '../../../../i18n/runtime';
import type { Locale } from '../../../../i18n/locale';
import { ImageResources } from '../../../image/resources';
import { ImageFailure } from '../../../image/types';
import { decodeQrImage, qrImageErrorLabel, qrImageLimits } from '../../qr-image';
import type { HalftoneBody } from './index';
import { sampleImageField } from './image-field';

type SelectedImage = Readonly<{ kind: 'asset'; asset: CreativeAsset } | { kind: 'local'; file: File }>;
type LoadedImage = Readonly<{
  input: SelectedImage;
  attempt: number;
  signal: AbortSignal;
} & ({ bitmap: ImageBitmap } | { error: unknown })>;

async function loadImage(input: SelectedImage, resources: ImageResources, signal: AbortSignal) {
  if (input.kind === 'local') return decodeQrImage(input.file, resources, signal);
  const url = await creativeImageUrl(input.asset);
  signal.throwIfAborted();
  if (!url) throw new ImageFailure('decode');
  const response = await fetch(url, { signal, credentials: 'same-origin' });
  if (!response.ok) throw new ImageFailure('decode');
  if (Number(response.headers.get('Content-Length')) > qrImageLimits.bytes) throw new ImageFailure('bytes');
  const bitmap = await decodeQrImage(await response.blob(), resources, signal);
  if (bitmap.width !== input.asset.width || bitmap.height !== input.asset.height) {
    resources.close(bitmap);
    throw new ImageFailure('decode');
  }
  return bitmap;
}

export function useQrImageSource(body: HalftoneBody | undefined, size: number | undefined, locale: Locale) {
  const [resources] = useState(() => new ImageResources());
  const [localFile, setLocalFile] = useState<File>();
  const [loaded, setLoaded] = useState<LoadedImage>();
  const [attempt, setAttempt] = useState(0);
  const source = body?.source;
  const asset = source?.kind === 'asset' ? getCreativeAsset(source.id) : undefined;
  const matchingAsset = source?.kind === 'asset' && asset?.revision === source.revision ? asset : undefined;
  const selectedFile = source?.kind === 'local' ? localFile : undefined;
  const selected = useMemo<SelectedImage | undefined>(() => {
    if (matchingAsset) return { kind: 'asset', asset: matchingAsset };
    if (selectedFile) return { kind: 'local', file: selectedFile };
  }, [matchingAsset, selectedFile]);

  useEffect(() => {
    if (!selected) return;
    const controller = new AbortController();
    const { signal } = controller;
    let owned: ImageBitmap | undefined;
    void loadImage(selected, resources, signal).then(bitmap => {
      // The decode may finish after this source loses ownership.
      if (signal.aborted) {
        resources.close(bitmap);
        return;
      }
      owned = bitmap;
      setLoaded({ input: selected, attempt, signal, bitmap });
    }, error => {
      if (!signal.aborted) setLoaded({ input: selected, attempt, signal, error });
    });
    return () => {
      controller.abort();
      if (owned) resources.close(owned);
    };
  }, [selected, attempt, resources]);

  const current = loaded && loaded.input === selected && loaded.attempt === attempt && !loaded.signal.aborted ? loaded : undefined;
  const bitmap = current && 'bitmap' in current ? current.bitmap : undefined;
  const { fit, zoom, x, y } = body ?? {};
  const sampled = useMemo(() => {
    if (!bitmap || size === undefined || !fit || zoom === undefined || x === undefined || y === undefined) return {};
    try {
      return { field: sampleImageField(bitmap, size, { fit, zoom, x, y }, resources) };
    } catch (error) {
      return { error };
    }
  }, [bitmap, size, fit, zoom, x, y, resources]);

  let status: 'ready' | 'pending' | 'error' = 'ready';
  let error: string | undefined;
  if (source && source.kind !== 'mountains') {
    if (!selected) {
      status = 'error';
      error = source.kind === 'local'
        ? translate(locale, 'qr-code-generator.selectTheLocalImageAgain')
        : translate(locale, 'qr-code-generator.imageSourceAssetUnavailable');
    } else if ((current && 'error' in current) || 'error' in sampled) {
      status = 'error';
      error = qrImageErrorLabel(current && 'error' in current ? current.error : sampled.error, locale);
    } else if (!bitmap) {
      status = 'pending';
    }
  }
  return {
    field: sampled.field, status, error, asset: matchingAsset, localFile, setLocalFile,
    name: matchingAsset ? getAssetTitle(matchingAsset, locale) : selectedFile?.name,
    retry: selected ? () => setAttempt(previous => previous + 1) : undefined,
  };
}
