import {
  Box3, DoubleSide, Euler, LinearMipmapLinearFilter, Mesh, MeshBasicMaterial, NoColorSpace,
  Quaternion, Raycaster, RepeatWrapping, Vector3,
} from 'three';
import { describe, expect, it } from 'vitest';
import { fitArtwork } from '../src/tools/fursona-badge-workshop/artwork';
import { badgePhysical, badgeSizes, type BadgeSize } from '../src/tools/fursona-badge-workshop/badge-document';
import { badgeSurface } from '../src/tools/fursona-badge-workshop/badge-outline';
import { badgeHardware, badgePivotHeight, createHardwareMaterials } from '../src/tools/fursona-badge-workshop/badge-hardware';
import { badgeSwingLimits } from '../src/tools/fursona-badge-workshop/badge-scene';
import { createFabricMaterials } from '../src/tools/fursona-badge-workshop/fabric-material';
import { badgeGeometry, lanyardGeometry, webbingBarRadius, webbingThickness } from '../src/tools/fursona-badge-workshop/geometry';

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
      const mesh = new Mesh(geometry, [surface, surface, surface, surface]);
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
    const indices = geometry.getIndex()!;
    for (const { start, count, materialIndex } of geometry.groups) {
      if (materialIndex !== 0 && materialIndex !== 1) continue;
      const direction = materialIndex === 0 ? 1 : -1;
      for (let index = start; index < start + count; index++) {
        const vertex = indices.getX(index);
        expect(uv.getX(vertex)).toBeCloseTo(0.5 + direction * position.getX(vertex) / physical.width, 5);
        expect(uv.getY(vertex)).toBeCloseTo(0.5 + position.getY(vertex) / physical.height, 5);
      }
    }
    geometry.dispose();
  });

  it.each([0.5, 1.2, 3, 5])('keeps a %s mm badge and a full-size bore with real rolled edges', thickness => {
    const surface = badgeSurface(badgePhysical('art', 'portrait'));
    const { width, height, hole } = surface;
    const geometry = badgeGeometry(surface, thickness);
    const material = new MeshBasicMaterial();
    const mesh = new Mesh(geometry, [material, material, material, material]);
    const edgeRadius = Math.min(0.30, 0.11 * thickness);
    const holeY = height / 2 - hole.topInset;
    const pick = (x: number, y: number, side: number) =>
      new Raycaster(new Vector3(x, y, side * 10), new Vector3(0, 0, -side)).intersectObject(mesh)[0];

    geometry.computeBoundingBox();
    expect(geometry.boundingBox!.getSize(new Vector3()).toArray()).toEqual(
      [width, height, thickness].map(value => expect.closeTo(value, 4)));
    for (const side of [1, -1]) {
      const outer = pick(width / 2 - edgeRadius / 2, 0, side);
      const mouth = pick(hole.radius + edgeRadius / 2, holeY, side);
      for (const rim of [outer, mouth]) {
        expect(rim.face?.materialIndex).toBe(3);
        expect(side * rim.point.z).toBeGreaterThan(thickness / 2 - edgeRadius);
        expect(side * rim.point.z).toBeLessThan(thickness / 2);
        expect(side * rim.normal!.z).toBeGreaterThan(0);
      }
      expect(outer.normal!.x).toBeGreaterThan(0);
      expect(mouth.normal!.x).toBeLessThan(0);
      expect(pick(hole.radius - 1e-4, holeY, side)).toBeUndefined();
    }
    // Minimum clearance occurs through the centers of the circumscribed facets.
    for (let step = 0; step < 96; step++) {
      const angle = step * Math.PI / 48;
      const [hit] = new Raycaster(new Vector3(0, holeY, 0), new Vector3(Math.cos(angle), Math.sin(angle), 0))
        .intersectObject(mesh);
      expect(hit.face?.materialIndex).toBe(2);
      expect(hit.distance).toBeGreaterThanOrEqual(hole.radius - 1e-5);
      expect(hit.distance).toBeLessThan(hole.radius + 0.006);
    }
    geometry.dispose();
    material.dispose();
  });

  it.each([[10, 600, 'ring'], [20, 870, 'swivel'], [30, 1200, 'lobster']] as const)(
    'keeps a %s × %s mm strip and its two readable UV directions connected to %s', (width, length, type) => {
    const geometry = lanyardGeometry(width, length);
    const { position, uv, uv1, uv2 } = geometry.attributes;
    const { materials } = createHardwareMaterials();
    const hole = { radius: 2, topInset: 16 };
    const thickness = 5;
    const { group, lanyardAnchor } = badgeHardware(width, type, hole, thickness, materials);
    const bar = new Box3().setFromObject(group.getObjectByName('Strap crossbar')!);
    let stride = 1;
    while (uv.getX(stride) === 0) stride++;
    const halfway = (stride - 1) / 2;
    const pointAt = (index: number) => new Vector3().fromBufferAttribute(position, index);
    const center = (row: number) => pointAt(row).lerp(pointAt(row + halfway), 0.5);
    const lastRow = position.count - stride;
    expect(center(0).y).toBeLessThan(-webbingBarRadius);
    expect(center(0).distanceTo(center(lastRow))).toBeCloseTo(0, 5);
    // Both lips of the sewn fold meet, even though the print restarts at the joint.
    for (let index = 0; index < stride - 1; index++) {
      const opposite = (index + halfway) % (stride - 1);
      expect(pointAt(index).distanceTo(pointAt(lastRow + opposite))).toBeCloseTo(0, 5);
    }
    expect(bar.getCenter(new Vector3()).toArray()).toEqual(lanyardAnchor.toArray().map(value => expect.closeTo(value, 5)));
    expect(bar.getSize(new Vector3()).x).toBeGreaterThan(width);
    for (let row = 0; row <= lastRow; row += stride) {
      const u = uv.getX(row), reverseU = uv1.getX(row);
      expect(u + reverseU).toBeCloseTo(length, 3);
      expect(uv2.getX(row)).toBe(u);
      expect(uv.getY(row + halfway) - uv.getY(row)).toBe(1);
      expect(uv1.getY(row + halfway) - uv1.getY(row)).toBe(1);
      expect(pointAt(row).distanceTo(pointAt(row + halfway))).toBeCloseTo(width, 4);
      expect(pointAt(row + 2).distanceTo(pointAt(row + stride - 3))).toBeCloseTo(webbingThickness, 4);
      expect(uv2.getY(row + 3) - uv2.getY(row + 2)).toBeCloseTo(width - webbingThickness, 4);
      if (row > 0) {
        expect(u).toBeGreaterThan(uv.getX(row - stride));
        expect(reverseU).toBeLessThan(uv1.getX(row - stride));
      }
    }
    expect(uv.getX(lastRow)).toBeCloseTo(length, 3);
    expect(uv1.getX(lastRow)).toBe(0);
    expect(geometry.groups.map(group => group.materialIndex)).toEqual([0, 1]);
    expect(geometry.groups[1].start).toBe(geometry.groups[0].count);
    group.updateMatrixWorld(true);
    const pivot = new Vector3(0, badgePivotHeight(hole.radius), 0);
    const point = new Vector3(), reverse = new Quaternion();
    for (const pitch of [-badgeSwingLimits.pitch, 0, badgeSwingLimits.pitch]) {
      for (const roll of [-badgeSwingLimits.roll, 0, badgeSwingLimits.roll]) {
        reverse.setFromEuler(new Euler(pitch, 0, roll)).invert();
        let throughHole = 0;
        let span = 0;
        for (const part of group.children as Mesh[]) {
          const vertices = part.geometry.attributes.position;
          for (let i = 0; i < vertices.count; i++) {
            point.fromBufferAttribute(vertices, i).applyMatrix4(part.matrixWorld)
              .sub(pivot).applyQuaternion(reverse).add(pivot);
            if (Math.abs(point.z) > thickness / 2 || point.y > hole.topInset) continue;
            throughHole++;
            span = Math.max(span, Math.hypot(point.x, point.y));
          }
        }
        expect(throughHole).toBeGreaterThan(0);
        expect(span).toBeLessThan(hole.radius);
      }
    }
    for (const child of group.children) if (child instanceof Mesh) child.geometry.dispose();
    Object.values(materials).forEach(material => material.dispose());
    geometry.dispose();
  });

  it.each([10, 20, 30])('folds %s mm webbing around the crossbar without turning inside out or cutting through metal', width => {
    const material = new MeshBasicMaterial({ side: DoubleSide });
    const { group, lanyardAnchor } = badgeHardware(width, 'ring', { radius: 2.6, topInset: 7 }, 1.2,
      { cast: material, polished: material, mechanical: material });
    const fitting = ['Strap yoke', 'Strap crossbar'].map(name => group.getObjectByName(name)! as Mesh);
    group.updateMatrixWorld(true);

    const ray = new Raycaster();
    ray.near = 0.0001;
    const start = new Vector3(), end = new Vector3(), direction = new Vector3();
    function crosses(source: Mesh, targets: Mesh[]) {
      const { index, attributes: { position } } = source.geometry;
      const count = index?.count ?? position.count;
      for (let vertex = 0; vertex < count; vertex++) {
        const next = vertex % 3 === 2 ? vertex - 2 : vertex + 1;
        start.fromBufferAttribute(position, index?.getX(vertex) ?? vertex).applyMatrix4(source.matrixWorld);
        end.fromBufferAttribute(position, index?.getX(next) ?? next).applyMatrix4(source.matrixWorld);
        if (Math.min(start.y, end.y) > lanyardAnchor.y + 3 || Math.max(start.y, end.y) < lanyardAnchor.y - 3) continue;
        direction.subVectors(end, start);
        const length = direction.length();
        if (length < 0.0002) continue;
        ray.far = length - 0.0001;
        ray.set(start, direction.divideScalar(length));
        if (ray.intersectObjects(targets, false).length) return true;
      }
      return false;
    }

    for (const length of [600, 870, 1200]) {
      const geometry = lanyardGeometry(width, length);
      const { position, normal } = geometry.attributes;
      const indices = geometry.getIndex()!;
      const a = new Vector3(), b = new Vector3(), c = new Vector3(), n = new Vector3();
      let minimumFacing = 1;
      for (let i = 0; i < indices.count; i += 3) {
        const first = indices.getX(i);
        a.fromBufferAttribute(position, first);
        b.fromBufferAttribute(position, indices.getX(i + 1)).sub(a);
        c.fromBufferAttribute(position, indices.getX(i + 2)).sub(a);
        n.fromBufferAttribute(normal, first);
        minimumFacing = Math.min(minimumFacing, b.cross(c).normalize().dot(n));
      }
      expect(minimumFacing, `ribbon facing at ${length} mm`).toBeGreaterThan(0);
      const ribbon = new Mesh(geometry, material);
      ribbon.position.copy(lanyardAnchor);
      ribbon.updateMatrixWorld(true);
      expect(crosses(ribbon, fitting), `ribbon edges at ${length} mm`).toBe(false);
      expect(fitting.some(part => crosses(part, [ribbon])), `metal edges at ${length} mm`).toBe(false);
      geometry.dispose();
    }
    for (const child of group.children) if (child instanceof Mesh) child.geometry.dispose();
    material.dispose();
  });
});

