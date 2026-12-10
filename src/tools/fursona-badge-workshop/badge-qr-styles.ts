import type { StyleId } from '../qr-code-generator/styles/catalog';
import type { ImageReference } from './badge-document';

export const badgeQrStyleIds = ['standard', 'a1', 'a1c', 'a1p', 'r1', 'c1', 'a2', 'c2', 'g1'] as const satisfies readonly StyleId[];
export type BadgeQrStyle = (typeof badgeQrStyleIds)[number];
export type BadgeQrAppearance = Readonly<{
  style: BadgeQrStyle;
  followText?: boolean;
  ink?: string;
  from?: string;
  to?: string;
  image?: ImageReference;
}>;

export const defaultBadgeQr: BadgeQrAppearance = { style: 'standard' };
