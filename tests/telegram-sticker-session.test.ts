import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mediaKey, StickerSession } from '../src/tools/telegram-sticker-maker/session';
import type { StickerIntake, StickerSource } from '../src/tools/telegram-sticker-maker/processing';
import type { StickerOutput } from '../src/tools/telegram-sticker-maker/encoding';
import type { MediaSource, VideoOutput } from '../src/tools/telegram-sticker-maker/animation-spec';

const processor = vi.hoisted(() => ({
  created: vi.fn(), read: vi.fn(), segment: vi.fn(), compose: vi.fn(), encode: vi.fn(), cancel: vi.fn(), dispose: vi.fn(),
  inspectAnimation: vi.fn(), encodeAnimation: vi.fn(), releaseAnimation: vi.fn(),
}));
vi.mock('../src/tools/telegram-sticker-maker/processing', () => ({
  StickerProcessor: class { constructor() { processor.created(); return processor; } },
}));

const file = (name = 'sample.png') => new File(['sample'], name, { type: 'image/png' });
const source = (input: File) => ({ input, blob: input, bitmap: { width: 700, height: 500 }, close: vi.fn() }) as unknown as StickerSource;
const output = (bytes = 120) => ({ bytes, status: 'ready', blob: new Blob(['png']) }) as StickerOutput;
const videoOutput = (poster: Blob): VideoOutput => ({
  format: 'webm', status: 'ready', poster, blob: new Blob(['webm']),
  width: 512, height: 256, duration: .5, fps: 30, bytes: 120, byteBudget: 256000,
});
const pending = <T>() => {
  let finish!: (value: T) => void;
  const result = new Promise<T>(resolve => { finish = resolve; });
  return { result, finish };
};
const settled = (session: StickerSession, count = session.view.items.length) =>
  vi.waitFor(() => expect(session.view.items.filter(item => item.state === 'ready')).toHaveLength(count));

beforeEach(() => {
  vi.resetAllMocks();
  processor.read.mockImplementation(async input => ({ status: 'static', source: source(input) }));
  processor.segment.mockResolvedValue({ probability: { values: new Float32Array([1]) } });
  processor.compose.mockResolvedValue({ width: 512, height: 256 });
  processor.encode.mockResolvedValue(output());
});

describe('sticker mask edits', () => {
  const tile = { key: 0, rect: { x: 0, y: 0, width: 2, height: 1 }, values: new Uint8ClampedArray([0, 255]) };

  it('uses the latest per-asset mask without segmenting for edits, history or format changes', async () => {
    const session = new StickerSession(() => {});
    session.add([file('one.png'), file('two.png')]);
    await settled(session);
    const [one, two] = session.view.items;
    session.commitMask(mediaKey(one), one.mask!, [tile]);
    expect(session.view.current?.output).toBeUndefined();
    await settled(session);
    expect(processor.compose.mock.lastCall?.[4].get(0)).toBe(tile);
    expect(session.view.items[1].mask?.tiles.size).toBe(0);
    session.select(two.id);
    expect(session.commitMask(mediaKey(one), one.mask!, [tile])).toBeUndefined();
    session.select(one.id);
    session.setField('current', 'format', 'webp');
    await settled(session);
    session.undo();
    await settled(session);
    session.undo();
    await settled(session);
    expect(session.view.current?.mask?.tiles.size).toBe(0);
    session.redo();
    await settled(session);
    expect(session.view.current?.mask?.tiles.get(0)).toBe(tile);
    expect(processor.segment).toHaveBeenCalledTimes(2);
  });

  it('undoes a forced resegmentation and a model switch with the earlier edited mask', async () => {
    const session = new StickerSession(() => {});
    session.add([file()]);
    await settled(session);
    const first = session.view.current!;
    const edited = session.commitMask(mediaKey(first), first.mask!, [tile]);
    await settled(session);
    session.rerun(first.id);
    await settled(session);
    expect(session.view.current?.mask?.tiles.size).toBe(0);
    expect(processor.segment).toHaveBeenCalledTimes(2);
    session.undo();
    await settled(session);
    expect(session.view.current?.mask).toBe(edited);
    session.redo();
    await settled(session);
    expect(session.view.current?.mask?.tiles.size).toBe(0);
    expect(processor.segment).toHaveBeenCalledTimes(2);
    session.undo();
    await settled(session);
    session.setField('global', 'model', 'birefnet');
    await settled(session);
    expect(session.view.current?.mask?.tiles.size).toBe(0);
    session.undo();
    await settled(session);
    expect(session.view.current?.mask).toBe(edited);
    expect(processor.segment).toHaveBeenCalledTimes(3);
  });

  it('rejects a pending edit after a new generation and drops mask history on replacement', async () => {
    const session = new StickerSession(() => {});
    session.add([file()]);
    await settled(session);
    const first = session.view.current!;
    session.commitMask(mediaKey(first), first.mask!, [tile]);
    await settled(session);
    const edited = session.view.current!;
    session.rerun(first.id);
    expect(session.commitMask(mediaKey(edited), edited.mask!, [tile])).toBeUndefined();
    await settled(session);
    session.replace(first.id, file('replacement.png'));
    await settled(session);
    expect(session.view.canUndo).toBe(false);
    expect(session.commitMask(mediaKey(edited), edited.mask!, [tile])).toBeUndefined();
    expect(session.view.current?.mask?.tiles.size).toBe(0);
  });

  it('resegments assets added after a global model edit when that edit is undone or redone', async () => {
    const session = new StickerSession(() => {});
    session.add([file('first.png')]);
    await settled(session);
    session.setField('global', 'model', 'birefnet');
    await settled(session);
    session.add([file('newcomer.png')]);
    await settled(session);
    expect(session.view.items.map(item => item.mask?.segmentation.model)).toEqual(['birefnet', 'birefnet']);
    session.undo();
    await settled(session);
    expect(session.view.items.map(item => item.mask?.segmentation.model)).toEqual(['u2netp', 'u2netp']);
    expect(processor.segment).toHaveBeenCalledTimes(4);
    session.redo();
    await settled(session);
    expect(session.view.items.map(item => item.mask?.segmentation.model)).toEqual(['birefnet', 'birefnet']);
    expect(processor.segment).toHaveBeenCalledTimes(5);
  });
});

