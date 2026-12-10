import {
  BoxGeometry, BufferGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Float32BufferAttribute, Group,
  Mesh, Path, Shape, TorusGeometry, Vector3, type Material,
} from 'three';
import type { HardwareType } from './badge-document';
import type { BadgeSurface } from './badge-outline';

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

function lanyardFrame(width: number, top: number) {
  const frame = new Shape();
  roundedOutline(frame, width / 2 + 0.8, 8.5, 3.4);
  const opening = new Path();
  roundedOutline(opening, width / 2 - 1.4, 6.3, 2.8);
  frame.holes.push(opening);
  const clasp = new ExtrudeGeometry(frame, {
    depth: 1.6, bevelEnabled: true, bevelThickness: 0.35, bevelSize: 0.35,
    bevelSegments: 2, curveSegments: 8, steps: 1,
  });
  return clasp.translate(0, top - 8.5, -0.8);
}

// Local origin is the through-hole center. The returned anchor is where the two sewn ends meet the upper bar.
export function badgeHardware(width: number, type: HardwareType, topInset: number, material: Material) {
  const group = new Group();
  const radius = Math.max(8, (topInset + 5) / 2);
  const arc = type === 'swivel' ? 1.65 * Math.PI : 2 * Math.PI;
  const ring = new Mesh(new TorusGeometry(radius, 0.95, 12, 48, arc), material);
  ring.rotation.y = Math.PI / 2;
  ring.position.y = radius;
  group.add(ring);

  const joint = 2 * radius;
  let frameTop = joint + 15;
  if (type === 'swivel') {
    const hinge = new Vector3(0, radius, -radius);
    const tip = new Vector3(0, radius * (1 + Math.sin(arc)), -radius * Math.cos(arc));
    const gateAxis = tip.clone().sub(hinge);
    const gate = new Mesh(new CylinderGeometry(0.63, 0.63, gateAxis.length(), 10), material);
    gate.position.copy(hinge).lerp(tip, 0.5);
    gate.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), gateAxis.normalize());
    const pin = new Mesh(new CylinderGeometry(1.3, 1.3, 9, 12), material);
    const barrel = new Mesh(new CylinderGeometry(2.8, 2.8, 5, 12), material);
    pin.position.y = barrel.position.y = joint + 3;
    group.add(gate, pin, barrel);
    frameTop = joint + 23;
  } else if (type === 'lobster') {
    const outline = new Shape();
    outline.moveTo(-2.4, 0);
    outline.quadraticCurveTo(-7, 4, -6.1, 10);
    outline.quadraticCurveTo(-5, 17, 0, 17);
    outline.quadraticCurveTo(5.4, 17, 5.4, 11);
    outline.lineTo(3.2, 10);
    outline.lineTo(2.1, 3);
    outline.quadraticCurveTo(1.1, 0, -2.4, 0);
    const opening = new Path();
    opening.absellipse(-1.25, 9, 2.4, 4.9, 0, Math.PI * 2, true, -0.18);
    outline.holes.push(opening);
    const body = new ExtrudeGeometry(outline, { depth: 2, bevelEnabled: false, curveSegments: 10 });
    group.add(new Mesh(body.translate(0, joint - 1, -1), material));
    const latch = new Mesh(new BoxGeometry(1.4, 8, 1.5), material);
    latch.position.set(3.65, joint + 6.8, 0.4);
    latch.rotation.z = -0.28;
    group.add(latch);
    frameTop = joint + 31;
  }
  group.add(new Mesh(lanyardFrame(width, frameTop), material));
  return { group, lanyardAnchor: new Vector3(0, frameTop - 0.65, 0) };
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
  points[0].set(-width / 5, 0, -0.95);
  points[points.length - 1].set(width / 5, 0, 0.95);
  const curve = new CatmullRomCurve3(points);
  curve.arcLengthDivisions = 512;
  // Match the nominal full arc without moving the pinned ends in the clasp.
  for (let pass = 0; pass < 3; pass++) {
    const stretch = length / curve.getLength();
    for (const point of points.slice(1, -1)) point.multiplyScalar(stretch);
    curve.updateArcLengths();
  }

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
        point.y + across * side.y * width / 2,
        point.z + across * side.z * width / 2);
      uv.push(traveled, (1 - across) / 2);
    }
    if (index < segments) {
      const first = 2 * index;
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
