import { describe, expect, it } from 'vitest';
import { desktopImageLimits } from '../src/tools/image/limits';
import { cellAt, centered, coverFrame, defaults, dropTarget, fitFor, forCount, layout, place, reframe, rotatePhoto, trim, type Photo } from '../src/tools/image-stitcher/layout';
import { History, movePhoto, sorted, type Material } from '../src/tools/image-stitcher/materials';
import { intersects, suggestedScale } from '../src/tools/image-stitcher/render';
import { templates } from '../src/tools/image-stitcher/templates';

const photo = (id: string, width = 1080, height = 1920): Photo => ({
  id, width, height, turns: 0, focus: centered, crop: { x: 0, y: 0, width, height },
});
const shots = Array.from({ length: 20 }, (_, i) => photo(String(i)));

describe('stitch geometry', () => {
  it('preserves matching pixels and joins long strips without applying the single-source edge limit', () => {
    const plan = layout(shots, defaults);
    expect([plan.width, plan.height]).toEqual([1080, 38400]);
    expect(plan.items[19].draw).toEqual({ x: 0, y: 36480, width: 1080, height: 1920 });
    expect(suggestedScale(plan, defaults, desktopImageLimits)).toBe(100);
    const webp = { ...defaults, format: 'webp' as const };
    const scale = suggestedScale(plan, webp, desktopImageLimits);
    expect(layout(shots, { ...webp, scale }).height).toBeLessThanOrEqual(16383);
  });

  it('matches the smaller dimension without stretching, and aligns unscaled photos within the strip', () => {
    const input = [photo('1', 300, 200), photo('2', 100, 100)];
    const vertical = layout(input, { ...defaults, gap: 7, padding: 5 });
    expect([vertical.width, vertical.height]).toEqual([110, 184]);
    expect(vertical.items[0].draw).toEqual({ x: 5, y: 5, width: 100, height: 67 });
    const horizontal = { ...defaults, layout: 'horizontal' as const, align: 'end' as const };
    expect(layout(input, horizontal).width).toBe(250);
    expect(layout(input, { ...horizontal, sizing: 'limit', target: 150 }).items[1].draw.y).toBe(50);
    expect(layout(input, { ...horizontal, sizing: 'original' }).items[1].draw.y).toBe(100);
    expect(layout(input, { ...horizontal, sizing: 'largest' }).width).toBe(500);
    expect(layout(input, { ...horizontal, sizing: 'target', target: 400 }).width).toBe(1000);
  });

  it('keeps both seam edges attached to the source through rotation and cover reframing', () => {
    const a = trim(shots[0], 'bottom', 72), b = trim(shots[1], 'top', 50);
    const plan = layout([a, b], defaults);
    expect(plan.height).toBe(3840 - 122);
    expect(plan.items[1].sample.y).toBe(50);
    const rotated = rotatePhoto(b, 1);
    expect(rotatePhoto(rotated, -1)).toEqual(b);
    expect(layout([rotated], defaults).items[0].sample).toEqual(b.crop);
    expect(trim(rotated, 'left', 9999).crop.width).toBe(1);
    const zoomed = { ...rotated, focus: { x: 1, y: 0, zoom: 2 } };
    const [item] = layout([zoomed], { ...defaults, layout: 'grid', fit: 'cover', ratio: '1:1' }).items;
    expect(item.sample).toEqual({ x: 0, y: 50, width: 540, height: 540 });
    expect(item.draw).toEqual(item.cell);
  });

  it('uses shared rounded grid boundaries at fractional export scales and aligns a partial final row', () => {
    const grid = layout(shots.slice(0, 8), { ...defaults, layout: 'grid', ratio: '1:1', columns: 3,
      width: 1001, padding: 4, scale: 63, align: 'end' });
    const [a, b, c] = grid.items.map(p => p.cell);
    expect(a.x + a.width).toBe(b.x);
    expect(b.x + b.width).toBe(c.x);
    expect(a.y + a.height).toBe(grid.items[3].cell.y);
    const last = grid.items[7].cell;
    expect(last.x + last.width).toBe(c.x + c.width);
    expect(grid.items[0].sample).toEqual(shots[0].crop);
    expect(grid.items[0].draw.width).toBeLessThan(a.width);
  });

  it('tiles each mirrored or rotated template exactly once, without cutting gaps through merged cells', () => {
    const shapes = new Set<string>();
    for (const v of templates) {
      const input = shots.slice(0, v.cells.length);
      const settings = { ...defaults, layout: 'layouts' as const, template: v.id, width: 997 };
      const { items, width, height } = layout(input, settings);
      expect(items.map(p => p.id)).toEqual(input.map(p => p.id));
      expect(items.reduce((n, { cell }) => n + cell.width * cell.height, 0)).toBe(width * height);
      const shape = items.map(p => JSON.stringify(p.cell)).sort().join();
      expect(shapes.has(shape)).toBe(false);
      shapes.add(shape);
      for (const gap of [0, 7]) {
        const cells = layout(input, { ...settings, gap }).items.map(i => i.cell);
        cells.forEach((c, i) => {
          expect(c.x >= 0 && c.y >= 0 && c.x + c.width <= width && c.y + c.height <= height).toBe(true);
          expect(cells.slice(i + 1).some(b => intersects(c, b))).toBe(false);
        });
      }
    }
    const config = { ...defaults, layout: 'layouts' as const, gap: 6, width: 900 };
    expect(layout(shots.slice(0, 3), config).items[0].cell).toEqual({ x: 0, y: 0, width: 598, height: 900 });
    for (let count = 2; count <= 9; count++) expect(forCount(config, count).layout).toBe('layouts');
    expect(forCount(config, 10).layout).toBe('grid');
    expect(layout(shots, config).items).toHaveLength(shots.length);
  });

  it('fills justified rows in order, retaining a small centered final portrait', () => {
    const input = [photo('a', 200, 100), photo('b', 50, 100), photo('c', 50, 100)];
    const plan = layout(input, { ...defaults, layout: 'justified', width: 260, rowHeight: 100, gap: 10 });
    expect(plan.items.map(p => p.draw)).toEqual([
      { x: 0, y: 0, width: 200, height: 100 }, { x: 210, y: 0, width: 50, height: 100 },
      { x: 105, y: 110, width: 50, height: 100 },
    ]);
  });
});

