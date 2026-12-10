import { Box3, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { fitArtwork } from '../src/tools/fursona-badge-workshop/artwork';
import { badgePhysical, badgeSizes, type BadgeSize } from '../src/tools/fursona-badge-workshop/badge-document';
import { badgeSurface } from '../src/tools/fursona-badge-workshop/badge-outline';
import { badgeGeometry, badgeHardware, lanyardGeometry } from '../src/tools/fursona-badge-workshop/geometry';

describe('badge and lanyard geometry', () => {
  it.each(Object.keys(badgeSizes) as BadgeSize[])('makes a solid %s badge with a through-hole in either orientation', preset => {
    for (const orientation of ['portrait', 'landscape'] as const) {
      const physical = badgePhysical(preset, orientation);
      const geometry = badgeGeometry(badgeSurface(physical), physical.thickness);
      geometry.computeBoundingBox();
      const size = geometry.boundingBox!.getSize(new Vector3());
      expect(size.toArray()).toEqual([physical.width, physical.height, physical.thickness]
        .map(value => expect.closeTo(value, 4)));
      const surface = new MeshBasicMaterial();
      const mesh = new Mesh(geometry, [surface, surface, surface]);
      const holeY = physical.height / 2 - physical.hole.topInset;
      const pick = (x: number, y: number, from: number) =>
        new Raycaster(new Vector3(x, y, from), new Vector3(0, 0, -Math.sign(from))).intersectObject(mesh);
      expect(pick(0, holeY, 10)).toHaveLength(0);
      expect(pick(0, holeY, -10)).toHaveLength(0);
      expect(pick(physical.width / 2 - 0.1, physical.height / 2 - 0.1, 10)).toHaveLength(0);
      expect(pick(1, holeY - 4, 10)[0].face?.materialIndex).toBe(0);
      expect(pick(1, holeY - 4, -10)[0].face?.materialIndex).toBe(1);
      const wall = new Raycaster(new Vector3(0, holeY, 0), new Vector3(1, 0, 0)).intersectObject(mesh);
      expect(wall[0].face?.materialIndex).toBe(2);
      expect(wall[0].distance).toBeCloseTo(physical.hole.radius, 1);
      geometry.dispose();
      surface.dispose();
    }
  });

  it('keeps the artwork upright in screen coordinates on both caps', () => {
    const physical = badgePhysical('art', 'landscape');
    const geometry = badgeGeometry(badgeSurface(physical), physical.thickness);
    const { position, uv } = geometry.attributes;
    for (const { start, count, materialIndex } of geometry.groups) {
      if (materialIndex === 2) continue;
      const direction = materialIndex === 0 ? 1 : -1;
      for (let vertex = start; vertex < start + count; vertex++) {
        expect(uv.getX(vertex)).toBeCloseTo(0.5 + direction * position.getX(vertex) / physical.width, 5);
        expect(uv.getY(vertex)).toBeCloseTo(0.5 + position.getY(vertex) / physical.height, 5);
      }
    }
    geometry.dispose();
  });

  it.each([[10, 600, 'ring'], [20, 870, 'swivel'], [30, 1200, 'lobster']] as const)(
    'keeps a %s × %s mm strip and its two readable UV directions connected to %s', (width, length, type) => {
    const geometry = lanyardGeometry(width, length);
    const { position, uv, uv1, normal } = geometry.attributes;
    const material = new MeshBasicMaterial();
    const topInset = 16;
    const { group, lanyardAnchor } = badgeHardware(width, type, topInset, material);
    const clasp = new Box3().setFromObject(group.children.at(-1)!);
    const center = (index: number) => new Vector3().fromBufferAttribute(position, index)
      .lerp(new Vector3().fromBufferAttribute(position, index + 1), 0.5);
    expect(center(0).y).toBeCloseTo(0);
    expect(clasp.containsPoint(center(0).add(lanyardAnchor))).toBe(true);
    expect(clasp.containsPoint(center(position.count - 2).add(lanyardAnchor))).toBe(true);
    const across = (index: number) => new Vector3().fromBufferAttribute(position, index)
      .sub(new Vector3().fromBufferAttribute(position, index + 1));
    for (let index = 2; index < position.count; index += 2) {
      const tangent = center(index).sub(center(index - 2));
      expect(uv.getX(index) - uv.getX(index - 2)).toBeCloseTo(tangent.length(), 3);
      expect(uv1.getX(index - 2) - uv1.getX(index)).toBeCloseTo(tangent.length(), 3);
      const face = new Vector3().fromBufferAttribute(normal, index);
      expect(tangent.clone().cross(across(index)).dot(face)).toBeGreaterThan(0);
      expect(tangent.clone().negate().cross(across(index)).dot(face.negate())).toBeGreaterThan(0);
      expect(uv.getY(index)).toBeGreaterThan(uv.getY(index + 1));
      expect(uv1.getY(index)).toBeGreaterThan(uv1.getY(index + 1));
      expect(across(index).length()).toBeCloseTo(width, 3);
    }
    expect(Math.abs(uv.getX(position.count - 1) - length)).toBeLessThan(0.5);
    expect(uv1.getX(position.count - 1)).toBe(0);
    expect(geometry.groups.map(group => group.materialIndex)).toEqual([0, 1]);
    const hook = group.children[0] as Mesh;
    group.updateMatrixWorld(true);
    const ring = hook.geometry.attributes.position;
    const point = new Vector3();
    let throughHole = 0;
    for (let i = 0; i < ring.count; i++) {
      point.fromBufferAttribute(ring, i).applyMatrix4(hook.matrixWorld);
      if (Math.abs(point.z) > 2.5 || point.y > topInset) continue;
      throughHole++;
      expect(Math.hypot(point.x, point.y)).toBeLessThan(2);
    }
    expect(throughHole).toBeGreaterThan(0);
    for (const child of group.children) if (child instanceof Mesh) child.geometry.dispose();
    material.dispose();
    geometry.dispose();
  });
});

it('contains artwork of either aspect without stretching', () => {
  const box = { x: 20, y: 30, width: 240, height: 180 };
  expect(fitArtwork({ width: 1200, height: 600 }, box, 'contain'))
    .toEqual({ x: 20, y: 60, width: 240, height: 120 });
  expect(fitArtwork({ width: 100, height: 400 }, box, 'contain'))
    .toEqual({ x: 117.5, y: 30, width: 45, height: 180 });
});
