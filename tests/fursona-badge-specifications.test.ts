import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { badgePhysical, setBadgeHole, type BadgeDocument } from '../src/tools/fursona-badge-workshop/badge-document';
import { badgeHistory, initialHistory } from '../src/tools/fursona-badge-workshop/badge-history';
import { badgeSurface } from '../src/tools/fursona-badge-workshop/badge-outline';
import { badgeGeometry, badgeHardware } from '../src/tools/fursona-badge-workshop/geometry';
import { badgeBumpMap, finishPresets } from '../src/tools/fursona-badge-workshop/surface-finishes';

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

  it('builds a square corner and keeps the existing ring through the hole at 5 mm thickness', () => {
    const physical = { ...badgePhysical('custom', 'portrait', undefined, { short: 30, long: 30 }),
      thickness: 5, cornerRadius: 0 };
    const square = badgeGeometry(badgeSurface(physical), physical.thickness);
    const rounded = badgeGeometry(badgeSurface({ ...physical, cornerRadius: 12 }), physical.thickness);
    square.computeBoundingBox();
    expect(square.boundingBox!.getSize(new Vector3()).toArray()).toEqual([30, 30, 5]);
    const material = new MeshBasicMaterial();
    const cap = new Raycaster(new Vector3(14.75, 14.75, 10), new Vector3(0, 0, -1));
    expect(cap.intersectObject(new Mesh(square, [material, material, material])).length).toBeGreaterThan(0);
    expect(cap.intersectObject(new Mesh(rounded, [material, material, material]))).toHaveLength(0);

    const { group: hardware } = badgeHardware(20, 'ring', physical.hole.topInset, material);
    hardware.position.y = physical.height / 2 - physical.hole.topInset;
    hardware.updateMatrixWorld(true);
    const ring = hardware.children[0] as Mesh;
    const vertices = ring.geometry.attributes.position;
    const point = new Vector3();
    let traversing = 0;
    for (let i = 0; i < vertices.count; i++) {
      point.fromBufferAttribute(vertices, i).applyMatrix4(ring.matrixWorld);
      if (Math.abs(point.z) > physical.thickness / 2 || point.y > physical.height / 2) continue;
      traversing++;
      expect(Math.hypot(point.x, point.y - (physical.height / 2 - physical.hole.topInset)))
        .toBeLessThan(physical.hole.radius);
    }
    expect(traversing).toBeGreaterThan(0);
    for (const child of hardware.children) if (child instanceof Mesh) child.geometry.dispose();
    material.dispose();
    square.dispose();
    rounded.dispose();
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

it('generates repeatable, distinct small bump maps for the two textured finishes', () => {
  const frost = badgeBumpMap('frosted');
  const repeated = badgeBumpMap('frosted');
  const grain = badgeBumpMap('grain');
  expect(frost.image).toMatchObject({ width: 128, height: 128 });
  expect(frost.image.data).toEqual(repeated.image.data);
  expect(frost.image.data).not.toEqual(grain.image.data);
  expect(finishPresets.grain.bumpScale).toBeGreaterThan(finishPresets.frosted.bumpScale);
  for (const texture of [frost, repeated, grain]) texture.dispose();
});
