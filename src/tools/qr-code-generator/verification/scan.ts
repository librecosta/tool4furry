import type { Payload } from '../matrix/creative-matrix';
import { QrOutputError } from '../rendering/artwork';

export async function verifyPixels(pixels: ImageData, expected: Payload, signal: AbortSignal) {
  signal.throwIfAborted();
  let worker: Worker;
  try {
    worker = new Worker(new URL('./qr-scan.worker.ts', import.meta.url), { type: 'module' });
  } catch {
    throw new QrOutputError('scanFailed');
  }
  try {
    await new Promise<void>((resolve, reject) => {
      const abort = () => finish(signal.reason);
      const failure = () => finish(new QrOutputError('scanFailed'));
      const finish = (error?: unknown) => {
        clearTimeout(timer);
        signal.removeEventListener('abort', abort);
        if (error) reject(error);
        else resolve();
      };
      const timer = setTimeout(failure, 6000);
      signal.addEventListener('abort', abort, { once: true });
      worker.onmessage = event => event.data === true ? finish() : failure();
      worker.onerror = failure;
      worker.onmessageerror = failure;
      try {
        worker.postMessage({ pixels, expected }, [pixels.data.buffer]);
      } catch {
        failure();
      }
    });
    signal.throwIfAborted();
  } finally {
    worker.terminate();
  }
}
