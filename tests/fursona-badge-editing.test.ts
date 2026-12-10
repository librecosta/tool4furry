import { describe, expect, it } from 'vitest';
import { encodeBadgeQr, faceLayout, faceText, positionArtwork, type Rect } from '../src/tools/fursona-badge-workshop/artwork';
import {
  badgePhysical, badgeTemplates, badgeThemes, imageComposition, initialBadge, placeBadgeImage, type BadgeDocument,
} from '../src/tools/fursona-badge-workshop/badge-document';
import { badgeHistory, historyLimit, initialHistory, referencedBadgeImages } from '../src/tools/fursona-badge-workshop/badge-history';
import { badgeSurface } from '../src/tools/fursona-badge-workshop/badge-outline';

const photo = { id: 'photo', name: 'character.png' };
const replacement = { id: 'replacement', name: 'new.png' };
const scenery = { id: 'scenery', name: 'background.png' };
const changeFront = (current: BadgeDocument, color: string): BadgeDocument =>
  ({ ...current, front: { ...current.front, background: color } });

describe('badge editing history', () => {
  it('commits a gesture once and restores its entire starting value', () => {
    const start = badgeHistory(initialHistory, { type: 'edit', update: d => changeFront(d, '#000000') });
    const apply = (color: string) => ({ type: 'preview', key: 'front-background', update: (d: BadgeDocument) => changeFront(d, color) } as const);
    let state = badgeHistory(start, apply('#aabbcc'));
    state = badgeHistory(state, apply('#555555'));
    expect(state.past).toHaveLength(1);
    state = badgeHistory(state, { type: 'commit', key: 'front-background' });
    expect(state.past).toHaveLength(2);
    state = badgeHistory(state, { type: 'undo' });
    expect(state.present).toBe(start.present);
    expect(state.future[0].front.background).toBe('#555555');
    const canceled = badgeHistory(badgeHistory(state, apply('#123456')), { type: 'cancel', key: 'front-background' });
    expect(canceled.present).toBe(state.present);
    expect(canceled.future).toBe(state.future);
    state = badgeHistory(badgeHistory(state, apply('#000000')), { type: 'commit', key: 'front-background' });
    expect(state.future).toHaveLength(1);
  });

  it('keeps assets from both slots until reset and replacement steps are no longer reachable', () => {
    let state = badgeHistory(initialHistory, {
      type: 'edit', update: d => ({ ...d, front: { ...d.front, image: photo, backgroundImage: scenery } }),
    });
    state = badgeHistory(state, { type: 'edit', update: d => ({ ...d, front: { ...d.front, image: replacement } }) });
    state = badgeHistory(state, { type: 'reset' });
    expect(state.present).toBe(initialBadge);
    expect(referencedBadgeImages(state)).toEqual(new Set(['photo', 'replacement', 'scenery']));
    state = badgeHistory(state, { type: 'undo' });
    expect(state.present.front).toMatchObject({ image: replacement, backgroundImage: scenery });
    state = badgeHistory(state, { type: 'undo' });
    expect(state.present.front.image).toBe(photo);
    expect(referencedBadgeImages(state).has('replacement')).toBe(true);
    state = badgeHistory(state, { type: 'edit', update: d => ({ ...d, finish: 'matte' }) });
    expect(referencedBadgeImages(state).has('replacement')).toBe(false);
    state = badgeHistory(state, { type: 'reset' });
    for (let i = 0; i < historyLimit; i++) {
      state = badgeHistory(state, { type: 'edit', update: d => changeFront(d, `#${String(i).padStart(6, '0')}`) });
    }
    expect(state.past).toHaveLength(historyLimit);
    expect(referencedBadgeImages(state).size).toBe(0);
  });

  it('retains both pattern references through reuse, replacement, removal and undo', () => {
    let state = badgeHistory(initialHistory, { type: 'edit', update: d => ({
      ...d, lanyard: { ...d.lanyard, outer: { ...d.lanyard.outer, image: photo }, inner: { ...d.lanyard.inner, image: photo } },
    }) });
    state = badgeHistory(state, { type: 'edit', update: d => ({
      ...d, lanyard: { ...d.lanyard, reuseOuter: true, outer: { ...d.lanyard.outer, image: replacement } },
    }) });
    state = badgeHistory(state, { type: 'edit', update: d => ({
      ...d, lanyard: { ...d.lanyard, inner: { ...d.lanyard.inner, image: undefined } },
    }) });
    expect(referencedBadgeImages(state)).toEqual(new Set(['photo', 'replacement']));
    state = badgeHistory(state, { type: 'undo' });
    expect(state.present.lanyard.inner.image).toBe(photo);
    state = badgeHistory(state, { type: 'undo' });
    expect(state.present.lanyard.outer.image).toBe(photo);
    expect(state.present.lanyard.reuseOuter).toBe(false);
    state = badgeHistory(state, { type: 'reset' });
    expect(referencedBadgeImages(state)).toEqual(new Set(['photo']));
  });
});

