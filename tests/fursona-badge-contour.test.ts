import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { encodeBadgeQr, faceLayout } from '../src/tools/fursona-badge-workshop/artwork';
import { extractBadgeContour, insideOutline } from '../src/tools/fursona-badge-workshop/badge-contour';
import { badgePhysical, initialBadge } from '../src/tools/fursona-badge-workshop/badge-document';
import { badgeHistory, initialHistory, referencedBadgeImages } from '../src/tools/fursona-badge-workshop/badge-history';
import { badgeSurface, faceRect } from '../src/tools/fursona-badge-workshop/badge-outline';
import { badgeGeometry } from '../src/tools/fursona-badge-workshop/geometry';

const width = 96, height = 106;
const settings = initialBadge.physical.contourSettings;
const pixels = Uint8ClampedArray.from({ length: width * height }, (_, index) => {
  const x = index % width, y = Math.floor(index / width);
  const body = x > 22 && x < 78 && y > 31 && y < 91;
  const ear = y > 7 && y <= 32 && x >= 30 && x < 43 + (y - 7) / 3;
  const internalAir = x > 40 && x < 47 && y > 49 && y < 56;
  const fragment = x < 5 && y < 5;
  return fragment || ear || body && !internalAir ? 255 : 0;
});
const grid = { width, height, pixels };

describe('contour badges', () => {
  it('keeps one closed rounded subject, discards disconnected pixels and provides an interior and hole', () => {
    const contour = extractBadgeContour(grid, settings, 100, 'original');
    expect(contour).toBeDefined();
    if (!contour) return;
    expect(contour.points.length).toBeGreaterThan(7);
    expect(new Set(contour.points.map(point => point.join(','))).size).toBe(contour.points.length);
    expect(insideOutline(contour.hole, contour.points)).toBe(true);
    expect(contour.holeClearance * 100).toBeGreaterThan(3.5);
    const registered = (x: number, y: number) => [
      contour.image.x + contour.image.width * x / width, contour.image.y + contour.image.height * y / height,
    ] as const;
    expect(insideOutline(registered(2, 2), contour.points)).toBe(false);
    expect(insideOutline(registered(43, 52), contour.points)).toBe(true);
    expect(contour.nameplate).toBeDefined();
    expect(extractBadgeContour(grid, { ...settings, nameplate: false }, 100, 'original')?.nameplate).toBeUndefined();
    expect(extractBadgeContour({ ...grid, pixels: new Uint8ClampedArray(width * height).fill(255) },
      settings, 100, 'opaque')).toBeUndefined();
  });

  it('extrudes crest and silhouette caps, reflects the back and leaves a real through-hole', () => {
    const contour = extractBadgeContour(grid, settings, 100, 'original')!;
    const physical = { ...badgePhysical('art', 'landscape'), contour, contourLength: 100 };
    for (const shape of ['crest', 'silhouette'] as const) {
      const surface = badgeSurface({ ...physical, shape });
      const geometry = badgeGeometry(surface, 4);
      geometry.computeBoundingBox();
      const size = geometry.boundingBox!.getSize(new Vector3());
      expect(size.toArray()).toEqual([surface.width, surface.height, 4].map(value => expect.closeTo(value, 4)));
      const material = new MeshBasicMaterial();
      const mesh = new Mesh(geometry, [material, material, material]);
      const { hole } = surface;
      const point = new Vector3(hole.x, surface.height / 2 - hole.topInset, 10);
      expect(new Raycaster(point, new Vector3(0, 0, -1)).intersectObject(mesh)).toHaveLength(0);
      expect(new Set(geometry.groups.map(group => group.materialIndex))).toEqual(new Set([0, 1, 2]));
      const back = geometry.groups.find(group => group.materialIndex === 1)!;
      const { uv, position } = geometry.attributes;
      expect(uv.getX(back.start)).toBeCloseTo(0.5 - position.getX(back.start) / surface.width);
      geometry.dispose();
      material.dispose();
    }
    const base = badgeSurface({ ...physical, shape: 'silhouette' });
    const resized = badgeSurface({ ...physical, shape: 'silhouette', contourLength: 200 });
    expect(resized.width / resized.height).toBeCloseTo(contour.aspect);
    expect(resized.width).toBeCloseTo(base.width * 2);
    const front = faceRect(contour.content, base, 'front');
    const back = faceRect(contour.content, base, 'back');
    expect(back.x + front.x + front.width).toBeCloseTo(base.width);
    const face = { ...initialBadge.back, info: { ...initialBadge.back.info, name: 'Ready' } };
    const layout = faceLayout(base, face, encodeBadgeQr('https://example.org'), 'back');
    expect(layout.qrBox!.x).toBeGreaterThan(back.x);
    const code = layout.qrBox!;
    expect(insideOutline([1 - (code.x + code.width) / base.width, (code.y + code.height) / base.height],
      contour.points)).toBe(true);
  });

  it('retains original and derived assets with an undoable material reference', () => {
    const image = { id: 'original', name: 'source.png' };
    const derived = { id: 'cutout', name: 'source.png' };
    let state = badgeHistory(initialHistory, { type: 'edit', update: d => ({ ...d, front: { ...d.front, image } }) });
    state = badgeHistory(state, { type: 'edit', update: d => ({
      ...d, front: { ...d.front, image: derived, originalImage: image },
    }) });
    expect(referencedBadgeImages(state)).toEqual(new Set(['original', 'cutout']));
    state = badgeHistory(state, { type: 'undo' });
    expect(state.present.front.image).toBe(image);
    state = badgeHistory(state, { type: 'redo' });
    expect(state.present.front.image).toBe(derived);
    expect(state.present.front.originalImage).toBe(image);
  });
});
