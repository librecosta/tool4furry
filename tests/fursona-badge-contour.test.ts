import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { faceLayout, faceText } from '../src/tools/fursona-badge-workshop/artwork';
import { extractBadgeContour, insideOutline } from '../src/tools/fursona-badge-workshop/badge-contour';
import { badgePhysical, contourSource, defaultBadgeBackground, defaultBadgeCharacter, faceImageReference, initialBadge,
  placeBadgeImage, type BadgeContour, type OutlinePoint } from '../src/tools/fursona-badge-workshop/badge-document';
import { exportImageReferences } from '../src/tools/fursona-badge-workshop/badge-export-spec';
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

  it('rounds sharp corners progressively without changing the longest edge or losing the attachment hole', () => {
    const subject = [[0.16, 0.43], [0.14, 0.1], [0.4, 0.38], [0.57, 0.34], [0.83, 0.08], [0.78, 0.44],
      [0.89, 0.56], [0.75, 0.61], [0.85, 0.71], [0.72, 0.75], [0.59, 0.92], [0.37, 0.87],
      [0.17, 0.76], [0.11, 0.63], [0.24, 0.56]] as const;
    function sample(edge: number) {
      return { width: edge, height: edge, pixels: Uint8ClampedArray.from({ length: edge ** 2 }, (_, index) =>
        insideOutline([(index % edge + 0.5) / edge, (Math.floor(index / edge) + 0.5) / edge], subject) ? 255 : 0) };
    }
    const highResolution = sample(640);
    const maxTurn = (contour: BadgeContour) => Math.max(...contour.points.map(([x, y], i) => {
      const [ax, ay] = contour.points.at(i - 1)!;
      const [bx, by] = contour.points[(i + 1) % contour.points.length];
      const dx = (x - ax) * contour.aspect, dy = y - ay;
      const nextX = (bx - x) * contour.aspect, nextY = by - y;
      return Math.abs(Math.atan2(dx * nextY - dy * nextX, dx * nextX + dy * nextY));
    }));
    const contours = [0, 5, 10, 20].map(smoothing => extractBadgeContour(highResolution,
      { ...settings, nameplate: false, smoothing }, 100, 'sharp')!);
    const turns = contours.map(maxTurn);
    for (const contour of contours) {
      expect(contour.points.length).toBeGreaterThan(20);
      expect(contour.points.length).toBeLessThanOrEqual(1024);
      expect(contour.holeClearance * 100).toBeGreaterThan(3.5);
      expect(insideOutline(contour.hole, contour.points)).toBe(true);
      const { x, y, width, height } = contour.content;
      expect(insideOutline([x, y], contour.points)).toBe(true);
      expect(insideOutline([x + width, y + height], contour.points)).toBe(true);
      const surface = badgeSurface({ ...initialBadge.physical, shape: 'silhouette', contour, contourLength: 100 });
      expect(Math.max(surface.width, surface.height)).toBe(100);
    }
    expect(new Set(contours.map(contour => JSON.stringify(contour.points))).size).toBe(4);
    expect(turns[1]).toBeLessThan(turns[0]);
    expect(turns[2]).toBeLessThan(turns[0]);
    expect(turns[3]).toBeLessThan(turns[0] / 2);
    const lowResolution = extractBadgeContour(sample(320), { ...settings, nameplate: false }, 100, 'sharp')!;
    expect(Math.abs(lowResolution.aspect - contours[1].aspect)).toBeLessThan(0.02);
    expect(Math.abs(lowResolution.holeClearance - contours[1].holeClearance) * 100).toBeLessThan(0.5);
  });

  it('anchors the plate to source coordinates and keeps the hole clear at extreme positions', () => {
    const d = Math.SQRT1_2;
    const positions: OutlinePoint[] = [[0, 1], [0, -1], [0, 0], [-1, 0], [1, 0], [d, d], [0.5, 0]];
    const base = extractBadgeContour(grid, settings, 100, 'original')!;
    const plates = positions.map(nameplatePosition => {
      const contour = extractBadgeContour(grid, { ...settings, nameplatePosition }, 100, 'original')!;
      const { nameplate, image, hole } = contour;
      const { x, y, width, height } = nameplate!;
      for (const px of [x, x + width]) for (const py of [y, y + height])
        expect(insideOutline([px, py], contour.points)).toBe(true);
      expect(insideOutline(hole, contour.points)).toBe(true);
      expect(contour.holeClearance * 100).toBeGreaterThan(3.5);
      expect((hole[0] - image.x) / image.width).toBeCloseTo((base.hole[0] - base.image.x) / base.image.width);
      expect((hole[1] - image.y) / image.height).toBeCloseTo((base.hole[1] - base.image.y) / base.image.height);
      const sourceX = (px: number) => (px - image.x) / image.width * grid.width;
      const sourceY = (py: number) => (py - image.y) / image.height * grid.height;
      return { x: sourceX(x + width / 2), y: sourceY(y + height / 2), top: sourceY(y), bottom: sourceY(y + height) };
    });
    const [bottom, top, center, left, right, diagonal, halfway] = plates;
    expect(bottom.top).toBeGreaterThan(84);
    expect(bottom.top).toBeLessThan(91);
    expect(bottom.bottom).toBeGreaterThan(91);
    expect(top.y).toBeLessThan(center.y);
    expect(left.x).toBeLessThan(23);
    expect(right.x).toBeGreaterThan(77);
    expect(diagonal.x).toBeGreaterThan(center.x);
    expect(diagonal.bottom).toBeGreaterThan(91);
    expect(halfway.x).toBeCloseTo((center.x + right.x) / 2);
  });

  it('lays out only the contour fields and keeps the readable back group inside the shared outline', () => {
    const contour = extractBadgeContour(grid, settings, 100, 'original')!;
    const surface = badgeSurface({ ...initialBadge.physical, shape: 'silhouette', contour, contourLength: 100 });
    const { front, back } = initialBadge;
    expect(faceText(surface, front, 'front').map(item => item.value)).toEqual(['Black Tiger']);
    expect(faceLayout(surface, front, 'front').codes).toBeUndefined();
    expect(faceText(surface, back, 'back').map(item => item.value)).toEqual(['Tool4Furry INTL']);
    const initialCode = faceLayout(surface, back, 'back').codes!.qr1!;
    const copy = { ...back, content: { ...back.content, contourText: 'Independent caption' } };
    const shifted = { ...copy, contourQr: { size: 60, position: [1, 0] as const } };
    const layout = faceLayout(surface, shifted, 'back');
    expect(faceText(surface, shifted, 'back').map(item => item.value)).toEqual(['Independent caption']);
    expect(layout.codes?.qr2).toBeUndefined();
    const code = layout.codes!.qr1!;
    const caption = layout.groups![0].box;
    expect(code.width).toBeLessThan(initialCode.width);
    expect(code.x + code.width / 2).toBeGreaterThan(initialCode.x + initialCode.width / 2);
    expect(caption.x + caption.width / 2).toBeCloseTo(code.x + code.width / 2);
    expect(caption.y).toBeGreaterThan(code.y + code.height);
    for (const box of [code, caption]) {
      for (const x of [box.x, box.x + box.width]) for (const y of [box.y, box.y + box.height])
        expect(insideOutline([1 - x / surface.width, y / surface.height], contour.points)).toBe(true);
    }
    expect(faceLayout(surface, { ...copy, content: { contourText: 'Just text' } }, 'back').codes).toBeUndefined();
  });

  it('keeps the silhouette bevel inside a narrow bridge and leaves a flat cap', () => {
    const cut = [
      [-20, -15], [-6, -15], [-6, -0.045], [6, -0.045], [6, -15], [20, -15],
      [20, 15], [6, 15], [6, 0.045], [-6, 0.045], [-6, 15], [-20, 15],
    ];
    const outline = cut.map(([x, y]) => [0.5 + x / 40, 0.5 - y / 30] as const);
    const geometry = badgeGeometry({
      shape: 'silhouette', orientation: 'landscape', width: 40, height: 30, cornerRadius: 0,
      hole: { x: -13, topInset: 7.5, radius: 2 }, outline,
    }, 5);
    const material = new MeshBasicMaterial();
    const mesh = new Mesh(geometry, [material, material, material, material]);
    const pick = (y: number) =>
      new Raycaster(new Vector3(0, y, 10), new Vector3(0, 0, -1)).intersectObject(mesh)[0];
    expect(pick(0).point.z).toBe(2.5);
    for (const side of [-1, 1]) {
      expect(pick(side * 0.035).face?.materialIndex).toBe(3);
      expect(pick(side * 0.046)).toBeUndefined();
    }
    geometry.dispose();
    material.dispose();
  });

  it('extrudes silhouette caps, reflects the back and leaves a real through-hole', () => {
    const contour = extractBadgeContour(grid, settings, 100, 'original')!;
    const physical = { ...badgePhysical('art', 'landscape'), contour, contourLength: 100 };
    const base = badgeSurface({ ...physical, shape: 'silhouette' });
    const geometry = badgeGeometry(base, 4);
    geometry.computeBoundingBox();
    const size = geometry.boundingBox!.getSize(new Vector3());
    expect(size.toArray()).toEqual([base.width, base.height, 4].map(value => expect.closeTo(value, 4)));
    const material = new MeshBasicMaterial();
    const mesh = new Mesh(geometry, [material, material, material, material]);
    const { hole } = base;
    const point = new Vector3(hole.x, base.height / 2 - hole.topInset, 10);
    expect(new Raycaster(point, new Vector3(0, 0, -1)).intersectObject(mesh)).toHaveLength(0);
    expect(geometry.groups.map(group => group.materialIndex)).toEqual([0, 1, 2, 3]);
    const backGroup = geometry.groups.find(group => group.materialIndex === 1)!;
    const { uv, position } = geometry.attributes;
    const backVertex = geometry.getIndex()!.getX(backGroup.start);
    expect(uv.getX(backVertex)).toBeCloseTo(0.5 - position.getX(backVertex) / base.width);
    geometry.dispose();
    material.dispose();
    const resized = badgeSurface({ ...physical, shape: 'silhouette', contourLength: 200 });
    expect(resized.width / resized.height).toBeCloseTo(contour.aspect);
    expect(resized.width).toBeCloseTo(base.width * 2);
    const front = faceRect(contour.content, base, 'front');
    const back = faceRect(contour.content, base, 'back');
    expect(back.x + front.x + front.width).toBeCloseTo(base.width);
    const face = { ...initialBadge.back, content: { name: 'Ready', qr1: 'https://example.org' } };
    const layout = faceLayout(base, face, 'back');
    expect(faceLayout(base, { ...face, template: 'minimal' }, 'back')).toEqual(layout);
    const code = layout.codes!.qr1!;
    expect(code.x).toBeGreaterThan(back.x);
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
    expect(referencedBadgeImages(state)).toEqual(new Set([defaultBadgeBackground.id, defaultBadgeCharacter.id, 'original', 'cutout']));
    state = badgeHistory(state, { type: 'undo' });
    expect(state.present.front.image).toBe(image);
    state = badgeHistory(state, { type: 'redo' });
    expect(state.present.front.image).toBe(derived);
    expect(state.present.front.originalImage).toBe(image);
  });

  it('keeps the contour source when switching the front to full artwork and retains both assets', () => {
    const character = { id: 'character', name: 'character.png' };
    const full = { id: 'full', name: 'full.png' };
    const face = placeBadgeImage({ ...initialBadge.front, image: character }, 'full', true);
    const front = { ...face, fullArtwork: { image: full } };
    expect(contourSource(front)).toBe(character);
    expect(faceImageReference(front)).toBe(full);
    expect(faceImageReference(placeBadgeImage(front, 'character'))).toBe(character);
    expect(referencedBadgeImages({ ...initialHistory, present: { ...initialBadge, front } })).toEqual(
      new Set([defaultBadgeBackground.id, 'character', 'full']));
  });

  it('keeps both default Coral backgrounds in flat exports for either shape', () => {
    const contour = extractBadgeContour(grid, settings, 101.6, defaultBadgeCharacter.id)!;
    const options = { kind: 'badge', side: 'both', ppi: 300, format: 'png', quality: 100 } as const;
    const ready = badgeHistory(initialHistory, { type: 'prepareDefaultContour', contour });
    const rectangle = { ...ready.present, physical: badgePhysical('art', 'portrait') };
    for (const design of [ready.present, rectangle])
      expect(exportImageReferences(design, options).filter(Boolean)).toEqual(
        [defaultBadgeCharacter, defaultBadgeBackground, defaultBadgeBackground]);
  });

  it('hydrates the default silhouette without adding history or overwriting edits made during decode', () => {
    const contour = extractBadgeContour(grid, settings, 101.6, defaultBadgeCharacter.id)!;
    const prepare = { type: 'prepareDefaultContour', contour } as const;
    const clean = badgeHistory(initialHistory, prepare);
    expect(clean.past).toEqual([]);
    expect(clean.present.physical.contour).toBe(contour);
    expect(clean.present.physical.contourSettings.nameplatePosition).toEqual([0.7907, 0.6122]);
    expect(Math.max(badgeSurface(clean.present.physical).width, badgeSurface(clean.present.physical).height)).toBe(101.6);
    expect(clean.present.lanyard).toMatchObject({ hardware: 'lobster', hardwareColor: 'silver' });
    const started = badgeHistory(initialHistory, { type: 'edit', update: doc => ({
      ...doc, physical: { ...doc.physical, shape: 'rectangle' },
      front: { ...doc.front, content: { ...doc.front.content, name: 'Edited while loading' } },
    }) });
    const loaded = badgeHistory(started, prepare);
    expect(loaded.present).toBe(started.present);
    expect(loaded.past).toHaveLength(1);
    expect(badgeHistory(loaded, { type: 'undo' }).present.physical.contour).toBe(contour);
    const reset = badgeHistory(loaded, { type: 'reset', contour });
    expect(reset.present).toEqual(clean.present);
    expect(badgeHistory(reset, { type: 'undo' }).present).toBe(loaded.present);
    expect(badgeHistory(badgeHistory(reset, { type: 'undo' }), { type: 'redo' }).present).toBe(reset.present);
  });
});
