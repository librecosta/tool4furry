import { describe, expect, it } from 'vitest';
import { faceQrFits } from '../src/tools/fursona-badge-workshop/artwork';
import { encodeBadgeQr } from '../src/tools/fursona-badge-workshop/badge-qr';
import { initialBadge, placeBadgeImage, type BadgeFace } from '../src/tools/fursona-badge-workshop/badge-document';
import { artPixels, badgePrintLayout, duplexBackSlot, effectiveLanyardPrint, exportImageReferences, lanyardSize, productPixels,
  type PrintOptions } from '../src/tools/fursona-badge-workshop/badge-export-spec';
import { badgeSurface, faceHole } from '../src/tools/fursona-badge-workshop/badge-outline';

const print: PrintOptions = { paper: 'a4', orientation: 'portrait', side: 'both', copies: 5, flip: 'long', guides: true };

describe('badge delivery dimensions', () => {
  it('uses the actual contour bounds and independent lanyard repeat lengths', () => {
    const surface = badgeSurface({
      ...initialBadge.physical, shape: 'silhouette', contourLength: 110,
      contour: { aspect: 0.6, points: [], hole: [0.31, 0.12], holeClearance: 0.08, sourceId: 'cutout',
        image: { x: 0, y: 0, width: 1, height: 1 }, content: { x: 0.25, y: 0.25, width: 0.5, height: 0.5 } },
    });
    expect(artPixels(surface, 300)).toEqual({ width: 780, height: 1299 });
    expect(faceHole(surface, 'front').x + faceHole(surface, 'back').x).toBeCloseTo(surface.width);
    const lanyard = { ...initialBadge.lanyard, inner: { ...initialBadge.lanyard.inner, period: 91 } };
    expect(artPixels(lanyardSize(lanyard, 'inner', 'unit'), 300)).toEqual({ width: 1075, height: 236 });
    expect(artPixels(lanyardSize(lanyard, 'inner', 'strip'), 300)).toEqual({ width: 10276, height: 236 });
    const shared = { ...lanyard, reuseOuter: true };
    expect(effectiveLanyardPrint(shared, 'inner')).toBe(lanyard.outer);
    expect(lanyardSize(shared, 'inner', 'unit')).toEqual(lanyardSize(shared, 'outer', 'unit'));
  });

  it('keeps the current 3D viewport ratio and rejects a QR that cannot fit the target pixels', () => {
    expect(productPixels({ width: 800, height: 500 }, 2400)).toEqual({ width: 2400, height: 1500 });
    expect(productPixels({ width: 400, height: 500 }, 1600)).toEqual({ width: 1280, height: 1600 });
    const surface = badgeSurface(initialBadge.physical);
    const qr1 = 'https://example.org/badge';
    const qr2 = 'Other destination';
    const face: BadgeFace = { ...initialBadge.back, template: 'dual-qr', content: { qr1, qr2 } };
    const qrs = { qr1: encodeBadgeQr(qr1), qr2: encodeBadgeQr(qr2) };
    expect(faceQrFits(surface, face, qrs, 'back', { width: 10, height: 10 })).toBe(false);
    expect(faceQrFits(surface, face, qrs, 'back', artPixels(surface, 150))).toBe(true);
    expect(faceQrFits(surface, face, { ...qrs, qr2: null }, 'back', artPixels(surface, 300))).toBe(false);
    expect(faceQrFits(surface, { ...face, template: 'single-qr' }, { ...qrs, qr2: null }, 'back', artPixels(surface, 300))).toBe(true);
  });

  it('retains the assets rendered by the current template and uses the original design in full artwork mode', () => {
    const logo = { id: 'logo', name: 'logo.png' };
    const image = { id: 'image', name: 'artwork.png' };
    const backgroundImage = { id: 'background', name: 'background.png' };
    const halftone = { id: 'halftone', name: 'halftone.png' };
    const back: BadgeFace = { ...initialBadge.back, template: 'dual-qr', logo, image, backgroundImage,
      content: { qr1: 'Example', qr2: 'Second example' },
      qrAppearance: { qr1: { style: 'c2', image: halftone }, qr2: { style: 'standard', image: logo } } };
    const options = { kind: 'badge', side: 'back', format: 'png', ppi: 300, quality: 100 } as const;
    expect(exportImageReferences({ ...initialBadge, back }, options).filter(Boolean)).toEqual([logo, backgroundImage, halftone]);
    expect(exportImageReferences({ ...initialBadge, back: placeBadgeImage(back, 'full') }, options).filter(Boolean)).toEqual([image]);
  });
});

describe('badge print layout', () => {
  const badge = { width: 82, height: 107 };

  it('packs full-size badges inside A4 or Letter and reports when they do not fit', () => {
    const a4 = badgePrintLayout(badge, print);
    expect(a4.page).toEqual({ width: 210, height: 297 });
    expect(a4.slots).toHaveLength(4);
    expect(a4.slots[1].x - a4.slots[0].x).toBe(88);
    expect(a4.slots[2].y - a4.slots[0].y).toBe(113);
    const letter = badgePrintLayout(badge, { ...print, paper: 'letter', orientation: 'landscape' });
    expect(letter.page).toEqual({ width: 279.4, height: 215.9 });
    expect(badgePrintLayout({ width: 200, height: 70 }, print).slots).toHaveLength(0);
  });

  it.each([
    ['portrait', 'long', false], ['portrait', 'short', true],
    ['landscape', 'long', true], ['landscape', 'short', false],
  ] as const)('matches the offset hole when flipping %s on the %s edge', (orientation, flip, rotate) => {
    const { page, slots } = badgePrintLayout(badge, { ...print, orientation });
    const slot = slots[0];
    const back = duplexBackSlot(slot, badge, page, flip);
    expect(back.rotated).toBe(rotate);
    const hole = { x: 19, y: 7 };
    const viewedBack = rotate ? { x: back.x + hole.x, y: back.y + badge.height - hole.y }
      : { x: back.x + badge.width - hole.x, y: back.y + hole.y };
    expect(viewedBack.x).toBeCloseTo(rotate ? slot.x + hole.x : page.width - slot.x - hole.x);
    expect(viewedBack.y).toBeCloseTo(rotate ? page.height - slot.y - hole.y : slot.y + hole.y);
  });
});
