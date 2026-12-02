import { comicPdf } from '../comic-page-organizer/pdf';
import { LocalError } from '../general/bounds';
import type { ImageResources } from '../image/resources';
import type { ImageSource } from '../image/types';
import { imagesPdfBudget, imagesPdfLimits } from './policy';

export async function imagesPdf(sources: readonly ImageSource[], resources: ImageResources, signal: AbortSignal, progress: (count: number) => void) {
  let completed = 0;
  try {
    // PDF default user-space dimensions must fit 14,400 units. Scale page
    // coordinates only; directly embedded PNG/JPEG pixels remain unchanged.
    return await comicPdf(sources, resources, imagesPdfLimits, imagesPdfBudget, signal, count => { completed = count; progress(count); }, {maxPageEdge: 14400});
  } catch (error) {
    if (signal.aborted) throw error;
    const name = sources[completed]?.file.name;
    throw (name ? new LocalError("images-to-pdf.couldNotProcessTheImageMayBe", { name }) : new LocalError("images-to-pdf.pdfCreationOrValidationFailedPossiblyDue"));
  }
}
