/** Fixed per workspace. These bounds limit work; they do not guarantee device capacity. */
export type ImageLimits = Readonly<{
  bytes: number;
  pixels: number;
  edge: number;
  files: number;
  totalBytes: number;
}>;
export const mobileImageLimits: ImageLimits = Object.freeze({
  bytes: 20 * 1024 ** 2,
  pixels: 16_000_000,
  edge: 8192,
  files: 50,
  totalBytes: 60 * 1024 ** 2,
});
export const desktopImageLimits: ImageLimits = Object.freeze({
  bytes: 50 * 1024 ** 2,
  pixels: 40_000_000,
  edge: 16383, // Long captures, still subject to the same total pixel ceiling.
  files: 100,
  totalBytes: 100 * 1024 ** 2,
});
export const zipOutputBytes = 128 * 1024 ** 2;
// Large transparent images allocate a second AV1 plane. Bound that cost separately.
export const avifOutputLimits = Object.freeze({ pixels: 4032 * 3024, alphaPixels: 3840 * 2160, edge: 4096, timeout: 30000 });
export function avifPixelLimit(limits: ImageLimits, alphaOr444 = false) {
  const { pixels, alphaPixels } = avifOutputLimits;
  return limits.pixels <= mobileImageLimits.pixels ? 2048 ** 2 : alphaOr444 ? alphaPixels : pixels;
}

export function avifFits(width: number, height: number, limits: ImageLimits, fullChroma = false) {
  return width <= avifOutputLimits.edge && height <= avifOutputLimits.edge && width * height <= avifPixelLimit(limits, fullChroma);
}

export function deviceImageLimits() {
  if (typeof window === 'undefined') return mobileImageLimits;
  return resolveImageLimits({
    mobile: (navigator as Navigator & { userAgentData?: { mobile?: boolean } }).userAgentData?.mobile,
    userAgent: navigator.userAgent,
    coarsePointer: window.matchMedia('(pointer: coarse)').matches,
  });
}

/** Mobile and ambiguous clients use the conservative profile; viewport changes do nothing. */
export function resolveImageLimits(
  signals: {
    mobile?: boolean;
    userAgent?: string;
    coarsePointer?: boolean;
  } = {},
): ImageLimits {
  const { mobile, userAgent = '', coarsePointer } = signals;
  if (
    mobile === true ||
    (coarsePointer !== false && !/Windows NT|X11|Linux x86_64/.test(userAgent)) ||
    /Android|iPhone|iPad|iPod|Mobile/i.test(userAgent)
  )
    return mobileImageLimits;
  return mobile === false ||
    /Windows NT|Macintosh|X11|Linux x86_64/.test(userAgent)
    ? desktopImageLimits
    : mobileImageLimits;
}