describe('cover framing', () => {
  const cell = { x: 360, y: 30, width: 360, height: 360 };
  const origin = { x: 0, y: 0 };
  const wide = photo('B', 1920, 1080), square = photo('D', 900, 900);
  const sample = (p: Photo) => place(p, cell, 'cover', 0).sample;

  it('reaches either edge at base zoom and responds immediately to reverse motion', () => {
    for (const axis of ['x', 'y'] as const) {
      const p = axis === 'x' ? wide : shots[0];
      const drag = (p: Photo, pixels: number) => ({
        ...p, focus: reframe(p, cell, 1, origin, { x: pixels, y: pixels }),
      });
      const first = drag(p, 500), last = drag(first, -500);
      expect(sample(first)).toEqual({ x: 0, y: 0, width: 1080, height: 1080 });
      expect(sample(last)[axis]).toBe(840);
      expect(sample(drag(last, 10))[axis]).toBeCloseTo(810);
    }
    expect(reframe(square, cell, 1, origin, cell)).toEqual(centered);
  });

  it('anchors zoom at the pointer, the cell center or a moving pinch midpoint', () => {
    const anchor = { x: cell.x + 72, y: cell.y + 90 };
    const zoomed = { ...wide, focus: reframe(wide, cell, 2, anchor) };
    const before = sample(wide), after = sample(zoomed);
    expect(after.x + after.width * .2).toBeCloseTo(before.x + before.width * .2);
    expect(after.y + after.height * .25).toBeCloseTo(before.y + before.height * .25);
    const pinched = sample({ ...wide, focus: reframe(wide, cell, 2, anchor, { ...anchor, x: anchor.x + 10 }) });
    expect(pinched.x).toBeCloseTo(after.x - 15);
    const closer = sample({ ...zoomed, focus: reframe(zoomed, cell, 3) });
    expect(closer.x + closer.width / 2).toBeCloseTo(after.x + after.width / 2);
    expect(closer.y + closer.height / 2).toBeCloseTo(after.y + after.height / 2);
    expect(reframe(zoomed, cell, .1, anchor)).toEqual(centered);
  });

  it('samples all nine positions at 200% without leaking framing into contain', () => {
    for (const x of [0, .5, 1]) for (const y of [0, .5, 1]) {
      const p = { ...square, focus: { x, y, zoom: 2 } };
      expect(sample(p)).toEqual({ x: 450 * x, y: 450 * y, width: 450, height: 450 });
      expect(place(p, cell, 'contain', 0).sample).toEqual(square.crop);
    }
  });

  it('drags along the rotated crop and preserves the same source through a template switch', () => {
    const p = rotatePhoto(trim(wide, 'left', 120), 1);
    const moved = { ...p, focus: reframe(p, cell, 1, origin, { x: 0, y: -240 }) };
    expect(sample(moved)).toEqual({ x: 840, y: 0, width: 1080, height: 1080 });
    const collage = layout([moved, square], { ...defaults, layout: 'layouts', width: 900 });
    const item = collage.items[0];
    expect(item.sample.x + item.sample.width).toBeCloseTo(1920);
    expect(coverFrame(moved, item.cell).bounds.height).toBeGreaterThan(item.cell.height);
    expect(place(moved, cell, 'natural', 0).sample.x).toBe(120);
  });
});

