import type { Payload } from '../matrix/creative-matrix';
import { QrOutputError } from '../rendering/artwork';

export type ScanRequest = { pixels: ImageData; expected?: Payload };
export type DecodedQr = { text: string; bytes: Uint8Array };

class QrScannerError extends Error {
  constructor(readonly code: 'timeout' | 'worker') {
    super(code);
  }
}

async function scan({ pixels, expected }: ScanRequest, signal: AbortSignal) {
  signal.throwIfAborted();
  let worker: Worker;
  try {
    worker = new Worker(new URL('./qr-scan.worker.ts', import.meta.url), { type: 'module' });
  } catch {
    throw new QrScannerError('worker');
  }
  try {
    const result = await new Promise<unknown>((resolve, reject) => {
      const abort = () => finish(() => reject(signal.reason));
      const failure = () => finish(() => reject(new QrScannerError('worker')));
      const finish = (settle: () => void) => {
        clearTimeout(timer);
        signal.removeEventListener('abort', abort);
        settle();
      };
      const timer = setTimeout(() => finish(() => reject(new QrScannerError('timeout'))), 6000);
      signal.addEventListener('abort', abort, { once: true });
      worker.onmessage = event => finish(() => resolve(event.data));
      worker.onerror = failure;
      worker.onmessageerror = failure;
      try {
        worker.postMessage(expected ? { pixels, expected } : { pixels }, [pixels.data.buffer]);
      } catch {
        failure();
      }
    });
    signal.throwIfAborted();
    return result;
  } finally {
    worker.terminate();
  }
}

export async function verifyPixels(pixels: ImageData, expected: Payload, signal: AbortSignal) {
  try {
    if (await scan({ pixels, expected }, signal) === true) return;
  } catch {
    signal.throwIfAborted();
  }
  throw new QrOutputError('scanFailed');
}

export async function readQrPixels(pixels: ImageData, signal: AbortSignal): Promise<DecodedQr> {
  try {
    const result = await scan({ pixels }, signal);
    if (result instanceof Uint8Array) {
      const text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(result);
      return { text, bytes: result };
    }
  } catch {
    signal.throwIfAborted();
  }
  throw new QrOutputError('scanFailed');
}
