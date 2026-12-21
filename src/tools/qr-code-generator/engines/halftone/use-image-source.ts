import { useLocalImage } from '../../use-local-image';
import { useEffect, useMemo, useState } from 'react';
import { getAssetTitle, creativeImageUrl, getCreativeAsset, type CreativeAsset } from '../../../../assets/creative';
import { translate } from '../../../../i18n/runtime';
import type { Locale } from '../../../../i18n/locale';
import { ImageResources } from '../../../image/resources';
import { ImageFailure } from '../../../image/types';
import { decodeQrImage, qrImageErrorLabel, qrImageLimits } from '../../qr-image';
import type { HalftoneBody } from './index';
import { sampleImageField } from './image-field';

type SelectedImage = CreativeAsset;
type LoadedImage = Readonly<{
  input: SelectedImage;
  attempt: number;
  signal: AbortSignal;
} & ({ bitmap: ImageBitmap; firstFrame: boolean } | { error: unknown })>;

async function loadImage(input: SelectedImage, resources: ImageResources, signal: AbortSignal) {
  const url = await creativeImageUrl(input);
  signal.throwIfAborted();
  if (!url) throw new ImageFailure('decode');
  const response = await fetch(url, { signal, credentials: 'same-origin' });
  if (!response.ok) throw new ImageFailure('decode');
  if (Number(response.headers.get('Content-Length')) > qrImageLimits.bytes) throw new ImageFailure('bytes');
  const result = await decodeQrImage(await response.blob(), resources, signal);
  const { bitmap } = result;
  if (bitmap.width !== input.width || bitmap.height !== input.height) {
    resources.close(bitmap);
    throw new ImageFailure('decode');
  }
  return result;
}

export function useQrImageSource(body: HalftoneBody | undefined, size: number | undefined, locale: Locale) {
  const [resources] = useState(() => new ImageResources());
  const local = useLocalImage(locale, (file, signal) => decodeQrImage(file, resources, signal),
    result => resources.close(result.bitmap));
  const localFile = local.ready?.file;
  const [loaded, setLoaded] = useState<LoadedImage>();
  const [attempt, setAttempt] = useState(0);
  const source = body?.source;
  const asset = source?.kind === 'asset' ? getCreativeAsset(source.id) : undefined;
  const matchingAsset = source?.kind === 'asset' && asset?.revision === source.revision ? asset : undefined;
  const selectedFile = source?.kind === 'local' ? localFile : undefined;
  const selected = matchingAsset;
  useEffect(() => {
    if (!selected) return;
    const controller = new AbortController();
    const { signal } = controller;
    let owned: ImageBitmap | undefined;
    void loadImage(selected, resources, signal).then(({ bitmap, firstFrame }) => {
      // The decode may finish after this source loses ownership.
      if (signal.aborted) {
        resources.close(bitmap);
        return;
      }
      owned = bitmap;
      setLoaded({ input: selected, attempt, signal, bitmap, firstFrame });
    }, error => {
      if (!signal.aborted) setLoaded({ input: selected, attempt, signal, error });
    });
    return () => {
      controller.abort();
      if (owned) resources.close(owned);
    };
  }, [selected, attempt, resources]);

  const current = selectedFile ? local.ready?.value : loaded && loaded.input === selected && loaded.attempt === attempt && !loaded.signal.aborted ? loaded : undefined;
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
    if (source.kind === 'local' && local.pending) {
      status = 'pending';
    } else if (!selected && !selectedFile) {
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
    firstFrame: current && 'firstFrame' in current && current.firstFrame,
    field: sampled.field, status, error: local.error ?? error, asset: matchingAsset, localFile, setLocalFile: local.select,
    name: matchingAsset ? getAssetTitle(matchingAsset, locale) : selectedFile?.name,
    retry: selected ? () => setAttempt(previous => previous + 1) : undefined,
  };
}
