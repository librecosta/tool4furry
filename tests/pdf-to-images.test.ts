import { expect, it } from 'vitest';
import { PDFDocument, PDFName, PDFNumber, degrees } from 'pdf-lib';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { pageRange } from '../src/tools/pdf/selection';
import { PdfSession } from '../src/tools/pdf/session';

it('sizes the rotated crop box in PDF user units without adding a column at an integer edge', async () => {
  const pdf = await PDFDocument.create();
  const first = pdf.addPage([320, 480]);
  first.setCropBox(10, 10, 216, 360);
  first.node.set(PDFName.of('UserUnit'), PDFNumber.of(2));
  first.setRotation(degrees(90));
  pdf.addPage([215.5, 220.5]);

  const loading = getDocument({ data: await pdf.save() });
  const session = new PdfSession(await loading.promise, () => loading.destroy(), 'images');
  try {
    expect(await session.dimensions(1, 150)).toEqual({ width: 1500, height: 900 });
    expect(await session.dimensions(2, 72)).toEqual({ width: 216, height: 221 });
  } finally {
    await session.destroy();
  }
});

it('exports overlapping image ranges once in document order and rejects invalid ranges', () => {
  expect(pageRange('8, 2-4, 1-2, 8', 8, 'document')).toEqual([0, 1, 2, 3, 7]);
  expect(() => pageRange('1-3, 8-9', 8, 'document')).toThrow();
});
