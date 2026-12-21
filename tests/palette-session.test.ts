// @vitest-environment jsdom
import { beforeEach, expect, it, vi } from 'vitest';
import { PaletteSession } from '../src/tools/palette-extractor/session';
import { mobileImageLimits } from '../src/tools/image/limits';
import {
  readImageSource,
  decodeChecked,
  toBlob,
} from '../src/tools/image/browser-codec';
import { renderPalette } from '../src/tools/palette-extractor/render';

vi.mock('../src/tools/image/browser-codec', () => ({
  readImageSource: vi.fn(),
  decodeChecked: vi.fn(),
  toBlob: vi.fn(),
}));
vi.mock('../src/tools/palette-extractor/palette', async (original) => ({
  ...(await original<
    typeof import('../src/tools/palette-extractor/palette')
  >()),
  candidates: () => [
    { hex: '#FFFFFF', l: 1, c: 0, a: 0, b: 0, population: 0.6 },
    { hex: '#000000', l: 0, c: 0, a: 0, b: 0, population: 0.4 },
  ],
}));
vi.mock('../src/tools/palette-extractor/render', () => ({
  renderPalette: vi.fn(),
}));
const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
const deferred = <T>() => {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((r) => {
    resolve = r;
  });
  return { promise, resolve };
};
beforeEach(() => {
  vi.mocked(readImageSource).mockResolvedValue({
    width: 20,
    height: 10,
    info: { format: 'png', width: 20, height: 10, orientation: 1 },
    file: new File(['a'], 'a.png'),
    blob: new Blob(['a']),
  });
  vi.mocked(decodeChecked).mockImplementation(
    async () =>
      ({ width: 20, height: 10, close: vi.fn() }) as unknown as ImageBitmap,
  );
  vi.mocked(toBlob).mockResolvedValue(new Blob(['png'], { type: 'image/png' }));
  vi.mocked(renderPalette).mockResolvedValue(
    new Blob(['png'], { type: 'image/png' }),
  );
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
    () =>
      ({
        drawImage: vi.fn(),
        getImageData: () => ({
          width: 20,
          height: 10,
          data: new Uint8ClampedArray(800).fill(255),
        }),
      }) as never,
  );
  vi.stubGlobal(
    'URL',
    class extends URL {
      static createObjectURL = vi.fn(() => `blob:${Math.random()}`);
      static revokeObjectURL = vi.fn();
    },
  );
});
async function loaded() {
  const session = new PaletteSession(mobileImageLimits);
  session.import(new File(['a'], 'a.png'));
  await tick();
  return session;
}

