import { describe, expect, it, vi } from 'vitest';
import { unzipSync } from 'fflate';
import { zipBlob } from '../src/tools/archive/stream-zip';
import { avatarAppearance, avatarFilename, avatarImageRect, constrainFraming, coverScale, drawAvatar, initialFraming, initialStyle } from '../src/tools/avatar-cropper/avatar';
import { sourceFilenameStem } from '../src/tools/file-naming';
import { getAvailableTools } from '../src/tools/registry';

describe('avatar cropper', () => {
  it('keeps a cover crop and its zoom independent of the output size', () => {
    expect(avatarImageRect({ width: 1600, height: 800 }, initialFraming))
      .toEqual({ x: -1, y: -.5, width: 2, height: 1 });
    expect(avatarImageRect({ width: 800, height: 1600 }, { ...initialFraming, scale: 2 }))
      .toEqual({ x: -1, y: -2, width: 2, height: 4 });
    expect(coverScale(45)).toBeCloseTo(Math.SQRT2);
  });

  it.each([
    { width: 1600, height: 800, angle: 0, scale: .5 },
    { width: 800, height: 1600, angle: 90, scale: 1 },
    { width: 800, height: 800, angle: 45, scale: 1 },
    { width: 1200, height: 800, angle: 23, scale: 1.7 },
    { width: 800, height: 1200, angle: -61, scale: 2 },
  ])('covers all four square corners at $angle° for $width × $height', ({ width, height, angle, scale }) => {
    const source = { width, height };
    const framing = constrainFraming(source, { ...initialFraming, angle, x: 3, y: -2, scale, flipX: true });
    const image = avatarImageRect(source, framing);
    const cos = Math.cos(angle * Math.PI / 180);
    const sin = Math.sin(angle * Math.PI / 180);
    for (const [x, y] of [[-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5]]) {
      const dx = x - framing.x;
      const dy = y - framing.y;
      expect(Math.abs(dx * cos + dy * sin)).toBeLessThanOrEqual(image.width / 2 + 1e-12);
      expect(Math.abs(-dx * sin + dy * cos)).toBeLessThanOrEqual(image.height / 2 + 1e-12);
    }
  });

  it('preserves a legal center, or projects it onto the nearest legal edge when switching to Cover', () => {
    const source = { width: 2000, height: 1000 };
    const draft = { ...initialFraming, composition: 'padding' as const, x: .8, y: -.2, scale: .5 };
    expect(constrainFraming(source, draft)).toEqual(draft);
    expect(constrainFraming(source, { ...draft, composition: 'cover' }))
      .toMatchObject({ scale: 1, x: .5, y: 0 });
    expect(constrainFraming(source, { ...initialFraming, x: .22, y: 0 })).toEqual({ ...initialFraming, x: .22 });

    const diagonal = constrainFraming(source, { ...initialFraming, angle: 45, x: 1, y: 0 });
    expect(diagonal.scale).toBeCloseTo(Math.SQRT2);
    expect(diagonal.x).toBeCloseTo(.5);
    expect(diagonal.y).toBeCloseTo(.5);
  });

  it('uses the same relative geometry, corner radius and border at preview and export sizes', () => {
    const source = { width: 400, height: 300 } as ImageBitmap;
    const settings = { ...initialStyle, shape: 'rounded' as const, border: true };
    const framing = { ...initialFraming, x: .2, y: -.1, flipY: true };
    for (const size of [24, 512]) {
      const context = {
        save: vi.fn(), restore: vi.fn(), setTransform: vi.fn(), clearRect: vi.fn(), fillRect: vi.fn(), beginPath: vi.fn(),
        roundRect: vi.fn(), translate: vi.fn(), rotate: vi.fn(), scale: vi.fn(), drawImage: vi.fn(), stroke: vi.fn(), fill: vi.fn(),
      };
      drawAvatar(context as unknown as CanvasRenderingContext2D, source, framing, avatarAppearance(settings), size);
      expect(context.setTransform).toHaveBeenCalledWith(size, 0, 0, size, 0, 0);
      expect(context.roundRect).toHaveBeenCalledWith(0, 0, 1, 1, .2);
      expect(context.fillRect).not.toHaveBeenCalled();
      expect(context.translate).toHaveBeenCalledWith(.7, .4);
      expect(context.scale).toHaveBeenCalledWith(1, -1);
      expect(context.stroke).toHaveBeenCalledOnce();
      expect(context.drawImage.mock.invocationCallOrder[0]).toBeLessThan(context.stroke.mock.invocationCallOrder[0]);
      expect(context.stroke.mock.invocationCallOrder[0]).toBeLessThan(context.fill.mock.invocationCallOrder[0]);
    }
  });

  it('ignores inactive appearance settings while accounting for the JPEG matte', () => {
    const png = avatarAppearance(initialStyle);
    expect(avatarAppearance({
      ...initialStyle, format: 'webp', quality: 40, rounding: 45, borderColor: '#FF0000', borderWidth: 20, background: '#FF00FF',
    })).toEqual(png);
    expect(avatarAppearance({ ...initialStyle, format: 'jpeg' })).toEqual({ ...png, matte: initialStyle.background });
  });

  it('names individual files and package entries without inheriting path characters', () => {
    expect(avatarFilename('avatar', 'circle', 512, 'png')).toBe('avatar-circle-512.png');
    expect(avatarFilename(sourceFilenameStem('浴火/狼.jpg', 120), 'rounded', 184, 'jpeg')).toBe('浴火-狼-rounded-184.jpg');
  });

  it.each(['cn', 'global'] as const)('registers the draft in %s development only', region => {
    expect(getAvailableTools(region, true).find(tool => tool.id === 'avatar-cropper')).toMatchObject({
      status: 'draft', copy: { en: { title: 'Avatar Cropper' }, zh: { title: '头像裁剪' } },
    });
    expect(getAvailableTools(region, false).some(tool => tool.id === 'avatar-cropper')).toBe(false);
  });
});

describe('avatar pack directories', () => {
  const blob = new Blob(['avatar']);
  const options = { signal: new AbortController().signal, maxBytes: 8192 };
  it('accepts unique, safe directory entries when requested', async () => {
    const name = 'circle/image-circle-64.png';
    const bytes = await zipBlob([{ name, blob: async () => blob }], { ...options, allowDirectories: true });
    expect(new TextDecoder().decode(unzipSync(new Uint8Array(await bytes.arrayBuffer()))[name])).toBe('avatar');
    await expect(zipBlob([{ name, blob }], options)).rejects.toMatchObject({ code: 'failed' });
  });
  it.each(['/circle/avatar.png', 'circle/../avatar.png', 'circle//avatar.png', 'circle\\avatar.png'])('rejects unsafe pack path %s', async name => {
    await expect(zipBlob([{ name, blob }], { ...options, allowDirectories: true })).rejects.toMatchObject({ code: 'failed' });
  });
});