describe('canvas placement', () => {
  const five = Array.from('ABCDE', id => photo(id, 200, 100));
  const names = (items: Photo[]) => items.map(p => p.id).join('');

  it('resolves strip midpoints in source order and ignores no-op, gutter and padding drops', () => {
    for (const kind of ['vertical', 'horizontal'] as const) {
      const plan = layout(five, { ...defaults, layout: kind, padding: 12, gap: 8 });
      const at = (from: number, i: number, fraction: number) => {
        const c = plan.items[i].cell;
        return dropTarget(plan, kind, from, {
          x: c.x + (kind === 'vertical' ? 1 : fraction * c.width),
          y: c.y + (kind === 'vertical' ? fraction * c.height : 1),
        });
      };
      const before = at(3, 1, .49)!;
      expect(names(movePhoto(five, 3, before.to, before.swap))).toBe('ADBCE');
      const after = at(0, 4, .5)!;
      expect(names(movePhoto(five, 0, after.to, after.swap))).toBe('BCDEA');
      expect(at(2, 2, .1)).toBeUndefined();
      expect(at(2, 1, .8)).toBeUndefined();
      expect(at(2, 3, .2)).toBeUndefined();
      expect(at(2, 0, -.02)).toBeUndefined();
      expect(at(2, 0, 1.02)).toBeUndefined();
    }
  });

  it('marks the actual row end or next row start for the same justified insertion', () => {
    const photos = [five[0], photo('B', 50, 100), five[2], photo('D', 50, 100), five[4]];
    const plan = layout(photos, { ...defaults, layout: 'justified', width: 260, rowHeight: 100, gap: 10 });
    const end = dropTarget(plan, 'justified', 4, { x: 251, y: 55 })!;
    const start = dropTarget(plan, 'justified', 4, { x: 10, y: 115 })!;
    expect(end.marker).toEqual({ x: 260, y: 0, width: 0, height: 100 });
    expect(start.marker).toEqual({ x: 0, y: 110, width: 0, height: 100 });
    expect(start.to).toBe(end.to);
    expect(names(movePhoto(photos, 4, end.to, end.swap))).toBe('ABECD');
  });

  it('hits letterboxing and swaps only the two original materials, including their crop and focus', () => {
    const source = five.with(3, { ...rotatePhoto(trim(five[3], 'right', 16), 1), focus: { x: .2, y: .8, zoom: 2 } });
    const grid = { ...defaults, layout: 'grid' as const, columns: 3, ratio: '1:1', padding: 6 };
    const collage = { ...grid, layout: 'layouts' as const };
    expect(fitFor(grid)).toBe('contain');
    expect(fitFor(collage)).toBe('cover');
    const plan = layout(source, grid);
    expect(plan.items[0].draw.y).toBeGreaterThan(7);
    expect(cellAt(plan, { x: 7, y: 7 })).toBe(0);
    expect(dropTarget(plan, 'grid', 3, { x: 7, y: 111 })).toBeUndefined();
    for (const s of [grid, collage]) {
      const before = layout(source, s);
      const drop = dropTarget(before, s.layout, 3, { x: 7, y: 7 })!;
      expect(drop.marker).toEqual(before.items[0].cell);
      const result = movePhoto(source, 3, drop.to, drop.swap);
      expect(names(result)).toBe('DBCAE');
      expect(result[0]).toBe(source[3]);
      expect(result[3]).toBe(source[0]);
      expect(layout(result, s).items.map(i => i.cell)).toEqual(before.items.map(i => i.cell));
      expect(names(source)).toBe('ABCDE');
    }
  });
});

it('shares previews through sorting, grouped adjustments and undo, then releases unreachable resources', () => {
  const history = new History(desktopImageLimits);
  const photos = ['10', '2', '1'].map((id, importIndex) => ({
    ...photo(id), file: new File([''], id + '.png'), importIndex, preview: { width: 160 },
  } as Material));
  const ordered = sorted(photos, 'ascending');
  expect(ordered.map(p => p.id)).toEqual(['1', '2', '10']);
  expect(sorted(ordered, 'importOrder')).toEqual(photos);
  history.commit({ photos, settings: defaults });
  for (let gap = 1; gap <= 20; gap++) history.commit({ photos, settings: { ...defaults, gap } }, 'gap');
  expect(history.step('undo').settings.gap).toBe(0);
  expect(history.step('redo').settings.gap).toBe(20);
  history.commit({ photos: [], settings: defaults });
  expect(history.step('undo').photos[0].preview.width).toBe(160);
  for (let i = 0; i < 42; i++) history.commit({ photos: [], settings: defaults });
  expect(photos[0].preview.width).toBe(0);
});
