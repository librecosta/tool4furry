import { describe, expect, it, vi } from 'vitest';
import { unzipSync } from 'fflate';
import { zipBlob } from '../src/tools/archive/stream-zip';
import { avatarFilename, avatarImageRect, drawAvatar, fitFraming, initialFraming, initialStyle } from '../src/tools/avatar-cropper/avatar';
import { sourceFilenameStem } from '../src/tools/file-naming';
import { getAvailableTools } from '../src/tools/registry';

describe('avatar cropper', () => {
  it('keeps a cover crop and its zoom independent of the output size', () => {
    expect(avatarImageRect({ width: 1600, height: 800 }, initialFraming))
      .toEqual({ x: -1, y: -.5, width: 2, height: 1 });
    expect(avatarImageRect({ width: 800, height: 1600 }, { ...initialFraming, scale: 2 }))
      .toEqual({ x: -1, y: -2, width: 2, height: 4 });
    expect(fitFraming(45).scale).toBeCloseTo(Math.SQRT2);
  });

  it('uses the same relative geometry, corner radius and border at preview and export sizes', () => {
    const source = { width: 400, height: 300 } as ImageBitmap;
    const settings = { ...initialStyle, shape: 'rounded' as const, border: true };
    const framing = { ...initialFraming, x: .2, y: -.1, flipY: true };
    for (const size of [24, 512]) {
      const context = {
        save: vi.fn(), restore: vi.fn(), setTransform: vi.fn(), clearRect: vi.fn(), fillRect: vi.fn(), beginPath: vi.fn(),
        roundRect: vi.fn(), clip: vi.fn(), translate: vi.fn(), rotate: vi.fn(), scale: vi.fn(), drawImage: vi.fn(), stroke: vi.fn(),
      };
      drawAvatar(context as unknown as CanvasRenderingContext2D, source, framing, settings, size);
      expect(context.setTransform).toHaveBeenCalledWith(size, 0, 0, size, 0, 0);
      expect(context.roundRect).toHaveBeenCalledWith(0, 0, 1, 1, .2);
      expect(context.fillRect).not.toHaveBeenCalled();
      expect(context.translate).toHaveBeenCalledWith(.7, .4);
      expect(context.scale).toHaveBeenCalledWith(1, -1);
      expect(context.stroke).toHaveBeenCalledOnce();
    }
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
