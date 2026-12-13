import {
  BufferGeometry, CatmullRomCurve3, Float32BufferAttribute, Path, ShapeUtils, Vector2, Vector3,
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

type EdgeCorner = { point: Vector2; inward: Vector2; inset: number; smooth: boolean };
type CutEdge = { start: EdgeCorner; end: EdgeCorner; outward: Vector2; length: number };

const bevelSegments = 3;
const bevelArc = Array.from({ length: bevelSegments + 1 }, (_, step) => {
  if (step === bevelSegments) return { across: 0, up: 1 };
  const angle = step * Math.PI / (2 * bevelSegments);
  return { across: Math.cos(angle), up: Math.sin(angle) };
});

function insetEdges(points: Vector2[], radius: number, maxTravel: number): CutEdge[] {
  // Both loops have material on the left, so the same inset builds a larger hole mouth.
  const directions = points.map((point, i) => points[(i + 1) % points.length].clone().sub(point));
  const outward = directions.map(({ x, y }) => new Vector2(y, -x).normalize());
  const corners = points.map((point, i) => {
    const previous = outward[(i + points.length - 1) % points.length];
    const current = outward[i];
    const cosine = previous.dot(current);
    const inward = previous.clone().add(current).multiplyScalar(-1 / (1 + cosine));
    return { point, inward, inset: Math.min(radius, maxTravel / inward.length()), smooth: cosine > Math.SQRT1_2 };
  });
  return corners.map((start, i) => ({
    start, end: corners[(i + 1) % corners.length], outward: outward[i], length: directions[i].length(),
  }));
}

function limitInset(corner: EdgeCorner, toward: Vector2, clearance: number) {
  const travel = corner.inward.dot(toward);
  if (travel > 0) corner.inset = Math.min(corner.inset, clearance / travel);
}

function limitAtCorners(edges: CutEdge[]) {
  const across = new Vector2(), direction = new Vector2();
  for (const { start, end } of edges) {
    // Keep each swept strip on its side of the two corner miters.
    direction.subVectors(end.point, start.point);
    across.set(end.inward.y, -end.inward.x);
    limitInset(start, across, 0.45 * across.dot(direction));
    across.set(-start.inward.y, start.inward.x);
    limitInset(end, across, -0.45 * across.dot(direction));
  }
}

function limitAcrossContour(edges: CutEdge[], reach: number) {
  const bounds = edges.map(({ start: { point: a }, end: { point: b } }) => ({
    left: Math.min(a.x, b.x) - reach, right: Math.max(a.x, b.x) + reach,
    bottom: Math.min(a.y, b.y) - reach, top: Math.max(a.y, b.y) + reach,
  }));
  const along = new Vector2(), gap = new Vector2(), closest = new Vector2();
  const maxDistanceSquared = (2 * reach) ** 2;
  let distanceSquared: number;
  // For two disjoint segments a closest pair includes at least one endpoint.
  function project(point: Vector2, edge: CutEdge, sign: number) {
    const origin = edge.start.point;
    along.subVectors(edge.end.point, origin).multiplyScalar(1 / edge.length);
    gap.subVectors(point, origin);
    const projection = Math.min(edge.length, Math.max(0, gap.dot(along)));
    gap.addScaledVector(along, -projection);
    if (gap.lengthSq() >= distanceSquared) return;
    distanceSquared = gap.lengthSq();
    closest.copy(gap).multiplyScalar(sign);
  }

  for (let i = 0; i < edges.length; i++) {
    const first = edges[i], a = bounds[i];
    // Adjacent strips already share a miter. Leave a separating line between all other strips.
    const end = i === 0 ? edges.length - 1 : edges.length;
    for (let j = i + 2; j < end; j++) {
      const b = bounds[j];
      if (a.right < b.left || b.right < a.left || a.top < b.bottom || b.top < a.bottom) continue;
      const second = edges[j];
      distanceSquared = maxDistanceSquared;
      project(first.start.point, second, -1);
      project(first.end.point, second, -1);
      project(second.start.point, first, 1);
      project(second.end.point, first, 1);
      if (distanceSquared >= maxDistanceSquared) continue;
      const distance = Math.sqrt(distanceSquared);
      closest.multiplyScalar(1 / distance);
      const firstLimit = Math.max(closest.dot(first.start.point), closest.dot(first.end.point)) + 0.45 * distance;
      const secondLimit = Math.min(closest.dot(second.start.point), closest.dot(second.end.point)) - 0.45 * distance;
      limitInset(first.start, closest, firstLimit - closest.dot(first.start.point));
      limitInset(first.end, closest, firstLimit - closest.dot(first.end.point));
      closest.negate();
      limitInset(second.start, closest, -closest.dot(second.start.point) - secondLimit);
      limitInset(second.end, closest, -closest.dot(second.end.point) - secondLimit);
    }
  }
}

export function badgeGeometry({ width, height, cornerRadius, hole, outline }: BadgeSurface, thickness: number) {
  const path = new Path();
  if (!outline) roundedOutline(path, width / 2, height / 2, cornerRadius);
  const cut = outline?.map(([x, y]) => new Vector2((x - 0.5) * width, (0.5 - y) * height)) ?? path.getPoints(12);
  const perimeter = cut.filter((point, i) => point.distanceToSquared(cut[(i + 1) % cut.length]) > 1e-14);
  if (ShapeUtils.isClockWise(perimeter)) perimeter.reverse();

  // A circumscribed bore preserves the specified clearance even between vertices.
  const holeSegments = 48;
  const boreRadius = hole.radius / Math.cos(Math.PI / holeSegments);
  const opening = Array.from({ length: holeSegments }, (_, index) => {
    const angle = -(index + 0.5) * 2 * Math.PI / holeSegments;
    return new Vector2(hole.x + boreRadius * Math.cos(angle), height / 2 - hole.topInset + boreRadius * Math.sin(angle));
  });
  const radius = Math.min(0.30, 0.11 * thickness);
  const maxTravel = Math.min(0.30, 0.20 * thickness);
  const outer = insetEdges(perimeter, radius, maxTravel);
  const bore = insetEdges(opening, radius, maxTravel);
  limitAtCorners(outer);
  limitAtCorners(bore);
  if (outline) limitAcrossContour(outer, maxTravel);

  const insetPoint = ({ point, inward, inset }: EdgeCorner) => point.clone().addScaledVector(inward, inset);
  const innerPerimeter = outer.map(({ start }) => insetPoint(start));
  const holeMouth = bore.map(({ start }) => insetPoint(start));
  const caps = ShapeUtils.triangulateShape(innerPerimeter, [holeMouth]);
  const capPoints = [...innerPerimeter, ...holeMouth];
  const positions: number[] = [], normals: number[] = [], uv: number[] = [];
  const front: number[] = [], back: number[] = [], wall: number[] = [], bevel: number[] = [];
  const halfThickness = thickness / 2;
  for (const side of [1, -1]) {
    const first = positions.length / 3;
    for (const { x, y } of capPoints) {
      positions.push(x, y, side * halfThickness);
      normals.push(0, 0, side);
      // Seen from -Z, screen-right points toward world -X.
      uv.push(0.5 + side * x / width, 0.5 + y / height);
    }
    for (const [a, b, c] of caps) {
      if (side === 1) front.push(first + a, first + b, first + c);
      else back.push(first + a, first + c, first + b);
    }
  }

  for (const { start, end, outward } of [...outer, ...bore]) {
    const first = positions.length / 3;
    const endpointNormals = [start, end].map(({ smooth, inward }) =>
      smooth ? inward.clone().normalize().negate() : outward);
    for (const side of [-1, 1]) {
      for (let step = 0; step <= bevelSegments; step++) {
        const { across, up } = bevelArc[side === -1 ? bevelSegments - step : step];
        [start, end].forEach(({ point, inward, inset }, index) => {
          const travel = inset * (1 - across);
          const normal = endpointNormals[index];
          positions.push(point.x + inward.x * travel, point.y + inward.y * travel,
            side * (halfThickness - inset * (1 - up)));
          normals.push(normal.x * across, normal.y * across, side * up);
          uv.push(0, 0);
        });
      }
    }
    for (let row = 0; row <= 2 * bevelSegments; row++) {
      const a = first + row * 2;
      (row === bevelSegments ? wall : bevel).push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  geometry.setIndex([...front, ...back, ...wall, ...bevel]);
  let offset = 0;
  [front, back, wall, bevel].forEach(({ length }, material) => {
    geometry.addGroup(offset, length, material);
    offset += length;
  });
  return geometry;
}

export const webbingBarRadius = 1.35;
export const webbingThickness = 0.72;
const webbingFoldRadius = webbingBarRadius + webbingThickness / 2 + 0.10;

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

  const positions: number[] = [], normals: number[] = [], tangents: number[] = [];
  const outerPrint: number[] = [], innerPrint: number[] = [], weave: number[] = [];
  const outer: number[] = [], inner: number[] = [];
  const edgeRadius = webbingThickness / 2;
  const across = width / 2 - edgeRadius;
  const diagonal = Math.SQRT1_2;
  const upper = [
    [1, 0], [diagonal, diagonal], [0, 1], [0, 1], [-diagonal, diagonal], [-1, 0],
  ].map(([nx, nz], i) => ({
    x: (i < 3 ? across : -across) + nx * edgeRadius, z: nz * edgeRadius, nx, nz,
  }));
  // Two quarter-rounds at each selvedge. Split the print where the two sides meet.
  const profile = [...upper, ...upper.slice(0, -1).reverse().map(({ x, z, nx, nz }) => ({ x, z: -z, nx, nz: -nz }))];
  const acrossLength = [0];
  for (let i = 1; i < profile.length; i++) {
    const { x, z } = profile[i];
    acrossLength.push(acrossLength[i - 1] + Math.hypot(x - profile[i - 1].x, z - profile[i - 1].z));
  }
  const segments = 192;
  // Keep the drape samples and resolve the tighter bend beside each sewn end.
  const stations = Array.from({ length: segments }, (_, index) => {
    const steps = index < 3 || index >= segments - 3 ? 4 : 1;
    return Array.from({ length: steps }, (_, step) => (index + step / steps) / segments);
  }).flat();
  stations.push(1);
  const curveEnd = stations.length - 1;
  const foldSegments = 8;
  const foldLength = Math.PI / 2 * webbingFoldRadius;
  const curveLength = curve.getLength();
  const totalLength = curveLength + 2 * foldLength;
  const tangent = new Vector3();
  const side = new Vector3();
  const sewnSide = new Vector3();
  const edgeNormal = new Vector3();
  const face = new Vector3();
  const point = new Vector3();
  const forward = new Vector3(0, 0, 1);
  const last = curveEnd + foldSegments;
  for (let index = -foldSegments; index <= last; index++) {
    let traveled: number;
    if (index <= 0 || index >= curveEnd) {
      const outgoing = index <= 0;
      const fraction = outgoing ? (index + foldSegments) / foldSegments : (last - index) / foldSegments;
      const angle = fraction * Math.PI / 2;
      point.set(0, -webbingFoldRadius * Math.cos(angle), (outgoing ? -1 : 1) * webbingFoldRadius * Math.sin(angle));
      tangent.set(0, Math.sin(angle) * (outgoing ? 1 : -1), -Math.cos(angle));
      side.set(outgoing ? 1 : -1, 0, 0);
      traveled = outgoing ? fraction * foldLength : totalLength - fraction * foldLength;
    } else {
      const t = stations[index];
      curve.getPointAt(t, point);
      curve.getTangentAt(t, tangent);
      side.crossVectors(tangent, forward).normalize();
      side.applyAxisAngle(tangent, 0.48 * Math.sin(t * 2 * Math.PI) + 0.17 * Math.sin(t * 4 * Math.PI));
      // Let the transverse frame leave the crossbar gradually through the sewn ends.
      // Turning it with the tight centerline bend here would fold the wide inner edge over itself.
      const distanceFromFold = Math.min(t, 1 - t) * curveLength;
      const release = Math.min(1, Math.max(0, (distanceFromFold - 4) / (1.3 * width)));
      const hold = 1 - release * release * (3 - 2 * release);
      side.lerp(sewnSide.set(t < 0.5 ? 1 : -1, 0, 0), hold).normalize();
      traveled = foldLength + t * curveLength;
    }
    face.crossVectors(side, tangent).normalize();
    edgeNormal.crossVectors(tangent, face);
    profile.forEach(({ x, z, nx, nz }, section) => {
      positions.push(point.x + side.x * x + face.x * z,
        point.y + side.y * x + face.y * z, point.z + side.z * x + face.z * z);
      normals.push(edgeNormal.x * nx + face.x * nz, edgeNormal.y * nx + face.y * nz, edgeNormal.z * nx + face.z * nz);
      // Give the weave a continuous lengthwise frame through the fold and twist.
      tangents.push(tangent.x, tangent.y, tangent.z, 1);
      const v = 0.5 - x / width;
      outerPrint.push(traveled, v);
      innerPrint.push(totalLength - traveled, v);
      weave.push(traveled, acrossLength[section]);
      if (index === last || section === profile.length - 1) return;
      const a = (index + foldSegments) * profile.length + section;
      const b = a + profile.length;
      (section < upper.length - 1 ? outer : inner).push(a, b, a + 1, a + 1, b, b + 1);
    });
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3));
  geometry.setAttribute('tangent', new Float32BufferAttribute(tangents, 4));
  geometry.setAttribute('uv', new Float32BufferAttribute(outerPrint, 2));
  geometry.setAttribute('uv1', new Float32BufferAttribute(innerPrint, 2));
  geometry.setAttribute('uv2', new Float32BufferAttribute(weave, 2));
  geometry.setIndex([...outer, ...inner]);
  geometry.addGroup(0, outer.length, 0);
  geometry.addGroup(outer.length, inner.length, 1);
  return geometry;
}
