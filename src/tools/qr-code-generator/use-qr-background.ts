import { useLocalImage } from './use-local-image';
import { translate } from '../../i18n/runtime';
import { useEffect, useState } from 'react';
import { creativeImageUrl, getCreativeAsset, type CreativeAsset } from '../../assets/creative';
import type { Locale } from '../../i18n/locale';
import { toBlob } from '../image/browser-codec';
import { ImageResources } from '../image/resources';
import { ImageFailure, mime } from '../image/types';
import { qrPhotoHrefPrefix, qrPhotoMaxBytes, qrPhotoMaxEdge, type QrBackground, type QrPhotoResource } from './background';
import { decodeQrImage, qrImageErrorLabel, qrImageLimits } from './qr-image';

type SelectedPhoto = CreativeAsset | File;
type LoadedPhoto = Readonly<{ input: SelectedPhoto; attempt: number; signal: AbortSignal } &
  ({ photo: QrPhotoResource; firstFrame: boolean } | { error: unknown })>;

async function fetchAsset(asset: CreativeAsset, signal: AbortSignal) {
  const url = await creativeImageUrl(asset);
  signal.throwIfAborted();
  if (!url) throw new ImageFailure('decode');
  const response = await fetch(url, { signal, credentials: 'same-origin' });
  if (!response.ok) throw new ImageFailure('decode');
  if (Number(response.headers.get('Content-Length')) > qrImageLimits.bytes) throw new ImageFailure('bytes');
  return response.blob();
}

function readPngHref(blob: Blob, signal: AbortSignal): Promise<QrPhotoResource['href']> {
  signal.throwIfAborted();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    const abort = () => reader.abort();
    reader.onloadend = () => {
      signal.removeEventListener('abort', abort);
      const href = reader.result;
      if (signal.aborted) reject(signal.reason);
      else if (typeof href === 'string' && href.startsWith(qrPhotoHrefPrefix)) resolve(href as QrPhotoResource['href']);
      else reject(new ImageFailure('encode'));
    };
    reader.readAsDataURL(blob);
    signal.addEventListener('abort', abort, { once: true });
  });
}

async function loadPhoto(input: SelectedPhoto, signal: AbortSignal): Promise<{ photo: QrPhotoResource; firstFrame: boolean }> {
  const resources = new ImageResources();
  const asset = input instanceof File ? undefined : input;
  const blob = input instanceof File ? input : await fetchAsset(input, signal);
  const { bitmap, firstFrame } = await decodeQrImage(blob, resources, signal);
  const scale = Math.min(1, qrPhotoMaxEdge / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  let canvas: HTMLCanvasElement | undefined;
  let png: Blob;
  try {
    try {
      signal.throwIfAborted();
      if (asset && (bitmap.width !== asset.width || bitmap.height !== asset.height)) throw new ImageFailure('decode');
      canvas = resources.canvas(width, height);
      const context = canvas.getContext('2d', { colorSpace: 'srgb' });
      if (!context) throw new ImageFailure('encode');
      context.imageSmoothingQuality = 'high';
      context.drawImage(bitmap, 0, 0, width, height);
    } finally {
      resources.close(bitmap);
    }
    png = await toBlob(canvas, mime.png);
  } finally {
    if (canvas) resources.release(canvas);
  }
  if (png.type !== mime.png || png.size > qrPhotoMaxBytes) throw new ImageFailure('encode');
  return { photo: { href: await readPngHref(png, signal), width, height }, firstFrame };
}

export function useQrBackground(background: QrBackground, locale: Locale) {
  const local = useLocalImage(locale, loadPhoto);
  const [loaded, setLoaded] = useState<LoadedPhoto>();
  const [attempt, setAttempt] = useState(0);
  const source = background.photo?.source;
  const asset = source?.kind === 'asset' ? getCreativeAsset(source.id) : undefined;
  const input = source?.kind === 'asset' && asset?.revision === source.revision ? asset : undefined;

  useEffect(() => {
    if (!input) return;
    const controller = new AbortController();
    const { signal } = controller;
    void loadPhoto(input, signal).then(result => {
      if (!signal.aborted) setLoaded({ input, attempt, signal, ...result });
    }, error => {
      if (!signal.aborted) setLoaded({ input, attempt, signal, error });
    });
    return () => controller.abort();
  }, [input, attempt]);

  useEffect(() => {
    if (!source) {
      local.select();
      setLoaded(undefined);
    }
  }, [source?.kind]);

  const current = source?.kind === 'local' ? local.ready?.value : loaded && loaded.input === input && loaded.attempt === attempt && !loaded.signal.aborted ? loaded : undefined;
  let status: 'idle' | 'loading' | 'ready' | 'error' = 'idle';
  let error: string | undefined;
  if (source) {
    status = 'loading';
    if (!input && !current) {
      status = 'error';
      if (source.kind === 'local') error = translate(locale, "qr-code-generator.selectTheLocalImageAgain");
      else error = translate(locale, "qr-code-generator.thisAssetRevisionIsUnavailableChooseAnother");
    } else if (current && 'error' in current) {
      status = 'error';
      error = qrImageErrorLabel(current.error, locale);
    } else if (current) status = 'ready';
  }

  return {
    firstFrame: current && 'firstFrame' in current && current.firstFrame,
    photo: current && 'photo' in current ? current.photo : undefined,
    status, error: local.error ?? error,
    selectLocal: local.select,
    clearLocal: () => local.select(),
    retry: input ? () => setAttempt(previous => previous + 1) : undefined,
  };
}
