import { Buffer } from 'node:buffer';
import { LinearMipmapLinearFilter, Mesh, MeshBasicMaterial, NoColorSpace, Raycaster, RepeatWrapping, RGFormat, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { badgePhysical, setBadgeHole, type BadgeDocument } from '../src/tools/fursona-badge-workshop/badge-document';
import { badgeHistory, initialHistory } from '../src/tools/fursona-badge-workshop/badge-history';
import { badgeSurface } from '../src/tools/fursona-badge-workshop/badge-outline';
import { badgeGeometry } from '../src/tools/fursona-badge-workshop/geometry';
import { createSurfaceMaps } from '../src/tools/fursona-badge-workshop/surface-finishes';

describe('custom badge specifications', () => {
  it('keeps stock edges, custom edges and other physical settings through orientation changes', () => {
    const art = { ...badgePhysical('art', 'portrait'), thickness: 3.2, cornerRadius: 11 };
    const seeded = badgePhysical('custom', 'portrait', art);
    expect(seeded.customSize).toEqual({ short: 76.2, long: 101.6 });
    const custom = badgePhysical('custom', 'landscape', seeded, { short: 12, long: 300 });
    expect(custom).toMatchObject({ width: 250, height: 30, thickness: 3.2, cornerRadius: 11, hole: art.hole });
    const stock = badgePhysical('standard', 'landscape', custom);
    expect(stock).toMatchObject({ width: 86, height: 54, thickness: 3.2, cornerRadius: 11 });
    const restored = badgePhysical('custom', 'portrait', stock);
    expect(restored).toMatchObject({ width: 30, height: 250, thickness: 3.2, cornerRadius: 11, hole: art.hole });
  });

  it.each([[0, true], [0.1, true], [12, false], [15, false]] as const)(
    'keeps the full dimensions at a %s mm corner radius and 5 mm thickness', (cornerRadius, fillsCorner) => {
      const physical = { ...badgePhysical('custom', 'portrait', undefined, { short: 30, long: 30 }),
        thickness: 5, cornerRadius };
      const geometry = badgeGeometry(badgeSurface(physical), physical.thickness);
      geometry.computeBoundingBox();
      expect(geometry.boundingBox!.getSize(new Vector3()).toArray()).toEqual([30, 30, 5]);
      const material = new MeshBasicMaterial();
      const cap = new Raycaster(new Vector3(14.75, 14.75, 10), new Vector3(0, 0, -1));
      expect(cap.intersectObject(new Mesh(geometry, material)).length > 0).toBe(fillsCorner);
      material.dispose();
      geometry.dispose();
    });

  it('constrains diameter and center inset as the card changes size and orientation', () => {
    const changed = setBadgeHole(badgePhysical('art', 'portrait'), { radius: 15, topInset: 60 });
    expect(changed.hole).toEqual({ radius: 5, topInset: 16 });
    const tall = badgePhysical('custom', 'portrait', changed, { short: 30, long: 110 });
    expect(tall.hole).toBe(changed.hole);
    const short = badgePhysical('custom', 'landscape', tall);
    expect(short.hole).toEqual({ radius: 5, topInset: 9 });
    expect(setBadgeHole(short, { topInset: 0 }).hole.topInset).toBe(7);
  });

  it('records a physical slider gesture once and can undo or redo a finish independently', () => {
    const thickness = (value: number) => (document: BadgeDocument) =>
      ({ ...document, physical: { ...document.physical, thickness: value } });
    let state = badgeHistory(initialHistory, { type: 'preview', key: 'physical:thickness', update: thickness(2) });
    state = badgeHistory(state, { type: 'preview', key: 'physical:thickness', update: thickness(5) });
    state = badgeHistory(state, { type: 'commit', key: 'physical:thickness' });
    state = badgeHistory(state, { type: 'edit', update: current => ({ ...current, finish: 'grain' }) });
    state = badgeHistory(state, { type: 'undo' });
    expect(state.present.finish).toBe('glossy');
    expect(state.present.physical.thickness).toBe(5);
    state = badgeHistory(state, { type: 'undo' });
    expect(state).toMatchObject({ present: initialHistory.present, past: [] });
    state = badgeHistory(badgeHistory(state, { type: 'redo' }), { type: 'redo' });
    expect(state.present.finish).toBe('grain');
    expect(state.present.physical.thickness).toBe(5);
  });
});

it('generates deterministic linear surface maps with stronger relief and polish variation on grain', () => {
  const frost = createSurfaceMaps('frosted', 4);
  const repeated = createSurfaceMaps('frosted', 4);
  const grain = createSurfaceMaps('grain', 4);
  const bytes = ({ image }: typeof frost.normal) => {
    const data = image.data!;
    return Buffer.from(data.buffer, data.byteOffset, data.byteLength);
  };
  expect(bytes(frost.normal).equals(bytes(repeated.normal)), 'normal map bytes').toBe(true);
  expect(bytes(frost.roughness).equals(bytes(repeated.roughness)), 'roughness map bytes').toBe(true);
  const relief = ({ normal }: typeof frost) => (normal.image.data as Uint8Array).reduce((total, value, index) =>
    index % 4 === 2 ? total + 255 - value : total, 0);
  const smoothestCrest = ({ roughness }: typeof frost) => (roughness.image.data as Uint8Array).reduce((minimum, value, index) =>
    index % 2 === 1 ? Math.min(minimum, value) : minimum, 255);
  expect(relief(frost)).toBeGreaterThan(0);
  expect(relief(grain)).toBeGreaterThan(relief(frost));
  expect(smoothestCrest(grain)).toBeLessThan(smoothestCrest(frost));
  for (const maps of [frost, repeated, grain]) {
    expect(maps.roughness.format).toBe(RGFormat);
    for (const texture of Object.values(maps)) {
      expect(texture.image).toMatchObject({ width: 512, height: 512 });
      expect(texture).toMatchObject({ colorSpace: NoColorSpace, wrapS: RepeatWrapping, wrapT: RepeatWrapping,
        minFilter: LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 4 });
      texture.dispose();
    }
  }
});