it('edits stable IDs, preserves target count, rejects partial HEX and keeps order', async () => {
  const session = await loaded(),
    colors = session.snapshot().colors;
  expect(colors).toHaveLength(2);
  expect(session.snapshot().count).toBe(6);
  expect(session.edit(colors[0].id, '#ab')).toBe(false);
  expect(session.snapshot().colors).toBe(colors);
  session.add('#aBc');
  const added = session.snapshot().colors[2];
  expect(added.hex).toBe('#AABBCC');
  session.move(added.id, -1);
  expect(session.snapshot().colors.map((c) => c.id)).toEqual([
    colors[0].id,
    added.id,
    colors[1].id,
  ]);
  session.remove(colors[0].id);
  expect(session.snapshot().colors.map((c) => c.id)).toEqual([
    added.id,
    colors[1].id,
  ]);
  session.edit(added.id, '#123456');
  expect(session.snapshot().colors[0].hex).toBe('#123456');
  expect(session.snapshot().dirty).toBe(true);
  expect(session.snapshot().count).toBe(6);
  session.extract('dark', 3);
  expect(session.snapshot().dirty).toBe(false);
  expect(session.snapshot().mode).toBe('dark');
  session.dispose();
  expect(session.resources.canvasesCreated).toBe(
    session.resources.canvasesReleased,
  );
  expect(session.resources.urlsCreated).toBe(session.resources.urlsRevoked);
});
it('never removes the final color or adds more than ten', async () => {
  const session = await loaded();
  for (let i = 0; i < 12; i++) session.add('#123456');
  expect(session.snapshot().colors).toHaveLength(10);
  for (const color of session.snapshot().colors) session.remove(color.id);
  expect(session.snapshot().colors).toHaveLength(1);
  session.dispose();
});
it('owns marker provenance across sample, HEX edit, reorder, delete and replacement', async () => {
  const session = await loaded();
  const original = session.snapshot().colors[0];
  expect(original.point).toBeTruthy();
  expect(session.sample(original.id, 3, 4)).toBe(true);
  expect(session.snapshot().colors[0]).toMatchObject({ id: original.id, hex: '#FFFFFF', point: { x: 3, y: 4 } });
  session.move(original.id, 1);
  expect(session.snapshot().colors[1].point).toEqual({ x: 3, y: 4 });
  const version = session.snapshot().version;
  expect(session.sample(original.id, -1, 4)).toBe(false);
  expect(session.snapshot().version).toBe(version);
  session.edit(original.id, '#112233');
  expect(session.snapshot().colors[1].point).toBeUndefined();
  session.add('#123456');
  expect(session.snapshot().colors[2].point).toBeUndefined();
  session.remove(original.id);
  expect(session.snapshot().colors.some(c => c.id === original.id)).toBe(false);
  session.extract('balanced', 6);
  expect(session.snapshot().colors.every(c => c.point && c.id !== original.id)).toBe(true);
  session.import(new File(['b'], 'replacement.png'));
  expect(session.sample(original.id, 3, 4)).toBe(false);
  await tick();
  expect(session.snapshot().colors.every(c => c.id !== original.id)).toBe(true);
  session.dispose();
});
it('uses one session sequence and the shared safe filename policy for every PNG kind', async () => {
  const session = await loaded();
  const names = ['basic', 'basic', 'share', 'share', 'share', 'share'].map(kind => session.filename(kind as 'basic' | 'share'));
  expect(new Set(names).size).toBe(6);
  expect(names[0]).toMatch(/^t4f-\d{8}-\d{9}-0001-palette-a\.png$/);
  expect(names[2]).toContain('-palette-share-');
  expect(names[4]).toContain('-palette-share-');
  expect(names[5]).toContain('-palette-share-');
  session.dispose();
});
it('discards late imports, serializes replacement and closes temporary resources', async () => {
  const first = deferred<Awaited<ReturnType<typeof readImageSource>>>();
  const ready = await readImageSource(
    new File(['x'], 'x.png'),
    mobileImageLimits,
  );
  vi.mocked(readImageSource).mockReturnValueOnce(first.promise);
  const session = new PaletteSession(mobileImageLimits);
  session.import(new File(['old'], 'old.png'));
  session.import(new File(['new'], 'new.png'));
  expect(readImageSource).toHaveBeenCalledTimes(2); // Explicit setup call + active old import; replacement is queued.
  first.resolve(ready);
  await tick();
  expect(session.snapshot().source?.name).toBe('new.png');
  expect(session.jobs.maxActive).toBe(1);
  session.clear();
  expect(session.snapshot().colors).toEqual([]);
  session.dispose();
  expect(session.resources.urlsCreated).toBe(session.resources.urlsRevoked);
  expect(session.resources.bitmapsCreated).toBe(0); // Mocked decoder owns no resource-counter creation.
});
it('invalidates exports on edit and settles queued promises on clear/unmount', async () => {
  const session = await loaded(),
    pending = deferred<Blob>();
  vi.mocked(renderPalette).mockReturnValueOnce(pending.promise);
  const result = session.export(undefined, () => true);
  const valid = vi.mocked(renderPalette).mock.calls.at(-1)![5]!;
  session.edit(session.snapshot().colors[0].id, '#112233');
  expect(valid()).toBe(false);
  const queued = session.export(undefined, () => true);
  session.clear();
  expect(await queued).toBeUndefined();
  expect(await result).toBeUndefined();
  pending.resolve(new Blob(['old']));
  await tick();
  expect(session.snapshot().source).toBeUndefined();
  session.dispose();
});

it('keeps the decoded preview and user swatches if a replacement fails', async () => {
  const session = await loaded();
  session.add('#abcdef');
  const { source, colors } = session.snapshot();
  vi.mocked(decodeChecked).mockRejectedValueOnce(new Error('decode'));
  session.import(new File(['broken'], 'bad.png'));
  await tick();
  expect(session.snapshot().source).toBe(source);
  expect(session.snapshot().colors).toBe(colors);
  expect(session.snapshot().dirty).toBe(true);
  expect(session.snapshot().error).toBeTruthy();
  session.dispose();
  expect(session.resources.canvasesCreated).toBe(session.resources.canvasesReleased);
});
