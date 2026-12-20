import { formats, type Format } from './formats';

type SavePicker = (options: { suggestedName: string; types: {
  description: string; accept: Record<string, string[]>;
}[] }) => Promise<FileSystemFileHandle>;

export function savePicker() {
  return typeof window === 'undefined' ? undefined :
    (window as Window & { showSaveFilePicker?: SavePicker }).showSaveFilePicker;
}

export function pickAudioFile(name: string, format: Format) {
  return savePicker()!.call(window, {
    suggestedName: name,
    types: [{ description: format.toUpperCase(), accept: { [formats[format].mime]: ['.' + format] } }],
  });
}

export class AudioWriteError extends Error {}
type Write = (position: number, data: Uint8Array<ArrayBuffer>) => Promise<void>;

export async function writeAudioFile(handle: FileSystemFileHandle, signal: AbortSignal,
  produce: (write: Write) => Promise<void>, closing?: () => void) {
  signal.throwIfAborted();
  const stream = await handle.createWritable().catch(() => { throw new AudioWriteError(); });
  try {
    signal.throwIfAborted();
    await produce(async (position, data) => {
      signal.throwIfAborted();
      await stream.write({ type: 'write', position, data }).catch(() => { throw new AudioWriteError(); });
    });
    signal.throwIfAborted();
    closing?.();
    await stream.close().catch(() => { throw new AudioWriteError(); });
  } catch (error) {
    await stream.abort().catch(() => {});
    throw error;
  }
}
