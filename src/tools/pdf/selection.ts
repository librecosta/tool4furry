import { fail } from '../general/bounds';

export function pageRange(input: string, count: number, order: 'input' | 'document' = 'input') {
  if (input.length > 10000 || !input.trim())
    fail("general.enterAPageRange");
  const pages: number[] = [];
  const seen = new Set<number>();
  for (const token of input.split(',')) {
    const m = token.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!m) fail("general.invalidPageRange");
    const start = Number(m[1]),
      end = Number(m[2] ?? m[1]);
    if (start < 1 || end < start || end > count)
      fail("general.pageRangeIsOutOfBoundsOr");
    for (let n = start; n <= end; n++) {
      if (seen.has(n)) {
        if (order === 'document') continue;
        fail("general.duplicatePagesAreNotAllowed");
      }
      seen.add(n);
      pages.push(n - 1);
    }
  }
  return order === 'document' ? pages.sort((a, b) => a - b) : pages;
}

export const allPages = (count: number) => count === 1 ? '1' : '1-' + count;

/** Zero-based ordered pages; only thumbnail interactions normalize to ascending. */
export function formatPages(pages: readonly number[]) {
  const parts: string[] = [];
  for (let i = 0; i < pages.length; i++) {
    const start = pages[i];
    let end = start;
    while (i + 1 < pages.length && pages[i + 1] === end + 1) end = pages[++i];
    parts.push(start === end ? `${start + 1}` : `${start + 1}-${end + 1}`);
  }
  return parts.join(',');
}

export function togglePage(range: string, count: number, index: number) {
  let pages: number[];
  try { pages = pageRange(range, count); } catch { pages = []; }
  const selected = new Set(pages);
  if (selected.has(index)) selected.delete(index);
  else selected.add(index);
  return formatPages([...selected].sort((a, b) => a - b));
}
