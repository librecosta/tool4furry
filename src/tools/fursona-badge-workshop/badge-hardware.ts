import {
  Curve, CylinderGeometry, ExtrudeGeometry, Group, LatheGeometry, Mesh, MeshStandardMaterial, Path, Shape, TubeGeometry,
  Vector2, Vector3, type BufferGeometry, type Material,
} from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import type { BadgePhysical, HardwareColor, HardwareType } from './badge-document';
import { roundedOutline, webbingBarRadius } from './geometry';

const linkWire = 0.88;
const eyeRadius = 2.4;
const eyeDepth = 8.6;

type HardwareRole = 'cast' | 'polished' | 'mechanical';
type HardwareMaterials = Record<HardwareRole, Material>;

const plating = {
  silver: { color: '#c0c2c9', metalness: 0.99, roughnessOffset: 0 },
  black: { color: '#55555f', metalness: 0.94, roughnessOffset: 0.035 },
  gold: { color: '#d0b585', metalness: 0.98, roughnessOffset: 0.01 },
} satisfies Record<HardwareColor, { color: string; metalness: number; roughnessOffset: number }>;
const partRoughness = { cast: 0.36, polished: 0.21, mechanical: 0.29 } satisfies Record<HardwareRole, number>;

export function createHardwareMaterials() {
  const materials = { cast: new MeshStandardMaterial(), polished: new MeshStandardMaterial(), mechanical: new MeshStandardMaterial() };
  const setColor = (color: HardwareColor) => {
    const finish = plating[color];
    for (const role of Object.keys(materials) as HardwareRole[]) {
      const material = materials[role];
      material.color.set(finish.color);
      material.metalness = finish.metalness;
      material.roughness = partRoughness[role] + finish.roughnessOffset;
    }
  };
  setColor('silver');
  return { materials, setColor };
}

export function badgePivotHeight(radius: number) {
  // The lower crossbar sits inside the top of the hole, with room for the card to pitch.
  return radius - linkWire - 0.24;
}

class LinkCurve extends Curve<Vector3> {
  constructor(private readonly outline: Path, private readonly centerY: number) { super(); }

  override getPoint(t: number, target = new Vector3()) {
    const point = this.outline.getPoint(t);
    return target.set(0, point.y + this.centerY, point.x);
  }
}

function link(bottom: number, top: number, halfDepth: number, corner: number, wire: number) {
  const profile = new Path();
  roundedOutline(profile, halfDepth, (top - bottom) / 2, corner);
  return new TubeGeometry(new LinkCurve(profile, (top + bottom) / 2), 112, wire, 12, true);
}

function casting(shape: Shape, depth: number, bevel = 0.25) {
  const geometry = new ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel,
    bevelSegments: 3, curveSegments: 12,
  }).translate(0, 0, -depth / 2);
  toCreasedNormals(geometry);
  const { position, normal } = geometry.attributes;
  const faceZ = depth / 2 + bevel;
  // Keep the broad machined faces flat and the bevel tangent where it meets them.
  for (let i = 0; i < position.count; i++) {
    const z = position.getZ(i);
    if (Math.abs(Math.abs(z) - faceZ) < 1e-5) normal.setXYZ(i, 0, 0, Math.sign(z));
  }
  return geometry;
}

function strapFitting(width: number, eye: boolean) {
  const half = width / 2 + 1.65;
  const shape = new Shape();
  // The open sides carry a separate cylindrical crossbar. The webbing folds around that bar.
  shape.moveTo(-half - 1, 1);
  shape.quadraticCurveTo(-half - 1.6, -1.7, -half - 0.9, -4);
  shape.quadraticCurveTo(-half * 0.63, -7.5, -3.5, -7.2);
  if (eye) {
    shape.quadraticCurveTo(-3.7, -12.1, 0, -12.1);
    shape.quadraticCurveTo(3.7, -12.1, 3.5, -7.2);
    const opening = new Path();
    opening.absarc(0, -eyeDepth, eyeRadius, 0, 2 * Math.PI, true);
    shape.holes.push(opening);
  } else shape.lineTo(3.5, -7.2);
  shape.quadraticCurveTo(half * 0.63, -7.5, half + 0.9, -4);
  shape.quadraticCurveTo(half + 1.6, -1.7, half + 1, 1);
  shape.quadraticCurveTo(half + 0.2, 2.1, half - 0.55, 1);
  shape.lineTo(half - 0.55, -2.9);
  shape.quadraticCurveTo(half * 0.6, -5.1, 0, -5.35);
  shape.quadraticCurveTo(-half * 0.6, -5.1, -half + 0.55, -2.9);
  shape.lineTo(-half + 0.55, 1);
  shape.quadraticCurveTo(-half - 0.2, 2.1, -half - 1, 1);
  shape.closePath();
  return {
    yoke: casting(shape, 2),
    bar: new CylinderGeometry(webbingBarRadius, webbingBarRadius, 2 * half, 24).rotateZ(Math.PI / 2),
  };
}

