import { describe, expect, it } from 'vitest';
import { backgroundRect, initialComposition } from '../src/tools/background-remover/composition';
import { frameFor, mapRect, rotate } from '../src/tools/image/orientation';
import { RemovalEditor } from '../src/tools/background-remover/editor';
import { adjustMask, alphaBounds, editMaskByColor, effectiveAlpha } from '../src/tools/image/mask-edits';

describe('background removal mask edits', () => {
  it('paints a continuous soft stroke and restores all the way to the original', () => {
    const editor = new RemovalEditor({ width: 180, height: 30 });
    const begin = { x: 4.5, y: 15.5 }, end = { x: 174.5, y: 15.5 };
    const brush = { size: 12, hardness: 40, restore: false };
    const index = 15 * 180 + 90;
    editor.beginStroke();
    editor.paint(begin, end, brush);
    editor.paint(begin, end, brush);
    expect(editor.endStroke(true)).toBe(true);
    expect(editor.mask.subarray(15 * 180 + 5, 15 * 180 + 174).every(value => value === 0)).toBe(true);
    expect(editor.mask[index + 4 * 180]).toBeGreaterThan(0);
    expect(editor.mask[index + 4 * 180]).toBeLessThan(255);
    editor.undo();
    expect(editor.mask.every(value => value === 255)).toBe(true);
    expect(editor.canUndo).toBe(false);
    editor.redo();
    editor.beginStroke();
    editor.paint(begin, end, { ...brush, restore: true });
    editor.endStroke(true);
    expect(editor.mask[index]).toBe(255);
    expect(effectiveAlpha(90, editor.mask[index])).toBe(90);
    expect(effectiveAlpha(0, editor.mask[index])).toBe(0);
  });

  it('rolls back a touch stroke that becomes a pinch without losing redo', () => {
    const editor = new RemovalEditor({ width: 5, height: 5 });
    const point = { x: 2.5, y: 2.5 };
    const brush = { size: 4, hardness: 100, restore: false };
    editor.beginStroke();
    editor.paint(point, point, brush);
    editor.endStroke(true);
    editor.undo();
    editor.beginStroke();
    editor.paint(point, point, brush);
    expect(editor.mask[12]).toBe(0);
    editor.endStroke(false);
    expect(editor.mask.every(value => value === 255)).toBe(true);
    expect(editor.canUndo).toBe(false);
    expect(editor.canRedo).toBe(true);
  });

  it('distinguishes connected and global color matches and treats source transparency as a boundary', () => {
    const rgba = new Uint8ClampedArray([
      70, 10, 10, 255, 72, 10, 10, 255, 70, 10, 10, 0, 70, 10, 10, 255, 100, 10, 10, 255,
    ]);
    const mask = new Uint8ClampedArray([255, 160, 255, 255, 255]);
    const erase = (tolerance: number, connected: boolean) =>
      editMaskByColor(mask, rgba, 5, { seed: 0, tolerance, connected, direction: 'erase' });
    expect([...erase(3, true)]).toEqual([0, 0, 255, 255, 255]);
    expect([...erase(3, false)]).toEqual([0, 0, 255, 0, 255]);
    expect([...erase(0, false)]).toEqual([0, 160, 255, 0, 255]);
    expect(erase(8, false)[4]).toBeGreaterThan(0);
    expect(erase(8, false)[4]).toBeLessThan(255);
  });

  it('restores the original even from a zero mask and uses the same soft selection weight in both directions', () => {
    const rgba = new Uint8ClampedArray([70, 10, 10, 105, 98, 10, 10, 220, 70, 10, 10, 0, 70, 10, 10, 255]);
    const mask = new Uint8ClampedArray([0, 95, 0, 0]);
    const query = { seed: 0, tolerance: 8, connected: true };
    const restored = editMaskByColor(mask, rgba, 4, { ...query, direction: 'restore' });
    const erased = editMaskByColor(mask, rgba, 4, { ...query, direction: 'erase' });
    expect(restored[0]).toBe(255);
    expect(effectiveAlpha(rgba[3], restored[0])).toBe(105);
    expect(restored[1]).toBeGreaterThan(mask[1]);
    expect(restored[1]).toBeLessThan(255);
    // Both directions can independently round an 8-bit alpha by half a byte.
    const restoreWeight = (restored[1] - mask[1]) / (255 - mask[1]);
    const eraseWeight = (mask[1] - erased[1]) / mask[1];
    expect(Math.abs(restoreWeight - eraseWeight)).toBeLessThan(0.5 / 160 + 0.5 / 95);
    expect(restored[2]).toBe(0);
    expect(restored[3]).toBe(0);
    expect(editMaskByColor(mask, rgba, 4, { ...query, connected: false, direction: 'restore' })[3]).toBe(255);
    const crop = { x: 1, y: 0, width: 2, height: 1 };
    for (const connected of [true, false]) {
      const inside = editMaskByColor(mask, rgba, 4, { ...query, seed: 1, connected, direction: 'erase', crop });
      expect([inside[0], inside[3]]).toEqual([mask[0], mask[3]]);
    }
    expect([...mask]).toEqual([0, 95, 0, 0]);
  });

  it('remaps intermediate alpha and trims only pixels whose source and mask product is visible', () => {
    const mask = new Uint8ClampedArray([0, 128, 255]);
    expect(adjustMask(mask, 60)[1]).toBeGreaterThan(128);
    expect(adjustMask(mask, -60)[1]).toBeLessThan(128);
    expect(adjustMask(mask, 60)[0]).toBe(0);
    expect(adjustMask(mask, -60)[2]).toBe(255);
    expect([...mask]).toEqual([0, 128, 255]);
    const region = { x: 0, y: 0, width: 3, height: 1 };
    expect(alphaBounds(mask, new Uint8ClampedArray([255, 128, 0]), 3, region)).toEqual({ x: 1, y: 0, width: 1, height: 1 });
    expect(alphaBounds(mask, new Uint8ClampedArray([255, 0, 0]), 3, region)).toBeUndefined();
  });

  it('undoes model replacement and composition, then branches history after a reset', () => {
    const editor = new RemovalEditor({ width: 3, height: 1 });
    editor.replaceMask(new Uint8ClampedArray([5, 200, 255]));
    const model = {
      initialMask: new Uint8ClampedArray([0, 128, 255]),
      probability: { width: 1, height: 1, values: new Float32Array([0.5]) },
      selection: { model: 'birefnet', backend: 'wasm' } as const,
    };
    editor.useModel(model);
    editor.setComposition({ ...rotate(editor.composition, 1), background: { kind: 'solid', color: '#fff' } });
    editor.undo();
    expect(editor.composition.turns).toBe(0);
    editor.undo();
    expect([...editor.mask]).toEqual([5, 200, 255]);
    expect(editor.model).toBeUndefined();
    expect(editor.modified).toBe(true);
    editor.redo();
    expect(editor.model).toBe(model);
    editor.replaceMask(new Uint8ClampedArray([255, 0, 0]));
    expect(editor.canRedo).toBe(false);
    editor.resetMask();
    expect([...editor.mask]).toEqual([0, 128, 255]);
    editor.undo();
    expect([...editor.mask]).toEqual([255, 0, 0]);
  });

  it('resets the mask and framing together in one reversible edit', () => {
    const editor = new RemovalEditor({ width: 2, height: 1 });
    const original = editor.composition;
    editor.replaceMask(new Uint8ClampedArray([0, 120]));
    const edited = { ...rotate(original, 1), background: { kind: 'solid', color: '#fd0' } as const };
    editor.setComposition(edited);

    editor.resetEdits();
    expect([...editor.mask]).toEqual([255, 255]);
    expect(editor.composition).toEqual(original);
    expect(editor.modified).toBe(false);

    editor.undo();
    expect([...editor.mask]).toEqual([0, 120]);
    expect(editor.composition).toBe(edited);
    expect(editor.modified).toBe(true);

    editor.redo();
    expect([...editor.mask]).toEqual([255, 255]);
    expect(editor.composition).toEqual(original);
  });
});

describe('background removal composition', () => {
  it('keeps non-square crop and brush coordinates invertible through rotation and both flips', () => {
    const crop = { x: 10, y: 20, width: 11, height: 7 };
    const initial = { ...initialComposition({ width: 80, height: 60 }), crop, flipX: true };
    const rotated = rotate(initial, 1);
    const frame = frameFor({ ...rotated, flipX: true });
    expect([frame.width, frame.height]).toEqual([7, 11]);
    const point = { x: 12.25, y: 23.5 };
    expect(frame.sourcePoint(frame.outputPoint(point))).toEqual(point);
    expect(mapRect(crop, frame.outputPoint)).toEqual({ x: 0, y: 0, width: 7, height: 11 });
    expect(rotate(rotated, -1)).toEqual(initial);
  });

  it('centers a custom image consistently in cover and contain', () => {
    const image = { width: 60, height: 120 }, target = { width: 200, height: 100 };
    expect(backgroundRect(image, target, 'cover')).toEqual({ x: 0, y: -150, width: 200, height: 400 });
    expect(backgroundRect(image, target, 'contain')).toEqual({ x: 75, y: 0, width: 50, height: 100 });
  });
});
