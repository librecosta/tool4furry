import { QrOutputError } from './artwork';

export async function loadSvgImage(blob: Blob, size: number, signal: AbortSignal) {
  signal.throwIfAborted();
  const image = new Image();
  const url = URL.createObjectURL(blob);
  const dispose = () => {
    URL.revokeObjectURL(url);
    image.removeAttribute('src');
  };
  try {
    await new Promise<void>((resolve, reject) => {
      const abort = () => finish(signal.reason);
      const finish = (error?: unknown) => {
        signal.removeEventListener('abort', abort);
        image.onload = image.onerror = null;
        if (error) reject(error);
        else resolve();
      };
      signal.addEventListener('abort', abort, { once: true });
      image.onload = () => finish();
      image.onerror = () => finish(new QrOutputError('deliveryFailed'));
      image.src = url;
    });
    signal.throwIfAborted();
    if (image.naturalWidth !== size || image.naturalHeight !== size) throw new QrOutputError('deliveryFailed');
    return { image, dispose };
  } catch (error) {
    dispose();
    throw error;
  }
}
