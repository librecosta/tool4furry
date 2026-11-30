import type { UiMessage, UiMessageArgs, UiMessageKey } from '../../i18n/runtime';

export const MiB = 1024 ** 2;
export class LocalError<Key extends UiMessageKey = UiMessageKey> extends Error {
  readonly detail: UiMessage;

  constructor(
    key: Key,
    ...args: UiMessageArgs<Key>
  ) {
    super(key);
    this.detail = { key, params: args[0] as UiMessage['params'] };
  }
}
export function fail<Key extends UiMessageKey>(key: Key, ...args: UiMessageArgs<Key>): never {
  throw new LocalError(key, ...args);
}
export function boundedFiles(
  files: readonly File[],
  maxCount = 100,
  maxTotal = 96 * MiB,
  maxFile = 32 * MiB,
) {
  if (
    !files.length ||
    files.length > maxCount ||
    files.some((f) => f.size > maxFile) ||
    files.reduce((n, f) => n + f.size, 0) > maxTotal
  )
    fail("general.fileCountOrSizeLimitExceeded");
}
export function boundedText(text: string, max = 500000) {
  if (text.length > max) fail("general.textIsTooLong");
}
export function integer(text: string, min: number, max: number) {
  if (
    !/^\d+$/.test(text) ||
    !Number.isSafeInteger(Number(text)) ||
    Number(text) < min ||
    Number(text) > max
  )
    fail("general.invalidOrExcessiveValue");
  return Number(text);
}
export function safeName(name: string) {
  return (
    !!name &&
    name.length <= 160 &&
    !/[\x00-\x1f\x7f<>:"/\\|?*]/.test(name) &&
    !/[. ]$/.test(name) &&
    !/^\.{1,2}$/.test(name) &&
    !/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(name)
  );
}
