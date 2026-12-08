import { detectRemovalDevice } from '../background-remover/device';
import { BackgroundRemoval, type InferenceState } from '../background-remover/inference-client';
import type { Backend, Model, Probability, RemovalResult } from '../background-remover/protocol';
import { decodeChecked } from '../image/browser-codec';
import { inspectImage } from '../image/inspect-image';
import { ImageResources } from '../image/resources';
import { ImageFailure, mime, type ImageInfo } from '../image/types';
import type { MaskTile } from '../image/mask-edits';
import type { PixelRequest, PixelResponse } from './compose.worker';
import { encodeSticker } from './encoding';
import { AnimationClient } from './animation-client';
import type { AnimationRequest } from './animation.worker';
import { inspectGif, isGif, looksLikeVideo } from './gif';
import { StickerFailure, stickerDefaults, type StickerComposition, type StickerEncoding,
  type StickerRemoval, type StickerSettings, type StickerTarget } from './spec';

export type StickerSource = Readonly<{
  input: Blob;
  blob: Blob;
  info: ImageInfo;
  bitmap: ImageBitmap;
  hasTransparentBackground: boolean;
  close: () => void;
}>;
export type StickerIntake =
  | { status: 'static'; source: StickerSource }
  | { status: 'non-static'; reason: 'animated' | 'gif' | 'video' | 'unconfirmed' };
export type StickerMask = Readonly<{
  input: Blob;
  model: Model;
  backend: Backend;
  probability: Probability;
}>;
export type StickerProgress =
  | { phase: 'decoding' | 'composing' | 'encoding' | 'validating' }
  | { phase: 'segmenting'; inference: InferenceState };

/** One serial processor per workspace. Sources and masks are owned by the caller. */
export class StickerProcessor {
  private readonly resources = new ImageResources();
  private active?: AbortController;
  private pixelWorker?: Worker;
  private animation?: AnimationClient;
  private device?: ReturnType<typeof detectRemovalDevice>;
  private inferenceJob?: {
    change: (state: InferenceState) => void;
    complete: (result: RemovalResult) => void;
  };
  private readonly inference = new BackgroundRemoval(
    state => this.inferenceJob?.change(state), result => this.inferenceJob?.complete(result),
  );

  constructor(private readonly progress?: (event: StickerProgress) => void) {}

  read(blob: Blob): Promise<StickerIntake> {
    return this.operation(async signal => {
      this.progress?.({ phase: 'decoding' });
      const header = new Uint8Array(await blob.slice(0, 12).arrayBuffer());
      signal.throwIfAborted();
      const gif = isGif(String.fromCharCode(...header));
      let input = blob;
      if (gif) {
        const info = await inspectGif(blob);
        if (info.animated) return { status: 'non-static', reason: 'gif' };
        // A verified single-frame GIF enters the normal static image pipeline as PNG.
        const bitmap = await this.resources.bitmap(blob.slice(0, blob.size, 'image/gif'));
        try {
          const canvas = new OffscreenCanvas(info.width, info.height);
          canvas.getContext('2d')!.drawImage(bitmap, 0, 0);
          try { input = await canvas.convertToBlob({ type: 'image/png' }); }
          finally { canvas.width = canvas.height = 0; }
        } finally { this.resources.close(bitmap); }
      }
      let info: ImageInfo;
      try {
        info = await inspectImage(input);
      } catch (error) {
        signal.throwIfAborted();
        if (error instanceof ImageFailure && error.code === 'animated') return { status: 'non-static', reason: 'animated' };
        if (error instanceof ImageFailure && looksLikeVideo(header)) return { status: 'non-static', reason: 'video' };
        if (error instanceof ImageFailure && error.code === 'unsupported') return { status: 'non-static', reason: 'unconfirmed' };
        throw error;
      }
      signal.throwIfAborted();
      const normalized = input.slice(0, input.size, mime[info.format]);
      const bitmap = await decodeChecked(normalized, info, this.resources);
      try {
        signal.throwIfAborted();
        const hasTransparentBackground = info.format !== 'jpeg' && (await this.pixel({
          kind: 'transparency', bitmap,
        }, signal)).hasTransparentBackground;
        signal.throwIfAborted();
        return {
          status: 'static',
          source: { input: blob, blob: normalized, info, bitmap, hasTransparentBackground, close: () => this.resources.close(bitmap) },
        };
      } catch (error) {
        this.resources.close(bitmap);
        throw error;
      }
    });
  }

  segment(source: StickerSource, settings: StickerRemoval, previous?: StickerMask) {
    return this.operation(signal => this.remove(source, settings, previous, signal));
  }

  inspectAnimation(file: Blob, key: string) {
    return this.operation(async signal => {
      this.progress?.({ phase: 'decoding' });
      return (await (this.animation ??= new AnimationClient()).run({ kind: 'inspect', file, key }, signal)).source;
    });
  }

  encodeAnimation(request: Extract<AnimationRequest, { kind: 'encode' }>) {
    return this.operation(async signal => {
      this.progress?.({ phase: 'decoding' });
      return (await (this.animation ??= new AnimationClient()).run(request, signal, phase => this.progress?.({ phase }))).output;
    });
  }

  releaseAnimation() {
    this.animation?.close();
    this.animation = undefined;
  }

