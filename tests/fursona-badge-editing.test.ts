import { describe, expect, it } from 'vitest';
import { encodeBadgeQr, faceLayout, faceText, positionArtwork } from '../src/tools/fursona-badge-workshop/artwork';
import { badgePhysical, imageComposition, initialBadge, type BadgeDocument } from '../src/tools/fursona-badge-workshop/badge-document';
import { badgeHistory, historyLimit, initialHistory, referencedBadgeImages } from '../src/tools/fursona-badge-workshop/badge-history';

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
      const physical = badgePhysical('art', orientation);
      const regular = faceLayout(physical, face, link);
      expect(regular.qrBox?.width).toBeGreaterThan(0);
      const full = faceLayout(physical, { ...face, imageComposition: imageComposition('full') }, link);
      expect(full).toEqual({ image: { x: 0, y: 0, width: physical.width, height: physical.height } });
    }
  });
});