describe('sticker collection', () => {
  it('releases static composition and its decoded source when switching to animation', async () => {
    const first = file();
    const decoded = source(first);
    processor.read.mockResolvedValueOnce({ status: 'static', source: decoded });
    const session = new StickerSession(() => {});
    session.add([first]);
    await settled(session);
    expect(session.view.current?.composition).toBeDefined();

    session.setWorkflow('animation');
    expect(decoded.close).toHaveBeenCalledTimes(1);
    expect(session.view.current?.composition).toBeUndefined();
    expect(session.view.current?.output).toBeUndefined();

    session.setWorkflow('photo');
    await settled(session);
    expect(processor.segment).toHaveBeenCalledTimes(1);
    expect(processor.compose).toHaveBeenCalledTimes(2);
    expect(session.view.current?.composition).toBeDefined();

    session.dispose();
    expect(session.view.items).toEqual([]);
    expect(session.view.current).toBeUndefined();
  });

  it('preserves identity and reuses one processor across additions, ordering and current selection', async () => {
    const session = new StickerSession(() => {});
    const originals = [file(), file()];
    session.add(originals);
    await settled(session);
    const [first, second] = session.view.items;
    expect(first.id).not.toBe(second.id);
    expect(first.file.name).toBe(second.file.name);
    session.add([file()]);
    await settled(session);
    session.move(first.id, 1);
    session.select(second.id);
    expect(session.view.items[0].id).toBe(second.id);
    expect(session.view.current?.id).toBe(second.id);
    expect(processor.created).toHaveBeenCalledTimes(1);
    expect(processor.read).toHaveBeenCalledTimes(3);
    expect(processor.segment).toHaveBeenCalledTimes(3);
    expect(processor.encode).toHaveBeenCalledTimes(3);
  });

  it('retains nested individual overrides and only invalidates items inheriting a changed field', async () => {
    const session = new StickerSession(() => {});
    session.add([file('first.png'), file('second.png')]);
    await settled(session);
    session.setField('current', 'outlineColor', '#aabbcc');
    await settled(session);
    session.setField('global', 'outlineWidth', 11);
    await settled(session);
    const [first, second] = session.view.items;
    expect(first.local.fields).toEqual({ outlineColor: '#aabbcc' });
    expect(second.local.fields).toEqual({});
    const lastTwo = processor.compose.mock.calls.slice(-2);
    expect(lastTwo.map(call => call[2].outline)).toEqual([
      { enabled: true, width: 11, color: '#aabbcc' },
      { enabled: true, width: 11, color: '#ffffff' },
    ]);
    session.setField('global', 'outlineColor', '#112233');
    await settled(session);
    expect(processor.compose.mock.lastCall?.[0].input.name).toBe('second.png');
    expect(processor.compose).toHaveBeenCalledTimes(6);
    expect(processor.segment).toHaveBeenCalledTimes(2);

    session.inherit('outlineColor');
    await settled(session);
    expect(session.view.current?.local.fields.outlineColor).toBeUndefined();
    session.undo();
    await settled(session);
    expect(session.view.current?.local.fields.outlineColor).toBe('#aabbcc');
    session.redo();
    await settled(session);
    expect(session.view.current?.local.fields.outlineColor).toBeUndefined();
  });

  it('previews the current item during a global gesture, encoding the affected assets after commit', async () => {
    const session = new StickerSession(() => {});
    session.add([file('first.png'), file('second.png')]);
    await settled(session);
    session.setField('global', 'padding', .11, true);
    session.setField('global', 'padding', .17, true);
    await vi.waitFor(() => expect(processor.compose.mock.lastCall?.[2].padding).toBe(.17));
    expect(session.view.items.every(item => !item.output)).toBe(true);
    expect(processor.encode).toHaveBeenCalledTimes(2);
    expect(processor.compose.mock.calls.slice(2).every(call => call[0].input.name === 'first.png')).toBe(true);
    session.commitGesture();
    await settled(session);
    expect(processor.encode).toHaveBeenCalledTimes(4);
    session.undo();
    await settled(session);
    expect(session.view.global.padding).toBe(.05);
    expect(session.view.canUndo).toBe(false);
  });

  it('only encodes for format edits and uses a stable pixel reference across all targets', async () => {
    const session = new StickerSession(() => {});
    session.add([file()]);
    await settled(session);
    session.setField('current', 'format', 'webp');
    await settled(session);
    session.setField('current', 'quality', .8);
    await settled(session);
    expect(processor.read).toHaveBeenCalledTimes(1);
    expect(processor.compose).toHaveBeenCalledTimes(1);
    expect(processor.encode.mock.lastCall?.[2]).toEqual({ format: 'webp', quality: .8 });
    for (const target of ['emoji', 'icon', 'sticker'] as const) {
      session.setTarget(target);
      await settled(session);
      expect(processor.compose.mock.lastCall?.[1]).toBe(target);
      expect(processor.compose.mock.lastCall?.[2].outline.width).toBe(6);
    }
    expect(processor.segment).toHaveBeenCalledTimes(1);
  });

  it('applies single-asset WebP quality in one edit and remembers the chosen quality across formats', async () => {
    const session = new StickerSession(() => {});
    session.add([file()]);
    await settled(session);

    session.setField('current', 'format', 'webp');
    await settled(session);
    expect(processor.encode.mock.lastCall?.[2]).toEqual({ format: 'webp', quality: .95 });
    expect(session.view.current?.local.fields).toEqual({ format: 'webp' });
    session.undo();
    await settled(session);
    expect(processor.encode.mock.lastCall?.[2]).toEqual({ format: 'auto' });
    expect(session.view.canUndo).toBe(false);

    session.redo();
    await settled(session);
    session.setField('current', 'quality', .73);
    await settled(session);
    session.setField('current', 'format', 'png');
    await settled(session);
    session.setField('current', 'format', 'webp');
    await settled(session);
    expect(processor.encode.mock.lastCall?.[2]).toEqual({ format: 'webp', quality: .73 });
    expect(processor.segment).toHaveBeenCalledTimes(1);
    expect(processor.compose).toHaveBeenCalledTimes(1);
  });

  it('applies scoped WebP settings without recomposing assets or replacing local format and quality', async () => {
    const session = new StickerSession(() => {});
    session.add([file('local-format.png'), file('local-quality.png'), file('inherited.png')]);
    await settled(session);
    const [localFormat, localQuality] = session.view.items;
    session.select(localFormat.id);
    session.setField('current', 'format', 'png');
    await settled(session);
    session.select(localQuality.id);
    session.setField('current', 'quality', .73);

    processor.encode.mockClear();
    session.setField('global', 'format', 'webp');
    await settled(session);
    expect(processor.encode.mock.calls.map(call => call[2])).toEqual([
      { format: 'webp', quality: .73 }, { format: 'webp', quality: .95 },
    ]);
    session.setField('global', 'quality', .81);
    await settled(session);
    expect(processor.encode).toHaveBeenCalledTimes(3);
    expect(processor.encode.mock.lastCall?.[2]).toEqual({ format: 'webp', quality: .81 });

    session.inherit('quality');
    await settled(session);
    expect(processor.encode).toHaveBeenCalledTimes(4);
    expect(processor.encode.mock.lastCall?.[2]).toEqual({ format: 'webp', quality: .81 });
    expect(processor.compose).toHaveBeenCalledTimes(3);
    expect(processor.segment).toHaveBeenCalledTimes(3);
  });

  it('forces one quick removal when no model is selected and reuses that mask for composition edits', async () => {
    const session = new StickerSession(() => {});
    session.setWorkflow('artwork');
    const input = file();
    session.add([input]);
    await settled(session);
    const before = session.view.current!;
    session.rename(before.id, 'renamed');
    expect(session.view.current).toMatchObject({ file: input, name: 'renamed', output: before.output });
    expect(processor.encode).toHaveBeenCalledTimes(1);

    session.rerun(before.id);
    await settled(session);
    expect(session.view.current?.local.fields.model).toBe('u2netp');
    expect(processor.segment.mock.calls.map(call => call[1])).toEqual([
      { model: 'original', force: false, backend: undefined },
      { model: 'u2netp', force: true, backend: undefined },
    ]);
    session.setField('current', 'padding', .08);
    await settled(session);
    expect(processor.segment).toHaveBeenCalledTimes(2);
    expect(processor.compose).toHaveBeenCalledTimes(3);
  });

  it('keeps overrides across workflows and applies local, global, and all resets independently', async () => {
    const session = new StickerSession(() => {});
    session.add([file(), file()]);
    await settled(session);
    session.setField('current', 'padding', .14);
    session.setGeometry({ flipX: true });
    session.setField('global', 'outlineWidth', 14);
    session.setWorkflow('artwork');
    expect(session.view.global.model).toBe('original');
    expect(session.view.current?.local).toMatchObject({ fields: { padding: .14 }, geometry: { flipX: true } });
    session.setField('global', 'outlineWidth', 10);
    session.reset('global');
    expect(session.view.global.outlineWidth).toBe(6);
    expect(session.view.current?.local.fields.padding).toBe(.14);
    session.setField('global', 'outlineWidth', 11);
    session.rename(session.view.current!.id, 'custom name');
    session.reset('current');
    expect(session.view.global.outlineWidth).toBe(11);
    expect(session.view.current?.local).toMatchObject({ fields: {}, geometry: { flipX: false } });
    expect(session.view.current?.name).toBe('');
    session.undo();
    expect(session.view.current?.local.fields.padding).toBe(.14);
    expect(session.view.current?.name).toBe('custom name');
    session.reset('all');
    await settled(session);
    expect(session.view.global.outlineWidth).toBe(6);
    expect(session.view.current?.local.fields).toEqual({});
  });

  it('prioritizes the current item, isolates invalid inputs and supports cancellation of queued work', async () => {
    const session = new StickerSession(() => {});
    const held = pending<StickerIntake>();
    const first = file('first.png');
    const bad = file('motion.gif');
    const priority = file('third.png');
    const cancelled = file('fourth.png');
    processor.read.mockReturnValueOnce(held.result).mockImplementation(async input =>
      input === bad ? { status: 'non-static', reason: 'gif' } : { status: 'static', source: source(input) });
    session.add([first, bad, priority, cancelled]);
    session.select(session.view.items[2].id);
    const lastId = session.view.items[3].id;
    session.cancel(new Set([lastId]));
    held.finish({ status: 'static', source: source(first) });
    await settled(session, 2);
    await vi.waitFor(() => expect(session.view.items[1].issue).toBe('animated'));
    expect(processor.read.mock.calls.map(call => call[0])).toEqual([first, priority, bad]);
    expect(session.view.items[3].state).toBe('cancelled');
    session.retry(new Set([lastId]));
    await settled(session, 3);
  });

  it('retires replaced and removed sources and discards their old work even with the same File', async () => {
    const seen = vi.fn();
    const session = new StickerSession(seen);
    const input = file();
    const held = pending<StickerIntake>();
    const old = source(input);
    const replacement = source(input);
    processor.read.mockReturnValueOnce(held.result).mockResolvedValueOnce({ status: 'static', source: replacement });
    session.add([input]);
    const { id } = session.view.current!;
    session.setField('current', 'padding', .15);
    session.setGeometry({ crop: { x: 10, y: 20, width: 50, height: 60 } });
    session.replace(id, input);
    held.finish({ status: 'static', source: old });
    await settled(session);
    expect(session.view.current).toMatchObject({ id, revision: 1, local: { fields: { padding: .15 } } });
    expect(session.view.current?.local.geometry.crop).toBeUndefined();
    expect(old.close).toHaveBeenCalledExactlyOnceWith();
    expect(processor.segment).toHaveBeenCalledTimes(1);
    session.remove(new Set([id]));
    expect(replacement.close).toHaveBeenCalledExactlyOnceWith();
    expect(seen.mock.lastCall?.[0].items).toEqual([]);
    session.dispose();
    expect(processor.dispose).toHaveBeenCalledTimes(1);
  });

  it('discards an already-running encode after a newer setting becomes effective', async () => {
    const seen = vi.fn();
    const session = new StickerSession(seen);
    session.add([file()]);
    await settled(session);
    const held = pending<StickerOutput>();
    processor.encode.mockReturnValueOnce(held.result).mockResolvedValueOnce(output(240));
    session.setField('current', 'format', 'png');
    await vi.waitFor(() => expect(processor.encode).toHaveBeenCalledTimes(2));
    session.setField('current', 'format', 'webp');
    held.finish(output(999));
    await settled(session);
    expect(session.view.current?.output?.bytes).toBe(240);
    expect(seen.mock.calls.some(([view]) => view.current?.output?.bytes === 999)).toBe(false);
  });

  it('reclassifies mixed media by workflow, holds long clips and keeps their edits after switching', async () => {
    const session = new StickerSession(() => {});
    const moving = file('long.mov');
    const short = file('short.webp');
    const still = file();
    const poster = new Blob(['poster']);
    const media = (duration: number): MediaSource => ({ width: 100, height: 100, duration, poster, origin: 0, format: 'video' });
    const video = videoOutput(poster);
    processor.read.mockImplementation(async input => input === still ? { status: 'static', source: source(input) } :
      { status: 'non-static', reason: 'video' });
    processor.inspectAnimation.mockImplementation(async input => input === moving ? media(6) : media(.5));
    processor.encodeAnimation.mockResolvedValue(video);
    session.add([moving, short, still]);
    await settled(session, 1);
    const id = session.view.current!.id;
    expect(session.view.current?.issue).toBe('animated');
    session.rename(id, 'Edited');
    session.setWorkflow('animation');
    await vi.waitFor(() => expect(session.view.items.map(item => item.issue)).toEqual(['rangeLong', undefined, 'staticOnly']));
    expect(processor.encodeAnimation).toHaveBeenCalledTimes(1);
    session.setRange(id, { start: 1, end: 5 }, 2);
    await settled(session, 2);
    expect(processor.encodeAnimation.mock.lastCall?.[0]).toMatchObject({ range: { start: 1, end: 5 }, video: { speed: 2 } });
    session.setWorkflow('artwork');
    expect(session.view.items.filter(item => item.output?.format === 'webm')).toHaveLength(0);
    await settled(session, 1);
    session.setWorkflow('animation');
    await settled(session, 2);
    expect(session.view.current).toMatchObject({ id, name: 'Edited', local: { fields: { speed: 2 }, geometry: { range: { start: 1, end: 5 } } } });
    expect(processor.created).toHaveBeenCalledTimes(1);
  });

  it('defers video encoding during a range gesture and rejects an interrupted render', async () => {
    const seen = vi.fn();
    const session = new StickerSession(seen);
    const poster = new Blob(['poster']);
    processor.inspectAnimation.mockResolvedValue({ width: 100, height: 100, duration: 2, poster, origin: 0, format: 'apng' });
    const held = pending<VideoOutput>();
    const video = videoOutput(poster);
    processor.encodeAnimation.mockReturnValueOnce(held.result).mockResolvedValue({ ...video, bytes: 400 });
    session.setWorkflow('animation');
    session.add([file('clip.png')]);
    await vi.waitFor(() => expect(processor.encodeAnimation).toHaveBeenCalledTimes(1));
    const id = session.view.current!.id;
    session.setRange(id, { start: .1, end: 1.7 }, undefined, true);
    session.setRange(id, { start: .13, end: 1.61 }, undefined, true);
    held.finish({ ...video, bytes: 999 });
    await vi.waitFor(() => expect(session.view.current?.state).toBe('queued'));
    expect(processor.encodeAnimation).toHaveBeenCalledTimes(1);
    session.commitGesture();
    await settled(session);
    expect(processor.encodeAnimation).toHaveBeenCalledTimes(2);
    expect(processor.encodeAnimation.mock.lastCall?.[0].range).toEqual({ start: .13, end: 1.61 });
    expect(seen.mock.calls.some(([view]) => view.current?.output?.bytes === 999)).toBe(false);
    expect(processor.cancel).toHaveBeenCalled();
  });
});
