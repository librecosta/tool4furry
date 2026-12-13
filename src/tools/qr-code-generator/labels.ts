import type { PlainMessageKey } from '../../i18n/runtime';

export type QrLabelKey = Extract<PlainMessageKey, `qr-code-generator.${string}`>;

export const qrStyleLabels = {
  standard: 'qr-code-generator.standardQr',
  a1: 'qr-code-generator.basicSquare',
  a1c: 'qr-code-generator.lightDots',
  a1p: 'qr-code-generator.planetDots',
  r1: 'qr-code-generator.softSquares',
  c1: 'qr-code-generator.flow',
  h1: 'qr-code-generator.hexagons',
  a2: 'qr-code-generator.lines',
  sp1: 'qr-code-generator.composition',
  c2: 'qr-code-generator.imageHalftone',
  g1: 'qr-code-generator.gradient',
} as const satisfies Record<string, QrLabelKey>;
