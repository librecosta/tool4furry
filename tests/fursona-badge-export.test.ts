import { describe, expect, it } from 'vitest';
import { pngChunk } from '../src/tools/image/metadata';
import { faceQrFits } from '../src/tools/fursona-badge-workshop/artwork';
import { encodeBadgeQr } from '../src/tools/fursona-badge-workshop/badge-qr';
import { initialBadge, placeBadgeImage, type BadgeFace } from '../src/tools/fursona-badge-workshop/badge-document';
import { stampArtworkDensity } from '../src/tools/fursona-badge-workshop/badge-export';
import { artPixels, effectiveLanyardPrint, exportImageReferences, lanyardSize, productPixels } from '../src/tools/fursona-badge-workshop/badge-export-spec';
import { badgeSurface, faceHole } from '../src/tools/fursona-badge-workshop/badge-outline';

describe('badge delivery dimensions', () => {
  it('uses the actual contour bounds and full lanyard length at 300 PPI', () => {
    const surface = badgeSurface({
      ...initialBadge.physical, shape: 'silhouette', contourLength: 110,
      contour: { aspect: 0.6, points: [], hole: [0.31, 0.12], holeClearance: 0.08, sourceId: 'cutout',
        image: { x: 0, y: 0, width: 1, height: 1 }, content: { x: 0.25, y: 0.25, width: 0.5, height: 0.5 } },
    });
    expect(artPixels(surface)).toEqual({ width: 780, height: 1299 });
    expect(faceHole(surface, 'front').x + faceHole(surface, 'back').x).toBeCloseTo(surface.width);
    const lanyard = { ...initialBadge.lanyard, inner: { ...initialBadge.lanyard.inner, period: 91 } };
    expect(artPixels(lanyardSize(lanyard))).toEqual({ width: 10276, height: 236 });
    const shared = { ...lanyard, reuseOuter: true };
    expect(effectiveLanyardPrint(shared, 'inner')).toBe(lanyard.outer);
    expect(lanyardSize(shared)).toEqual(lanyardSize(lanyard));
  });

  it('keeps the current 3D viewport ratio and rejects a QR that cannot fit the target pixels', () => {
    expect(productPixels({ width: 800, height: 500 })).toEqual({ width: 2400, height: 1500 });
    expect(productPixels({ width: 400, height: 500 })).toEqual({ width: 1920, height: 2400 });
    const surface = badgeSurface(initialBadge.physical);
    const qr1 = 'https://example.org/badge';
    const qr2 = 'Other destination';
    const face: BadgeFace = { ...initialBadge.back, template: 'dual-qr', content: { qr1, qr2 } };
    const qrs = { qr1: encodeBadgeQr(qr1), qr2: encodeBadgeQr(qr2) };
    expect(faceQrFits(surface, face, qrs, 'back', { width: 10, height: 10 })).toBe(false);
    expect(faceQrFits(surface, face, qrs, 'back', artPixels(surface))).toBe(true);
    expect(faceQrFits(surface, face, { ...qrs, qr2: null }, 'back', artPixels(surface))).toBe(false);
    expect(faceQrFits(surface, { ...face, template: 'single-qr' }, { ...qrs, qr2: null }, 'back', artPixels(surface))).toBe(true);
  });

  it('retains the assets rendered by the current template and uses the original design in full artwork mode', () => {
    const logo = { id: 'logo', name: 'logo.png' };
    const image = { id: 'image', name: 'artwork.png' };
    const backgroundImage = { id: 'background', name: 'background.png' };
    const halftone = { id: 'halftone', name: 'halftone.png' };
    const back: BadgeFace = { ...initialBadge.back, template: 'dual-qr', logo, image, backgroundImage,
      content: { qr1: 'Example', qr2: 'Second example' },
      qrAppearance: { qr1: { style: 'c2', image: halftone }, qr2: { style: 'standard', image: logo } } };
    expect(exportImageReferences({ ...initialBadge, back }, 'back').filter(Boolean)).toEqual([logo, backgroundImage, halftone]);
    expect(exportImageReferences({ ...initialBadge, back: placeBadgeImage(back, 'full') }, 'back').filter(Boolean)).toEqual([image]);
  });
});

it.each([false, true])('writes one pHYs chunk while preserving the encoded image (existing=%s)', async existing => {
  const raw = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAEklEQVR4nGP43+DwHx9mGBkKAIxOr4HyjP72AAAAAElFTkSuQmCC', 'base64');
  const beforeData = raw.subarray(0, 33);
  const fromData = raw.subarray(33);
  const browserDensity = pngChunk('pHYs', new Uint8Array([0, 0, 14, 196, 0, 0, 14, 196, 1]));
  const input = new Blob([beforeData, ...(existing ? [new Uint8Array(browserDensity)] : []), fromData], { type: 'image/png' });
  const stamped = await stampArtworkDensity(input, new AbortController().signal);
  const density = pngChunk('pHYs', new Uint8Array([0, 0, 46, 35, 0, 0, 46, 35, 1]));
  expect(stamped.type).toBe('image/png');
  expect(Buffer.from(await stamped.arrayBuffer())).toEqual(Buffer.concat([beforeData, density, fromData]));
});
