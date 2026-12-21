import { matchesAccept, validateFiles } from '../../ui/file-constraints';
import { mobileImageLimits, type ImageLimits } from '../image/limits';

import { imageAccept } from '../image/formats';
export { imageAccept };
export const converterAccept = imageAccept + ',.ico,image/x-icon,image/vnd.microsoft.icon';
export type IntakeReason = 'type' | 'size' | 'count' | 'total';
export type IntakeSummary = Readonly<{
  accepted: number;
  rejected: Readonly<Record<IntakeReason, number>>;
}>;

/** Metadata only; real format and dimensions are still checked serially by Image Core. */
export function planIntake(
  files: readonly File[],
  existing: readonly { file: Pick<File, 'size'> }[],
  limits: ImageLimits = mobileImageLimits,
) {
  // Keep folder sidecars out of the queue. Explicitly supplied files are
  // always decided by their contents, even with no usable name or MIME.
  const candidates = files.filter(f => !f.webkitRelativePath || matchesAccept(f, imageAccept) ||
    !/\.(?:txt|md|json|db|ini|xmp|xml|html|pdf)$/i.test(f.name));
  const checked = validateFiles(candidates, {
    multiple: true,
    maxSizeBytes: limits.bytes,
  });
  const rejected = { type: files.length - candidates.length, size: 0, count: 0, total: 0 };
  checked.rejected.forEach((issue) => rejected[issue.reason]++);
  let bytes = existing.reduce((total, task) => total + task.file.size, 0);
  const accepted: File[] = [];
  for (const file of checked.accepted) {
    if (existing.length + accepted.length >= limits.files) rejected.count++;
    else if (bytes + file.size > limits.totalBytes) rejected.total++;
    else {
      accepted.push(file);
      bytes += file.size;
    }
  }
  return {
    accepted,
    summary: { accepted: accepted.length, rejected } satisfies IntakeSummary,
  };
}

export function sortedFolderFiles(files: readonly File[]) {
  return files
    .map((file, index) => ({
      file,
      index,
      path: file.webkitRelativePath || file.name,
    }))
    .sort((a, b) =>
      a.path < b.path ? -1 : a.path > b.path ? 1 : a.index - b.index,
    )
    .map((entry) => entry.file);
}

const nameOrder = new Intl.Collator('en', {numeric: true, sensitivity: 'base'});
const path = (file: File) => file.webkitRelativePath || file.name;
export function naturalPages<T extends {file: File; importIndex?: number}>(pages: readonly T[]): T[] {
  return pages.map((page, index) => ({page, index})).sort((a, b) =>
    nameOrder.compare(path(a.page.file), path(b.page.file)) || (a.page.importIndex ?? a.index) - (b.page.importIndex ?? b.index),
  ).map(item => item.page);
}