describe('badge artwork layout', () => {
  it('stores image displacement relative to its frame and scales both dimensions together', () => {
    const input = { width: 600, height: 300 };
    const composition = { ...imageComposition(), scale: 1.5, offsetX: 0.25, offsetY: -0.125 };
    const placed = positionArtwork(input, { x: 5, y: 10, width: 80, height: 40 }, composition);
    expect(placed).toEqual({ x: 5, y: -5, width: 120, height: 60 });
    expect(positionArtwork(input, { x: 10, y: 20, width: 160, height: 80 }, composition))
      .toEqual({ x: 10, y: -10, width: 240, height: 120 });
  });

  it('fills a full artwork frame in either orientation and lays out structured information separately', () => {
    const face = { ...initialBadge.front, image: photo, info: { ...initialBadge.front.info, name: 'Kiri', species: 'Fox' } };
    expect(faceText(face.info).map(line => line.value)).toEqual(['Kiri', 'Fox']);
    const link = encodeBadgeQr('https://example.org/kiri');
    expect(link?.size).toBeGreaterThanOrEqual(21);
    expect(encodeBadgeQr('  ')).toBeUndefined();
    for (const orientation of ['portrait', 'landscape'] as const) {
      const physical = badgeSurface(badgePhysical('art', orientation));
      const regular = faceLayout(physical, face, link);
      expect(regular.qrBox?.width).toBeGreaterThan(0);
      const full = faceLayout(physical, { ...face, imageComposition: imageComposition('full') }, link);
      expect(full).toEqual({ image: { x: 0, y: 0, width: physical.width, height: physical.height } });
    }
  });

  it('packs each template without collisions or empty slots at supported sizes and orientations', () => {
    const link = encodeBadgeQr('https://example.org/kiri');
    const info = { name: 'Kiri', species: 'Fox', pronouns: 'she/her', description: 'Trail runner', social: '@kiri', qrLink: '' };
    const blank = initialBadge.front.info;
    for (const orientation of ['portrait', 'landscape'] as const) {
      for (const edges of [{ short: 30, long: 30 }, { short: 30, long: 250 }, { short: 76.2, long: 101.6 }]) {
        const physical = badgeSurface(badgePhysical('custom', orientation, undefined, edges));
        const distinct = new Set();
        for (const template of badgeTemplates) {
          for (const image of [undefined, photo]) {
            for (const content of [blank, { ...blank, name: info.name }, { ...blank, description: info.description }, info]) {
              for (const qr of [undefined, link]) {
                const layout = faceLayout(physical, { ...initialBadge.front, template, image, info: content }, qr);
                const { image: frame, info: identity, details, qrBox } = layout;
                if (image && qr && content === info) distinct.add(JSON.stringify([frame, identity, details, qrBox]));
                const boxes = [frame, identity, details, qrBox].filter((box): box is Rect => !!box);
                expect(!!frame).toBe(!!image);
                expect(!!qrBox).toBe(!!qr);
                expect(!!(identity || details)).toBe(content !== blank);
                for (const [index, box] of boxes.entries()) {
                  expect(box.x).toBeGreaterThan(0);
                  expect(box.y).toBeGreaterThan(physical.hole.topInset + physical.hole.radius);
                  expect(box.width).toBeGreaterThan(0);
                  expect(box.height).toBeGreaterThan(0);
                  expect(box.x + box.width).toBeLessThan(physical.width);
                  expect(box.y + box.height).toBeLessThan(physical.height);
                  for (const other of boxes.slice(index + 1)) {
                    const overlapX = Math.min(box.x + box.width, other.x + other.width) - Math.max(box.x, other.x);
                    const overlapY = Math.min(box.y + box.height, other.y + other.height) - Math.max(box.y, other.y);
                    expect(Math.min(overlapX, overlapY)).toBeLessThanOrEqual(0);
                  }
                }
              }
            }
          }
        }
        expect(distinct.size).toBe(badgeTemplates.length);
      }
    }
  });

  it('restores both image framings when toggling full artwork', () => {
    const face = { ...initialBadge.front, image: photo, template: 'showcase' as const, ...badgeThemes.ocean,
      imageComposition: { ...imageComposition(), offsetX: 0.2, scale: 1.4 } };
    const full = placeBadgeImage(face, 'full');
    expect(full.imageComposition).toEqual(imageComposition('full'));
    const customized = { ...full, imageComposition: { ...full.imageComposition, offsetY: 0.35 } };
    const returned = placeBadgeImage(customized, 'character');
    expect(returned).toMatchObject(face);
    expect(placeBadgeImage(returned, 'full')).toEqual(customized);
  });
});
