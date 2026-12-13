// @vitest-environment jsdom
import { act, render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useRef } from 'react';
import { createSceneLoop } from '../src/lab/hero-effects/scene-runtime';
import { useScene, type Renderer, type SceneStats } from '../src/lab/hero-effects/useScene';
import './fixtures/react-cleanup';

function clockHarness(limit: number) {
  let id = 0, time = 0;
  const queued = new Map<number, FrameRequestCallback>();
  const draw = vi.fn(() => { time += 2; });
  const loop = createSceneLoop(draw, vi.fn(), { maxFps: () => limit, scheduler: {
    request: fn => { queued.set(++id, fn); return id; }, cancel: key => { queued.delete(key); }, now: () => time,
  } });
  const step = (timestamp: number) => { const entries = [...queued]; queued.clear(); entries.forEach(([, fn]) => fn(timestamp)); };
  return { loop, draw, queued, step };
}
describe('DEV hero scene scheduler', () => {
  it('owns one RAF, excludes paused time and rejects late callbacks after disposal', () => {
    const r = clockHarness(24);
    r.loop.setRunning(true); r.loop.setRunning(true); expect(r.queued.size).toBe(1);
    r.step(0); r.step(42); r.loop.setRunning(false); expect(r.queued.size).toBe(0);
    r.loop.setRunning(true); r.step(60000);
    expect(r.loop.metrics().samples).toBe(0);
    const late = [...r.queued.values()][0]; r.loop.dispose(); late(60042);
    expect(r.draw).toHaveBeenCalledTimes(3); expect(r.queued.size).toBe(0);
  });
});

describe('Canvas scene lifecycle', () => {
  let media: MediaQueryList, change: () => void, densityChange: () => void, intersect: IntersectionObserverCallback;
  let queued: Map<number, FrameRequestCallback>, nextId: number;
  const disconnect = vi.fn(), densityRemove = vi.fn();
  beforeEach(() => {
    queued = new Map(); nextId = 0;
    media = { matches: false, addEventListener: vi.fn((_name, fn) => { change = fn; }), removeEventListener: vi.fn() } as unknown as MediaQueryList;
    vi.stubGlobal('matchMedia', (q: string) => q.includes('prefers-reduced') ? media : { addEventListener: vi.fn((_name, fn) => { densityChange = fn; }), removeEventListener: densityRemove });
    vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => { queued.set(++nextId, fn); return nextId; });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => queued.delete(id));
    vi.stubGlobal('ResizeObserver', class { observe() {} disconnect = disconnect; });
    vi.stubGlobal('IntersectionObserver', class { constructor(fn: IntersectionObserverCallback) { intersect = fn; } observe() {} disconnect = disconnect; });
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
  });
  function setup(paused = false, fail = false) {
    const made: Renderer[] = [], stats = vi.fn<(stats: SceneStats) => void>();
    const create = vi.fn(() => {
      if (fail) throw Error('No Canvas');
      const renderer = { layout: () => ({ mainLines: 40, farLines: 12, crossLines: 12, samples: 100, meshBytes: 0 }), draw: vi.fn(), resize: vi.fn(), active: vi.fn(), dispose: vi.fn() };
      made.push(renderer); return renderer;
    });
    function Harness({ pause }: { pause: boolean }) {
      const canvas = useRef<HTMLCanvasElement>(null);
      useScene(canvas, create, { quality: 'medium', overlay: false, paused: pause, onStats: stats });
      return <canvas ref={canvas} />;
    }
    const result = render(<Harness pause={paused} />);
    return { ...result, create, made, stats, rerenderPause: (pause: boolean) => result.rerender(<Harness pause={pause} />) };
  }
  it('pauses without rebuilding and releases observers, density listener, RAF and pixels', () => {
    const r = setup(), canvas = r.container.querySelector('canvas')!;
    expect(queued.size).toBe(1);
    expect(r.stats.mock.lastCall?.[0].maxFps).toBe(24);
    r.rerenderPause(true); expect(queued.size).toBe(0);
    expect(r.create).toHaveBeenCalledTimes(1);
    r.rerenderPause(false); expect(queued.size).toBe(1);
    r.unmount(); expect(queued.size).toBe(0); expect(canvas.width).toBe(1);
    expect(r.made[0].dispose).toHaveBeenCalledTimes(1);
    expect(media.removeEventListener).toHaveBeenCalled(); expect(disconnect).toHaveBeenCalled(); expect(densityRemove).toHaveBeenCalled();
  });
  it('stops for Reduced Motion/visibility/offscreen and excludes hidden redraws', () => {
    const r = setup();
    act(() => { Object.assign(media, { matches: true }); change(); }); expect(queued.size).toBe(0);
    expect(r.stats.mock.lastCall?.[0].status).toBe('reduced');
    r.rerenderPause(true); r.rerenderPause(false); expect(queued.size).toBe(0);
    act(() => { Object.assign(media, { matches: false }); change(); }); expect(queued.size).toBe(1);
    const before = (r.made[0].draw as ReturnType<typeof vi.fn>).mock.calls.length;
    act(() => intersect([{ isIntersecting: false } as IntersectionObserverEntry], {} as IntersectionObserver));
    expect(queued.size).toBe(0); expect(r.stats.mock.lastCall?.[0].status).toBe('offscreen');
    expect(r.made[0].draw).toHaveBeenCalledTimes(before);
    act(() => intersect([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver));
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    act(() => document.dispatchEvent(new Event('visibilitychange'))); expect(queued.size).toBe(0);
    hidden.mockReturnValue(false); act(() => document.dispatchEvent(new Event('visibilitychange')));
    expect(queued.size).toBe(1); r.unmount();
  });
  it('does not start a loop when Canvas initialization fails', () => {
    const r = setup(false, true); expect(queued.size).toBe(0);
    expect(r.stats.mock.lastCall?.[0].status).toBe('unavailable'); r.unmount();
  });
  it('renders a complete static initial Reduced Motion frame and updates density without a CSS resize', () => {
    Object.assign(media, { matches: true });
    const r = setup();
    expect(queued.size).toBe(0); expect(r.made[0].draw).toHaveBeenCalledTimes(1);
    vi.stubGlobal('devicePixelRatio', 2);
    act(() => densityChange());
    expect(r.made[0].resize).toHaveBeenLastCalledWith(1, 1, 2);
    expect(r.stats.mock.lastCall?.[0]).toMatchObject({ screenDpr: 2, dpr: 2, status: 'reduced' });
    expect(queued.size).toBe(0); r.unmount();
  });
  it('stops a failed draw and releases the renderer before Reset', () => {
    const r = setup();
    (r.made[0].draw as ReturnType<typeof vi.fn>).mockImplementation(() => { throw Error('Canvas failure'); });
    const entries = [...queued]; queued.clear();
    act(() => entries.forEach(([, fn]) => fn(0)));
    expect(queued.size).toBe(0); expect(r.made[0].dispose).toHaveBeenCalledTimes(1);
    expect(r.stats.mock.lastCall?.[0].status).toBe('unavailable'); r.unmount();
  });
});