it('shares a linear, mipmapped weave in millimeters between the two print materials', () => {
  const fabric = createFabricMaterials(4);
  const { outer, inner, maps } = fabric;
  expect(outer.normalMap).toBe(inner.normalMap);
  expect(outer.roughnessMap).toBe(inner.roughnessMap);
  for (const map of Object.values(maps)) {
    expect(map.image).toMatchObject({ width: 256, height: 256 });
    expect(map).toMatchObject({
      colorSpace: NoColorSpace, channel: 2, generateMipmaps: true, anisotropy: 4,
      minFilter: LinearMipmapLinearFilter, wrapS: RepeatWrapping, wrapT: RepeatWrapping,
    });
    expect(map.repeat.toArray()).toEqual([1 / 5.4, 1 / 5.4]);
    map.dispose();
  }
  expect(outer.metalness).toBe(0);
  expect(inner.sheen).toBeGreaterThan(0);
  outer.dispose();
  inner.dispose();
});

it('keeps the same plating across parts with different machining finishes', () => {
  const { materials, setColor } = createHardwareMaterials();
  const colors = new Set<string>();
  for (const color of ['silver', 'black', 'gold'] as const) {
    setColor(color);
    const { cast, polished, mechanical } = materials;
    expect(polished.roughness).toBeLessThan(mechanical.roughness);
    expect(mechanical.roughness).toBeLessThan(cast.roughness);
    expect(polished.color).toEqual(cast.color);
    expect(mechanical.color).toEqual(cast.color);
    expect(cast.metalness).toBeGreaterThan(0.9);
    colors.add(cast.color.getHexString());
  }
  expect(colors.size).toBe(3);
  Object.values(materials).forEach(material => material.dispose());
});

it('contains artwork of either aspect without stretching', () => {
  const box = { x: 20, y: 30, width: 240, height: 180 };
  expect(fitArtwork({ width: 1200, height: 600 }, box, 'contain'))
    .toEqual({ x: 20, y: 60, width: 240, height: 120 });
  expect(fitArtwork({ width: 100, height: 400 }, box, 'contain'))
    .toEqual({ x: 117.5, y: 30, width: 45, height: 180 });
});
