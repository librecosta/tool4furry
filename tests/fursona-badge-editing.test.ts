import { describe, expect, it } from 'vitest';
import { encodeBadgeQr, faceLayout, faceText, positionArtwork, type Rect } from '../src/tools/fursona-badge-workshop/artwork';
import {
  badgePhysical, badgeTemplates, badgeThemes, imageComposition, initialBadge, placeBadgeImage, type BadgeDocument, type BadgeFace,
} from '../src/tools/fursona-badge-workshop/badge-document';
import { badgeHistory, historyLimit, initialHistory, referencedBadgeImages } from '../src/tools/fursona-badge-workshop/badge-history';
import { badgeSurface } from '../src/tools/fursona-badge-workshop/badge-outline';
import { faceDefinition, faceQrContent } from '../src/tools/fursona-badge-workshop/badge-template-layout';

const photo = { id: 'photo', name: 'character.png' };
const replacement = { id: 'replacement', name: 'new.png' };
const scenery = { id: 'scenery', name: 'background.png' };
const logo = { id: 'logo', name: 'logo.png' };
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

  it('keeps art, logo and background assets until reset and replacement steps are no longer reachable', () => {
    let state = badgeHistory(initialHistory, {
      type: 'edit', update: d => ({ ...d, front: { ...d.front, image: photo, backgroundImage: scenery, logo } }),
    });
    state = badgeHistory(state, { type: 'edit', update: d => ({ ...d, front: { ...d.front, image: replacement } }) });
    state = badgeHistory(state, { type: 'reset' });
    expect(state.present).toBe(initialBadge);
    expect(referencedBadgeImages(state)).toEqual(new Set(['photo', 'replacement', 'scenery', 'logo']));
    state = badgeHistory(state, { type: 'undo' });
    expect(state.present.front).toMatchObject({ image: replacement, backgroundImage: scenery, logo });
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

  it('fills a full artwork frame and hides all template fields and codes', () => {
    expect(encodeBadgeQr('https://example.org/kiri')?.size).toBeGreaterThanOrEqual(21);
    expect(encodeBadgeQr('  ')).toBeUndefined();
    for (const orientation of ['portrait', 'landscape'] as const) {
      const physical = badgeSurface(badgePhysical('art', orientation));
      const face: BadgeFace = { ...initialBadge.back, template: 'dual-qr', image: photo, logo,
        content: { qr1: 'https://example.org', qr2: 'Contact Kiri', qr1Title: 'Portfolio' } };
      expect(faceText(physical, face, 'back').map(line => line.value)).toEqual(['Portfolio']);
      const full = placeBadgeImage(face, 'full');
      expect(faceLayout(physical, full)).toEqual({ artwork: true, image: { x: 0, y: 0, width: physical.width, height: physical.height } });
      expect(faceText(physical, full, 'back')).toHaveLength(0);
      expect(faceQrContent(full, false, 'qr1')).toBe('');
      expect(faceQrContent(full, false, 'qr2')).toBe('');
    }
  });

  it('gives seven distinct fixed layouts to both orientations and uses the same fields as the editor', () => {
    const content = {
      name: 'Kiri', species: 'Fox', subtitle: 'Forest courier', shortLabel: 'Runner', description: 'Trail runner',
      qr1: 'https://example.org', qr2: 'An independent code', qrNote: 'Scan to say hello',
      qr1Title: 'Portfolio', qr2Title: 'Contact', cardNumber: '013', social1: '@kiri', social2: 'example.org/kiri',
    };
    for (const orientation of ['portrait', 'landscape'] as const) {
      for (const edges of [{ short: 30, long: 30 }, { short: 30, long: 250 }, { short: 76.2, long: 101.6 }]) {
        const physical = badgeSurface(badgePhysical('custom', orientation, undefined, edges));
        const distinct = new Set();
        for (const template of badgeTemplates) {
          const face: BadgeFace = { ...initialBadge.front, template, image: photo, logo, content };
          const definition = faceDefinition(face, false);
          const layout = faceLayout(physical, face);
          const { image, logo: logoBox, text, codes } = layout;
          expect(layout).toEqual(faceLayout(physical, { ...face, content: {} }));
          expect(faceText(physical, { ...face, content: {} }, 'front')).toHaveLength(0);
          expect(new Set([
            ...(image ? ['image'] : []), ...(logoBox ? ['logo'] : []),
            ...Object.keys(codes ?? {}), ...(text ?? []).map(slot => slot.field),
          ])).toEqual(new Set(definition.fields));
          distinct.add(JSON.stringify([image, logoBox, codes, text?.map(slot => slot.box)]));
          const boxes = [image, logoBox, ...Object.values(codes ?? {}), ...(text ?? []).map(slot => slot.box)]
            .filter((box): box is Rect => !!box);
          for (const [index, box] of boxes.entries()) {
            expect(box.x).toBeGreaterThanOrEqual(0);
            expect(box.y).toBeGreaterThanOrEqual(0);
            expect(box.width).toBeGreaterThan(0);
            expect(box.height).toBeGreaterThan(0);
            expect(box.x + box.width).toBeLessThanOrEqual(physical.width + 0.0001);
            expect(box.y + box.height).toBeLessThanOrEqual(physical.height + 0.0001);
            for (const other of boxes.slice(index + 1)) {
              const overlapX = Math.min(box.x + box.width, other.x + other.width) - Math.max(box.x, other.x);
              const overlapY = Math.min(box.y + box.height, other.y + other.height) - Math.max(box.y, other.y);
              expect(Math.min(overlapX, overlapY)).toBeLessThanOrEqual(0.0001);
            }
          }
          for (const box of Object.values(codes ?? {})) {
            expect(box.y).toBeGreaterThan(physical.hole.topInset + physical.hole.radius);
          }
          if (template === 'dual-qr') {
            expect(codes!.qr1!.width).toBeCloseTo(codes!.qr2!.width);
            const axis = orientation === 'portrait' ? 'y' : 'x';
            expect(codes!.qr1![axis]).toBeLessThan(codes!.qr2![axis]);
          }
        }
        expect(distinct.size).toBe(badgeTemplates.length);
      }
    }
  });

  it('restores both image framings when toggling full artwork', () => {
    const face = { ...initialBadge.front, image: photo, template: 'portrait' as const, ...badgeThemes.lavender,
      imageComposition: { ...imageComposition(), offsetX: 0.2, scale: 1.4 } };
    const full = placeBadgeImage(face, 'full');
    expect(full.imageComposition).toEqual(imageComposition('full'));
    const customized = { ...full, imageComposition: { ...full.imageComposition, offsetY: 0.35 } };
    const returned = placeBadgeImage(customized, 'character');
    expect(returned).toMatchObject(face);
    expect(placeBadgeImage(returned, 'full')).toEqual(customized);
  });
});
