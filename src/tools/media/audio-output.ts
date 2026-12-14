import { FlacOutputFormat, Mp3OutputFormat, Mp4OutputFormat, OggOutputFormat,
  StreamTarget, WavOutputFormat, type StreamTargetChunk } from 'mediabunny';
import type { Format } from './formats';
import mp3WorkerUrl from '../../../node_modules/@mediabunny/mp3-encoder/dist/bundles/mediabunny-mp3-encoder.worker.js?url&no-inline';
import flacWorkerUrl from '../../../node_modules/@mediabunny/flac-encoder/dist/bundles/mediabunny-flac-encoder.worker.js?url&no-inline';

export const containers = {
  mp3: () => new Mp3OutputFormat(),
  wav: (large: boolean) => new WavOutputFormat({ large }),
  flac: () => new FlacOutputFormat(),
  m4a: () => new Mp4OutputFormat({ fastStart: false }),
  ogg: () => new OggOutputFormat(),
};

export async function supportsAudioWasm() {
  try {
    // Compile a small i8x16.splat module to check SIMD and Worker CSP together.
    await WebAssembly.compile(Uint8Array.of(
      0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123,
      3, 2, 1, 0, 10, 8, 1, 6, 0, 65, 0, 253, 15, 11,
    ));
    return true;
  } catch { return false; }
}

export async function prepareEncoder(format: Format) {
  if (format === 'mp3') {
    const { registerMp3Encoder } = await import('@mediabunny/mp3-encoder');
    Reflect.set(globalThis, Symbol.for('@mediabunny/mp3-encoder:workerUrl'), new URL(mp3WorkerUrl, location.origin));
    registerMp3Encoder();
  }
  if (format === 'flac') {
    const { registerFlacEncoder } = await import('@mediabunny/flac-encoder');
    Reflect.set(globalThis, Symbol.for('@mediabunny/flac-encoder:workerUrl'), new URL(flacWorkerUrl, location.origin));
    registerFlacEncoder();
  }
}

export class OutputLimitError extends Error {}

export class BlobOutput {
  constructor(private readonly limit: number) {}
  private static readonly blockSize = 1024 * 1024;
  private readonly blocks: Uint8Array<ArrayBuffer>[] = [];
  private size = 0;

  write({ data, position }: StreamTargetChunk) {
    if (position + data.length > this.limit) throw new OutputLimitError();
    const blockSize = BlobOutput.blockSize;
    let offset = 0;
    while (offset < data.length) {
      const index = Math.floor(position / blockSize), local = position % blockSize;
      const chunk = this.blocks[index] ??= new Uint8Array(blockSize);
      const count = Math.min(blockSize - local, data.length - offset);
      chunk.set(data.subarray(offset, offset + count), local);
      position += count;
      offset += count;
    }
    this.size = Math.max(this.size, position);
  }

  finish(type: string) {
    const blockSize = BlobOutput.blockSize;
    return new Blob(Array.from({ length: Math.ceil(this.size / blockSize) }, (_, index) =>
      (this.blocks[index] ?? new Uint8Array(blockSize)).subarray(0, Math.min(blockSize, this.size - index * blockSize))),
    { type });
  }
}

export function audioTarget(signal: AbortSignal, write: (chunk: StreamTargetChunk) => void | Promise<void>) {
  return new StreamTarget(new WritableStream({
    write: (chunk: StreamTargetChunk) => {
      signal.throwIfAborted();
      return write(chunk);
    },
  }), { chunked: true, chunkSize: 1024 * 1024 });
}