function snapHook() {
  const body = new Shape();
  body.moveTo(-1.65, 17);
  body.quadraticCurveTo(-1.7, 14, -3.8, 13.2);
  body.quadraticCurveTo(-6.3, 10.2, -6.1, 4.4);
  body.quadraticCurveTo(-5.8, -2.3, -0.4, -2.3);
  body.quadraticCurveTo(4.7, -2.3, 5.6, 3.5);
  body.lineTo(3.45, 4);
  body.quadraticCurveTo(3, 0, 0.25, 0);
  body.quadraticCurveTo(-3.6, -0.25, -3.6, 4.9);
  body.quadraticCurveTo(-3.8, 9, -1.3, 10.5);
  body.quadraticCurveTo(0.7, 11.6, 2.55, 10.75);
  body.lineTo(3.8, 12.7);
  body.quadraticCurveTo(1.5, 15, 1.65, 17);
  body.closePath();

  const gate = new Shape();
  gate.moveTo(2.6, 11.5);
  gate.quadraticCurveTo(2.65, 12.65, 3.65, 12.2);
  gate.quadraticCurveTo(5.25, 10.9, 5.55, 6.45);
  gate.lineTo(5.55, 3.95);
  gate.lineTo(3.65, 4.45);
  gate.quadraticCurveTo(4.15, 8.6, 2.6, 11.5);
  return { body: casting(body, 2.7), gate: casting(gate, 1.55, 0.15), pin: new Vector2(3.25, 11.65) };
}

function lobsterHook() {
  const body = new Shape();
  body.moveTo(-1.55, 14.8);
  body.quadraticCurveTo(-6.5, 10.5, -6.4, 4.7);
  body.quadraticCurveTo(-6.3, -2.55, -0.8, -2.55);
  body.quadraticCurveTo(3.8, -2.55, 5.2, 2.1);
  body.lineTo(3.28, 2.85);
  body.quadraticCurveTo(2.65, 0.1, -0.35, 0);
  body.quadraticCurveTo(-3.8, 0.1, -3.7, 4.3);
  body.quadraticCurveTo(-3.6, 7.9, -1.3, 9.7);
  body.quadraticCurveTo(0.9, 10.1, 2, 8.25);
  body.lineTo(3.65, 9.1);
  body.quadraticCurveTo(2.75, 12.6, 1.55, 14.8);
  body.closePath();

  const lever = new Shape();
  lever.moveTo(2, 9.4);
  lever.quadraticCurveTo(3.1, 10.05, 4.2, 9.1);
  lever.quadraticCurveTo(5.6, 9.85, 6.65, 10.1);
  lever.quadraticCurveTo(7.3, 10.05, 7.05, 9.25);
  lever.quadraticCurveTo(6.55, 8.5, 4.95, 8.2);
  lever.quadraticCurveTo(6.4, 5.9, 5.05, 2.55);
  lever.lineTo(3.52, 3.07);
  lever.quadraticCurveTo(4.8, 6.75, 2.22, 8.33);
  lever.quadraticCurveTo(1.7, 8.8, 2, 9.4);
  return { body: casting(body, 2.8), gate: casting(lever, 1.65, 0.15), pin: new Vector2(2.68, 8.98) };
}

// The origin is the badge hole center. The strap anchor is on the axis of the crossbar.
export function badgeHardware(width: number, type: HardwareType, hole: BadgePhysical['hole'], thickness: number,
  materials: HardwareMaterials) {
  const group = new Group();
  function add(name: string, geometry: BufferGeometry, role: HardwareRole, y = 0) {
    const mesh = new Mesh(geometry, materials[role]);
    mesh.name = name;
    mesh.position.y = y;
    group.add(mesh);
    return mesh;
  }

  const bottom = badgePivotHeight(hole.radius);
  const top = Math.max(bottom + 12.2, hole.topInset + 4.8);
  const halfDepth = Math.max(6.3, thickness / 2 + 4.9);
  // Straight portions extend beyond both faces of the card and of the receiving eye.
  const corner = Math.min(halfDepth - Math.max(thickness / 2 + 1.1, 1.65), (top - bottom) / 2);
  add('Badge link', link(bottom, top, halfDepth, corner, linkWire), 'polished');

  let strapY = top + eyeRadius - linkWire - 0.13 + eyeDepth;
  if (type !== 'ring') {
    const swivel = type === 'swivel';
    const hookY = top - linkWire - 0.12;
    const { body, gate, pin } = swivel ? snapHook() : lobsterHook();
    add(swivel ? 'Snap hook' : 'Lobster claw', body, 'cast', hookY);
    add(swivel ? 'Snap gate' : 'Spring lever', gate, 'mechanical', hookY);
    add('Gate rivet', new CylinderGeometry(0.68, 0.68, 3.5, 20).rotateX(Math.PI / 2), 'mechanical', hookY + pin.y)
      .position.x = pin.x;
    if (swivel) {
      // A solid spindle crosses the gap between the bearing housing and its retaining collar.
      add('Swivel spindle', new CylinderGeometry(1.16, 1.16, 6.9, 24), 'mechanical', hookY + 20.05);
      const bearing = [[1.5, 16.75], [2.35, 17.2], [2.55, 17.65], [2.55, 20.65], [2.2, 21.1], [1.15, 21.1]];
      add('Swivel bearing', new LatheGeometry(bearing.map(([r, y]) => new Vector2(r, y)), 32), 'mechanical', hookY);
      add('Swivel collar', new CylinderGeometry(2, 2.25, 1, 24), 'mechanical', hookY + 22.15);
      strapY = hookY + 30;
    } else {
      const upperEyeTop = 20.9;
      const upperWire = 0.88;
      add('Clasp eye', link(13.95, upperEyeTop, 3.55, 2.2, upperWire), 'polished', hookY);
      strapY = hookY + upperEyeTop + eyeRadius - upperWire - 0.13 + eyeDepth;
    }
  }

  const fitting = strapFitting(width, type !== 'swivel');
  add('Strap yoke', fitting.yoke, 'cast', strapY);
  add('Strap crossbar', fitting.bar, 'polished', strapY);
  return { group, lanyardAnchor: new Vector3(0, strapY, 0) };
}
