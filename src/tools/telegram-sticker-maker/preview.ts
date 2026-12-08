import { useEffect, useState } from 'react';

export const stickerFormatLabels = { png: 'PNG', webp: 'WebP', webm: 'WebM', zip: 'ZIP' } as const;

export type PreviewBackground = 'checker' | 'light' | 'dark';
export const backdrops = {
  checker: 'telegram-sticker-maker.checker',
  light: 'telegram-sticker-maker.light',
  dark: 'telegram-sticker-maker.dark',
} as const;

export function usePreviewUrl(blob?: Blob) {
  const [entry, setEntry] = useState<{ blob: Blob; url: string }>();
  useEffect(() => {
    if (!blob) {
      setEntry(undefined);
      return;
    }
    const url = URL.createObjectURL(blob);
    setEntry({ blob, url });
    return () => URL.revokeObjectURL(url);
  }, [blob]);
  return entry?.blob === blob ? entry?.url : undefined;
}

export function formatBytes(bytes: number, locale: string) {
  return new Intl.NumberFormat(locale, {
    style: 'unit', unit: bytes >= 1_000_000 ? 'megabyte' : 'kilobyte', maximumFractionDigits: 1,
  }).format(bytes / (bytes >= 1_000_000 ? 1_000_000 : 1_000));
}