  compose(source: StickerSource, target: StickerTarget, settings: StickerComposition, mask?: StickerMask,
    tiles?: ReadonlyMap<number, MaskTile>) {
    return this.operation(signal => this.render(source, target, settings, mask, signal, tiles));
  }

  encode(pixels: ImageData, target: StickerTarget, settings: StickerEncoding) {
    return this.operation(signal => this.export(pixels, target, settings, signal));
  }

  process(source: StickerSource, settings: StickerSettings = stickerDefaults(), previous?: StickerMask) {
    return this.operation(async signal => {
      const mask = await this.remove(source, settings.removal, previous, signal);
      const pixels = await this.render(source, settings.target, settings.composition, mask, signal);
      const output = await this.export(pixels, settings.target, settings.encoding, signal);
      return { mask, pixels, output };
    });
  }

  cancel() {
    this.active?.abort();
  }

  dispose() {
    this.cancel();
    this.releaseAnimation();
    this.inference.dispose();
    this.pixelWorker?.terminate();
    this.pixelWorker = undefined;
  }

  private async operation<T>(run: (signal: AbortSignal) => Promise<T>): Promise<T> {
    if (this.active) throw new Error('Wait for the current sticker operation to finish.');
    const controller = new AbortController();
    this.active = controller;
    try {
      return await run(controller.signal);
    } finally {
      this.active = undefined;
    }
  }

  private async remove(source: StickerSource, { model, force, backend: requestedBackend }: StickerRemoval,
    previous: StickerMask | undefined, signal: AbortSignal): Promise<StickerMask | undefined> {
    if (model === 'original') return;
    const reusable = !force && previous?.input === source.input && previous.model === model ? previous : undefined;
    if (source.hasTransparentBackground && !force && !reusable) return;
    const backend: Backend = requestedBackend ?? ((await (this.device ??= detectRemovalDevice())).adapter ? 'webgpu' : 'wasm');
    signal.throwIfAborted();
    if (reusable?.backend === backend) return reusable;
    if (source.hasTransparentBackground && !force) return;

    const abort = () => this.inference.cancel();
    signal.addEventListener('abort', abort, { once: true });
    try {
      this.inference.select({ model, backend });
      const result = await new Promise<RemovalResult>((resolve, reject) => {
        this.inferenceJob = {
          complete: resolve,
          change: state => {
            this.progress?.({ phase: 'segmenting', inference: state });
            if (state.phase === 'cancelled') reject(signal.reason);
            if (state.phase === 'failed') reject(new StickerFailure('inference',
              state.error?.message ?? 'Background removal failed.', { cause: state.error }));
          },
        };
        this.inference.run(source.blob);
      });
      signal.throwIfAborted();
      if (result.source.width !== source.bitmap.width || result.source.height !== source.bitmap.height) {
        throw new StickerFailure('inference', 'The inference mask does not match the oriented source.');
      }
      return { input: source.input, model, backend, probability: result.probability };
    } finally {
      signal.removeEventListener('abort', abort);
      this.inferenceJob = undefined;
    }
  }

  private async render(source: StickerSource, target: StickerTarget, settings: StickerComposition,
    mask: StickerMask | undefined, signal: AbortSignal, tiles: ReadonlyMap<number, MaskTile> = new Map()) {
    if (mask && mask.input !== source.input) throw new StickerFailure('composition', 'The mask belongs to a different source.');
    this.progress?.({ phase: 'composing' });
    const response = await this.pixel({
      kind: 'compose', bitmap: source.bitmap, target, settings,
      mask: mask || tiles.size ? { initial: mask && { probability: mask.probability, model: mask.model }, tiles } : undefined,
    }, signal);
    return response.pixels;
  }

  private export(pixels: ImageData, target: StickerTarget, settings: StickerEncoding, signal: AbortSignal) {
    this.progress?.({ phase: 'encoding' });
    return encodeSticker(pixels, target, settings, this.resources, signal, () => this.progress?.({ phase: 'validating' }));
  }

  private async pixel<K extends PixelRequest['kind']>(
    request: Extract<PixelRequest, { kind: K }>, signal: AbortSignal,
  ): Promise<Extract<PixelResponse, { kind: K }>> {
    signal.throwIfAborted();
    const worker = this.pixelWorker ??= new Worker(new URL('./compose.worker.ts', import.meta.url), { type: 'module' });
    let onAbort: (() => void) | undefined;
    try {
      return await new Promise<Extract<PixelResponse, { kind: K }>>((resolve, reject) => {
        onAbort = () => reject(signal.reason);
        signal.addEventListener('abort', onAbort, { once: true });
        worker.onmessage = ({ data }: MessageEvent<PixelResponse>) => {
          if (data.kind === 'failed') reject(new StickerFailure(data.code, data.message));
          else resolve(data as Extract<PixelResponse, { kind: K }>);
        };
        worker.onerror = event => {
          event.preventDefault();
          reject(new StickerFailure('composition', event.message));
        };
        worker.onmessageerror = () => reject(new StickerFailure('composition', 'The image worker response could not be read.'));
        // Clone the input bitmap so the caller retains its live source for previews and edits.
        worker.postMessage(request);
      });
    } catch (error) {
      worker.terminate();
      this.pixelWorker = undefined;
      throw error;
    } finally {
      if (onAbort) signal.removeEventListener('abort', onAbort);
      worker.onmessage = worker.onerror = worker.onmessageerror = null;
    }
  }
}
