
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { StickerIntake, StickerSource } from '../src/tools/telegram-sticker-maker/processing';
import type { StickerOutput } from '../src/tools/telegram-sticker-maker/encoding';
import { StickerSession } from '../src/tools/telegram-sticker-maker/session';

const processor = vi.hoisted(() => ({
  read: vi.fn(), segment: vi.fn(), compose: vi.fn(), encode: vi.fn(), cancel: vi.fn(), dispose: vi.fn(),
}));
vi.mock('../src/tools/telegram-sticker-maker/processing', () => ({
  StickerProcessor: class { constructor() { return processor; } },
}));

const file = new File(['sample'], 'source.png', { type: 'image/png' });
const source = () => ({ blob: file, close: vi.fn() }) as unknown as StickerSource;
const output = (bytes: number) => ({ bytes, status: 'ready' }) as StickerOutput;
const settled = (session: StickerSession) => vi.waitFor(() => expect(session.view.output?.status).toBe('ready'));

beforeEach(() => {
  vi.resetAllMocks();
  processor.read.mockResolvedValue({ status: 'static', source: source() });
  processor.segment.mockResolvedValue({ alpha: new Uint8ClampedArray([255]) });
  processor.compose.mockResolvedValue({ width: 512, height: 256 });
  processor.encode.mockResolvedValue(output(120));
});

describe('single-sticker editing session', () => {
  it('reuses composed pixels for encoding and retains the mask and effect scale across target changes', async () => {
    const session = new StickerSession(() => {});
    session.setFile(file);
    await settled(session);
    expect(processor.segment).toHaveBeenCalledWith(expect.anything(), { model: 'u2netp', force: false }, undefined);

    session.update({ ...session.view.settings, encoding: { format: 'webp', quality: .9 } });
    expect(session.view.output).toBeUndefined();
    await settled(session);
    expect(processor.read).toHaveBeenCalledTimes(1);
    expect(processor.segment).toHaveBeenCalledTimes(1);
    expect(processor.compose).toHaveBeenCalledTimes(1);
    expect(processor.encode).toHaveBeenCalledTimes(2);

    for (const target of ['emoji', 'icon', 'sticker'] as const) {
      session.update({ ...session.view.settings, target });
      await settled(session);
      expect(processor.compose.mock.lastCall?.[2].outline.width).toBeCloseTo(target === 'sticker' ? 6 : 6 * 100 / 512);
      expect(session.view.settings.composition.outline.width).toBe(6);
    }
    expect(processor.segment).toHaveBeenCalledTimes(1);
  });

  it('previews live geometry without encoding and records the whole gesture as one undo', async () => {
    const session = new StickerSession(() => {});
    session.setFile(file);
    await settled(session);
    const original = session.view.settings.composition;
    for (const padding of [.08, .14, .17]) {
      session.update({ ...session.view.settings, composition: { ...original, padding } }, true);
    }
    await vi.waitFor(() => expect(processor.compose.mock.lastCall?.[2].padding).toBe(.17));
    expect(session.view.output).toBeUndefined();
    expect(processor.encode).toHaveBeenCalledTimes(1);

    session.commitGesture();
    await settled(session);
    session.undo();
    await settled(session);
    expect(session.view.settings.composition).toBe(original);
    expect(session.view.canUndo).toBe(false);
    session.redo();
    await settled(session);
    expect(session.view.settings.composition.padding).toBe(.17);
  });

  it('discards an old encode when settings change again', async () => {
    const seen = vi.fn();
    const session = new StickerSession(seen);
    session.setFile(file);
    await settled(session);
    let finish!: (result: StickerOutput) => void;
    processor.encode.mockReturnValueOnce(new Promise<StickerOutput>(resolve => { finish = resolve; }))
      .mockResolvedValueOnce(output(240));
    session.update({ ...session.view.settings, encoding: { format: 'png' } });
    await vi.waitFor(() => expect(processor.encode).toHaveBeenCalledTimes(2));
    session.update({ ...session.view.settings, encoding: { format: 'webp', quality: .4 } });
    finish(output(999));
    await settled(session);
    expect(session.view.output?.bytes).toBe(240);
    expect(seen.mock.calls.some(([view]) => view.output?.bytes === 999)).toBe(false);
  });

  it('releases a late original when the same File is selected again, clearing the current source afterwards', async () => {
    const session = new StickerSession(() => {});
    const retired = source();
    const replacement = source();
    let finish!: (result: StickerIntake) => void;
    processor.read.mockReturnValueOnce(new Promise<StickerIntake>(resolve => { finish = resolve; }))
      .mockResolvedValueOnce({ status: 'static', source: replacement });
    session.setFile(file);
    session.setFile(file);
    finish({ status: 'static', source: retired });
    await settled(session);

    expect(session.view.source).toBe(replacement);
    expect(retired.close).toHaveBeenCalledTimes(1);
    expect(processor.segment).toHaveBeenCalledTimes(1);
    session.setFile();
    await vi.waitFor(() => expect(replacement.close).toHaveBeenCalledTimes(1));
    expect(session.view.source).toBeUndefined();
    expect(session.view.output).toBeUndefined();
    session.dispose();
    expect(processor.dispose).toHaveBeenCalledTimes(1);
  });
});
