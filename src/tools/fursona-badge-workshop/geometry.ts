import {
  BufferGeometry, CatmullRomCurve3, ExtrudeGeometry, Float32BufferAttribute, Group,
  Mesh, Path, Shape, TorusGeometry, Vector3, type Material,
} from 'three';
import type { BadgePhysical } from './badge-document';

function roundedOutline(path: Path, halfWidth: number, halfHeight: number, radius: number) {
  if (radius === 0) {
    path.moveTo(-halfWidth, -halfHeight);
    path.lineTo(halfWidth, -halfHeight);
    path.lineTo(halfWidth, halfHeight);
    path.lineTo(-halfWidth, halfHeight);
    path.closePath();
    return;
  }
  path.moveTo(-halfWidth + radius, -halfHeight);
  path.lineTo(halfWidth - radius, -halfHeight);
  path.absarc(halfWidth - radius, -halfHeight + radius, radius, -Math.PI / 2, 0);
  path.lineTo(halfWidth, halfHeight - radius);
  path.absarc(halfWidth - radius, halfHeight - radius, radius, 0, Math.PI / 2);
  path.lineTo(-halfWidth + radius, halfHeight);
  path.absarc(-halfWidth + radius, halfHeight - radius, radius, Math.PI / 2, Math.PI);
  path.lineTo(-halfWidth, -halfHeight + radius);
  path.absarc(-halfWidth + radius, -halfHeight + radius, radius, Math.PI, 1.5 * Math.PI);
  path.closePath();
}

export function badgeGeometry({ width, height, thickness, cornerRadius, hole }: BadgePhysical) {
  const shape = new Shape();
  roundedOutline(shape, width / 2, height / 2, Math.max(0, Math.min(cornerRadius, width / 2, height / 2)));
  const opening = new Path();
  opening.absarc(0, height / 2 - hole.topInset, hole.radius, 0, Math.PI * 2, true);
  shape.holes.push(opening);

  const geometry = new ExtrudeGeometry(shape, {
    depth: thickness, bevelEnabled: false, curveSegments: 12,
  });
  geometry.translate(0, 0, -thickness / 2);
  const { position, normal, uv } = geometry.attributes;
  geometry.clearGroups();
  let first = 0;
  let material = -1;
  for (let vertex = 0; vertex < position.count; vertex += 3) {
    const z = normal.getZ(vertex);
    const next = z > 0.5 ? 0 : z < -0.5 ? 1 : 2;
    if (next !== material) {
      if (vertex > first) geometry.addGroup(first, vertex - first, material);
      first = vertex;
      material = next;
    }
    if (next === 2) continue;
    // Looking at the back from -Z, screen-right points towards world -X.
    for (let index = vertex; index < vertex + 3; index++) {
      uv.setXY(index, 0.5 + position.getX(index) / width * (next === 0 ? 1 : -1),
        0.5 + position.getY(index) / height);
    }
  }
  geometry.addGroup(first, position.count - first, material);
  return geometry;
}

export const claspTop = 24;
export const printPeriod = 112;

export function badgeHardware(width: number, material: Material) {
  const group = new Group();
  const ring = new Mesh(new TorusGeometry(8, 0.95, 12, 48), material);
  // The ring passes through the badge's aperture in the YZ plane.
  ring.rotation.y = Math.PI / 2;
  ring.position.y = 1;
  group.add(ring);

  const frame = new Shape();
  roundedOutline(frame, width / 2 + 0.8, 8.5, 3.4);
  const opening = new Path();
  roundedOutline(opening, width / 2 - 1.4, 6.3, 2.8);
  frame.holes.push(opening);
  const clasp = new ExtrudeGeometry(frame, {
    depth: 1.6, bevelEnabled: true, bevelThickness: 0.35, bevelSize: 0.35,
    bevelSegments: 2, curveSegments: 8, steps: 1,
  });
  clasp.translate(0, claspTop - 8.5, -0.8);
  group.add(new Mesh(clasp, material));
  return group;
}

// The two sewn ends meet the clasp's upper bar. The rest is a single open
// strip folded into a loose loop. These points describe its drape at 870 mm.
const drape = [
  [-4, 0, -1.5], [-24, 45, -9], [-76, 142, 8], [-105, 250, 3],
  [-83, 332, -15], [-15, 376, -28], [58, 360, -22], [102, 298, 5],
  [100, 218, 6], [69, 130, -4], [28, 51, 13], [4, 0, 1.5],
] as const;

export function lanyardGeometry(width: number, length: number) {
  const scale = length / 870;
  const points = drape.map(([x, y, z]) => new Vector3(x * scale, y * scale, z * scale));
  const curve = new CatmullRomCurve3(points);
  // Keep the sewn ends at the clasp while matching the nominal centerline length.
  const stretch = length / curve.getLength();
  for (const point of points) point.multiplyScalar(stretch);
  points[0].set(-width / 5, 0, -0.95);
  points[points.length - 1].set(width / 5, 0, 0.95);
  curve.arcLengthDivisions = 512;
  curve.updateArcLengths();

  const positions: number[] = [];
  const uv: number[] = [];
  const indices: number[] = [];
  const segments = 192;
  const tangent = new Vector3();
  const side = new Vector3();
  const point = new Vector3();
  const forward = new Vector3(0, 0, 1);
  const previous = new Vector3();
  let traveled = 0;
  for (let index = 0; index <= segments; index++) {
    const t = index / segments;
    curve.getPointAt(t, point);
    curve.getTangentAt(t, tangent);
    side.crossVectors(tangent, forward).normalize();
    side.applyAxisAngle(tangent, 0.48 * Math.sin(t * 2 * Math.PI) + 0.17 * Math.sin(t * 4 * Math.PI));
    if (index > 0) traveled += point.distanceTo(previous);
    previous.copy(point);
    for (const across of [-1, 1]) {
      positions.push(point.x + across * side.x * width / 2,
        claspTop + point.y + across * side.y * width / 2,
        point.z + across * side.z * width / 2);
      uv.push(traveled / printPeriod, (1 - across) / 2);
    }
    if (index < segments) {
      const first = 2 * index;
      indices.push(first, first + 1, first + 2, first + 1, first + 3, first + 2);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  // One shared strip with separate material passes for the printed and plain faces.
  geometry.addGroup(0, indices.length, 0);
  geometry.addGroup(0, indices.length, 1);
  return geometry;
}
