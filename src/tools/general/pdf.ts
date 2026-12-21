import { maxPdfBytes, maxPdfPages } from '../pdf/limits';
import { EncryptedPDFError, PDFDocument } from 'pdf-lib';
import { boundedFiles, fail, MiB } from './bounds';
export const abort = (signal?: AbortSignal) => {
  if (signal?.aborted) throw new Error('Cancelled');
};
export async function readPdf(file: File) {
  boundedFiles([file], 1, maxPdfBytes, maxPdfBytes);
  try {
    const doc = await PDFDocument.load(await file.arrayBuffer(), {
      updateMetadata: false,
    });
    if (doc.isEncrypted || doc.getPageCount() < 1 || doc.getPageCount() > maxPdfPages)
      throw new Error();
    return doc;
  } catch (error) {
    // The distributed pdf-lib build can lose the Error subclass prototype.
    if (error instanceof Error && error.message === new EncryptedPDFError().message)
      fail("general.pdfEncrypted");
    fail("general.pdfIsDamagedEncryptedUnsupportedOrExceeds");
  }
}
export async function finishPdf(
  doc: PDFDocument,
  count: number,
  signal?: AbortSignal,
) {
  abort(signal);
  const bytes = await doc.save({ objectsPerTick: 20 });
  abort(signal);
  if (bytes.length > 128 * MiB)
    fail("general.pdfOutputExceeds128Mib");
  const checked = await PDFDocument.load(bytes, { updateMetadata: false });
  if (checked.getPageCount() !== count)
    fail("general.pdfVerificationFailed");
  abort(signal);
  return new Blob([bytes as Uint8Array<ArrayBuffer>], {
    type: 'application/pdf',
  });
}
export async function mergePdfs(files: File[], signal?: AbortSignal) {
  boundedFiles(files);
  const output = await PDFDocument.create();
  let count = 0;
  for (const file of files) {
    abort(signal);
    const doc = await readPdf(file);
    count += doc.getPageCount();
    if (count > maxPdfPages) fail("general.mergeAtMost1000Pages");
    for (const page of await output.copyPages(doc, doc.getPageIndices()))
      output.addPage(page);
    await new Promise((r) => setTimeout(r, 0));
  }
  return finishPdf(output, count, signal);
}
export async function extractPdf(
  doc: PDFDocument,
  indices: number[],
  signal?: AbortSignal,
) {
  abort(signal);
  const out = await PDFDocument.create();
  for (const page of await out.copyPages(doc, indices)) out.addPage(page);
  return finishPdf(out, indices.length, signal);
}
