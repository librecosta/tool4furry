import {
  BufferGeometry, CatmullRomCurve3, ExtrudeGeometry, Float32BufferAttribute, Path, Shape, Vector3,
} from 'three';
import type { BadgeSurface } from './badge-outline';

export function roundedOutline(path: Path, halfWidth: number, halfHeight: number, radius: number) {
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

export function badgeGeometry({ width, height, cornerRadius, hole, outline }: BadgeSurface, thickness: number) {
  const shape = new Shape();
  if (outline) {
    outline.forEach(([x, y], index) => {
      const column = (x - 0.5) * width, row = (0.5 - y) * height;
      if (index === 0) shape.moveTo(column, row);
      else shape.lineTo(column, row);
    });
    shape.closePath();
  } else roundedOutline(shape, width / 2, height / 2, cornerRadius);
  const opening = new Path();
  opening.absarc(hole.x, height / 2 - hole.topInset, hole.radius, 0, Math.PI * 2, true);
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

export const webbingBarRadius = 1.35;
const webbingFoldRadius = webbingBarRadius + 0.16;

// Coordinates of the loose ribbon at 870 mm. The short sewn sections wrap the crossbar.
const drape = [
  [-24, 45, -9], [-76, 142, 8], [-105, 250, 3],
  [-83, 332, -15], [-15, 376, -28], [58, 360, -22], [102, 298, 5],
  [100, 218, 6], [69, 130, -4], [28, 51, 13],
] as const;

export function lanyardGeometry(width: number, length: number) {
  const scale = length / 870;
  const loose = drape.map(([x, y, z]) => new Vector3(x * scale, y * scale, z * scale));
  const points = [
    new Vector3(0, 0, -webbingFoldRadius), new Vector3(0, 6, -webbingFoldRadius), ...loose,
    new Vector3(0, 6, webbingFoldRadius), new Vector3(0, 0, webbingFoldRadius),
  ];
  const curve = new CatmullRomCurve3(points);
  curve.arcLengthDivisions = 512;
  // Account for the two folds in the nominal length without moving the sewn sections.
  const looseLength = length - Math.PI * webbingFoldRadius;
  for (let pass = 0; pass < 3; pass++) {
    const stretch = looseLength / curve.getLength();
    for (const point of loose) point.multiplyScalar(stretch);
    curve.updateArcLengths();
  }

  const positions: number[] = [];
  const uv: number[] = [];
  const indices: number[] = [];
  const segments = 192;
  const foldSegments = 8;
  const tangent = new Vector3();
  const side = new Vector3();
  const point = new Vector3();
  const forward = new Vector3(0, 0, 1);
  const previous = new Vector3();
  let traveled = 0;
  for (let index = -foldSegments; index <= segments + foldSegments; index++) {
    if (index < 0 || index > segments) {
      const outgoing = index < 0;
      const fraction = outgoing ? (index + foldSegments) / foldSegments : (segments + foldSegments - index) / foldSegments;
      const angle = fraction * Math.PI / 2;
      point.set(0, -webbingFoldRadius * Math.cos(angle), (outgoing ? -1 : 1) * webbingFoldRadius * Math.sin(angle));
      side.set(outgoing ? 1 : -1, 0, 0);
    } else {
      const t = index / segments;
      curve.getPointAt(t, point);
      curve.getTangentAt(t, tangent);
      side.crossVectors(tangent, forward).normalize();
      side.applyAxisAngle(tangent, 0.48 * Math.sin(t * 2 * Math.PI) + 0.17 * Math.sin(t * 4 * Math.PI));
    }
    if (index > -foldSegments) traveled += point.distanceTo(previous);
    previous.copy(point);
    for (const across of [-1, 1]) {
      positions.push(point.x + across * side.x * width / 2,
        point.y + across * side.y * width / 2,
        point.z + across * side.z * width / 2);
      uv.push(traveled, (1 - across) / 2);
    }
    if (index < segments + foldSegments) {
      const first = 2 * (index + foldSegments);
      indices.push(first, first + 1, first + 2, first + 1, first + 3, first + 2);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  // Each surface reads normally from its own side. U is traveled millimeters;
  // the inner side starts at the opposite sewn end and uses its own repeat scale.
  geometry.setAttribute('uv1', new Float32BufferAttribute(uv.map((value, index) => index % 2 ? value : traveled - value), 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  // One shared strip with separate material passes for the two surfaces.
  geometry.addGroup(0, indices.length, 0);
  geometry.addGroup(0, indices.length, 1);
  return geometry;
}
