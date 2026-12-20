import { PdfSession } from './session';
import { maxPdfPages } from './limits';

export class ProtectedPdf extends Error {}

/** One fresh buffer per PDF.js document. The worker can take ownership of it. */
export async function openPdf(file: File, signal: AbortSignal, purpose: 'preview' | 'images') {
  const [{ getDocument, GlobalWorkerOptions }, { default: workerUrl }, { PdfBinaryData }] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url&no-inline'),
    import('./assets'),
  ]);
  signal.throwIfAborted();
  const data = new Uint8Array(await file.arrayBuffer());
  signal.throwIfAborted();
  // Use a fresh cache key for browsers that cached the worker as octet-stream for a year.
  GlobalWorkerOptions.workerSrc = import.meta.env.PROD ? `${workerUrl}?module` : workerUrl;
  const task = getDocument({ data, useWorkerFetch: false,
    BinaryDataFactory: PdfBinaryData, stopAtErrors: true, enableXfa: false,
    // Split needs only screen previews. For image export let PDF.js use its
    // native canvas sizing rather than downsampling to the preview budget.
    canvasMaxAreaInBytes: purpose === 'preview' ? 16 * 1024 ** 2 : -1 });
  let closing: Promise<void> | undefined;
  const release = () => closing ??= task.destroy();
  const cancel = () => { void release().catch(() => {}); };
  signal.addEventListener('abort', cancel, { once: true });
  const timer = setTimeout(cancel, 20_000);
  try {
    const doc = await task.promise;
    signal.throwIfAborted();
    if (purpose === 'images') {
      if (doc.numPages < 1 || doc.numPages > maxPdfPages) throw new RangeError('Unsupported PDF page count');
      // Even an empty user password can open a restricted document.
      const { info } = await doc.getMetadata();
      if (('EncryptFilterName' in info && info.EncryptFilterName) || await doc.getPermissions() !== null)
        throw new ProtectedPdf();
      await doc.getPage(1);
      signal.throwIfAborted();
    }
    return new PdfSession(doc, release, purpose);
  } catch (error) {
    await release().catch(() => {});
    if (purpose === 'images' && error instanceof Error && error.name === 'PasswordException')
      throw new ProtectedPdf();
    throw error;
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', cancel);
  }
}
