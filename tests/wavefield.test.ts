import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS, gpuViewport, terrainSample, writeUniforms, UNIFORM_FLOATS } from '../src/visuals/wavefield/gpu-terrain';
import { createScene, scoreScene, documentSeed } from '../src/visuals/wavefield/scenes';
import { FrameClock } from '../src/visuals/wavefield/clock';
import { RendererSession, boundedInitialization } from '../src/visuals/wavefield/renderer-session';

describe('homepage Wavefield projection and constrained scenes', () => {
  it('keeps viewport backing dimensions within the device texture limit', () => {
    const viewport = gpuViewport(20000, 10000, 2, 8192);
    expect(viewport.pixelWidth).toBeLessThanOrEqual(8192);
    expect(viewport.pixelHeight).toBeLessThanOrEqual(8192);
    expect(viewport.pixelWidth / viewport.pixelHeight).toBeCloseTo(2);
  });

  it('keeps desktop and mobile compositions valid, finite and reproducible', () => {
    expect(scoreScene(DEFAULT_SETTINGS).valid).toBe(true);
    const seeds = [0, 1, 2654435761, 0xffffffff];
    const scenes = seeds.map(createScene);
    for (const scene of scenes) {
      expect(scene.metrics.valid, `seed ${scene.seed}`).toBe(true);
      const uniforms = new Float32Array(UNIFORM_FLOATS);
      writeUniforms(uniforms, 390, 650, 1.5, 7, scene.settings);
      expect([...uniforms].every(Number.isFinite)).toBe(true);
      expect(Number.isFinite(terrainSample(0, 1, 10000, scene.settings).height)).toBe(true);
    }
    expect(createScene(seeds[2])).toEqual(scenes[2]);
    expect(new Set(scenes.map(scene => JSON.stringify(scene.settings.hills))).size).toBeGreaterThan(1);
  });

  it('rejects malformed or flat compositions and uses secure per-document seeds', () => {
    expect(scoreScene({ ...DEFAULT_SETTINGS, hills: DEFAULT_SETTINGS.hills.map(h => ({ ...h, amplitude: 0 })) }).valid).toBe(false);
    expect(scoreScene({ ...DEFAULT_SETTINGS, hills: DEFAULT_SETTINGS.hills.map(h => ({ ...h, x: NaN })) }).valid).toBe(false);
    const source = { getRandomValues: vi.fn((a: Uint32Array) => { a[0] = 777; return a; }) } as unknown as Crypto;
    expect(documentSeed('12345', source)).toBe(12345);
    expect(documentSeed('4294967296', source)).toBe(777);
    expect(documentSeed(null, source)).toBe(777);
  });
  it('caps real draw opportunities independently of RAF and excludes inactive time', () => {
    for (const limit of [12, 24]) {
      const clock = new FrameClock(); let draws = 0;
      for (let n = 0; n < 2400; n++) if (clock.step(n * 1000 / 240, 1, true, true, limit)) draws++;
      expect(draws).toBe(limit * 10);
      clock.suspend(); const elapsed = clock.elapsed;
      clock.step(60000, 1, true, true, limit);
      expect(clock.elapsed).toBe(elapsed);
      clock.step(60100, 1, true, true, limit);
      expect(clock.elapsed).toBeCloseTo(elapsed + .1);
    }
  });
  it('disposes late async resources and times out without resurrecting a session', async () => {
    const resource = { dispose: vi.fn() }, ready = vi.fn(), error = vi.fn();
    let resolve!: (value: typeof resource) => void;
    const session = new RendererSession<typeof resource>(error);
    const pending = session.load(() => new Promise(r => { resolve = r; }), ready);
    session.dispose(); resolve(resource); await pending;
    expect(resource.dispose).toHaveBeenCalledOnce(); expect(ready).not.toHaveBeenCalled(); expect(error).not.toHaveBeenCalled();
    vi.useFakeTimers();
    let late!: (value: typeof resource) => void;
    const timeout = boundedInitialization(new Promise<typeof resource>(r => { late = r; }), 'device', 8, r => r.dispose());
    const assertion = expect(timeout).rejects.toThrow('timed out');
    await vi.advanceTimersByTimeAsync(8); await assertion;
    late(resource); await Promise.resolve();
    expect(resource.dispose).toHaveBeenCalledTimes(2);
    vi.useRealTimers();
  });
});
