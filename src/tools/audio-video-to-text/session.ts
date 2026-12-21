import { originalLines, type Line } from './captions';
import { visible } from './transcript';
import type { Failure, Media, Request, Segment, Update } from './transcript';

type Status = 'idle' | 'reading' | 'loading' | 'initializing' | 'running' | 'done' | 'silent' | 'partial' | 'canceled' | 'error';
type Transcript = { segments: Segment[]; detected?: string };
export type View = Transcript & {
  sourceId: number;
  file?: File;
  inspecting?: File;
  media?: Media;
  trackId?: number;
  language: string;
  enhance: boolean;
  status: Status;
  error?: Failure;
  loaded?: number;
  total?: number;
  fraction: number;
  edited?: Line[];
  replacement?: Transcript;
};

const empty = { inspecting: undefined, status: 'idle' as const, fraction: 0, error: undefined, detected: undefined, segments: [], edited: undefined, replacement: undefined };
export const initial: View = { ...empty, sourceId: 0, language: 'auto', enhance: false };

export class Session {
  private view = initial;
  private worker?: Worker;
  // Only reruns need staging. First runs still expose confirmed segments as they arrive.
  private rerun?: Transcript;
  constructor(private render: (next: View) => void, private rejectFile: (file: File, error: Failure) => void) {}

  private update(change: Partial<View>) {
    this.view = { ...this.view, ...change };
    this.render(this.view);
  }

  remove() {
    if (busy(this.view)) this.stop();
    this.update({ ...empty, file: undefined, media: undefined, trackId: undefined });
  }

  open(file: File) {
    if (busy(this.view)) return;
    // Commit a replacement only after inspection, so a bad drop cannot erase edits.
    this.update({ inspecting: file });
    this.send({ type: 'inspect', file });
  }

  selectTrack(id: number) {
    if (busy(this.view) || id === this.view.trackId) return;
    this.update({ ...empty, trackId: id });
  }

  edit = (edited?: Line[]) => {
    if (!busy(this.view)) this.update({ edited });
  };

  private hasEdits() {
    const { edited, segments } = this.view;
    if (!edited) return false;
    const original = originalLines(segments);
    return edited.length !== original.length || edited.some((line, i) => {
      const base = original[i];
      return line.start !== base.start || line.end !== base.end || line.text !== base.text || line.joinBefore !== base.joinBefore;
    });
  }

  resolveReplacement(useNew: boolean) {
    const { replacement } = this.view;
    if (!replacement) return;
    this.update(useNew
      ? { ...replacement, edited: undefined, replacement: undefined }
      : { replacement: undefined });
  }

  // Language and gain apply to the next run.
  configure(settings: Partial<Pick<View, 'language' | 'enhance'>>) {
    if (!busy(this.view)) this.update(settings);
  }

  start() {
    const { file, media, language, trackId, enhance } = this.view;
    const track = media?.tracks.find(t => t.id === trackId);
    if (!file || !track || busy(this.view) || this.view.replacement) return;
    if (this.view.segments.some(segment => visible(segment.raw.text))) this.rerun = { segments: [] };
    this.update({ ...(this.rerun ? {} : empty), status: 'reading', error: undefined, fraction: 0 });
    this.send({ type: 'run', file, track, language, enhance });
  }

  private send(message: Request) {
    try {
      if (!this.worker) {
        const worker = this.worker = new Worker(new URL('./transcribe.worker.ts', import.meta.url), { type: 'module' });
        worker.onmessage = ({ data }: MessageEvent<Update>) => {
          if (this.worker === worker && busy(this.view)) this.receive(data);
        };
        worker.onerror = () => {
          if (this.worker === worker && busy(this.view)) this.fail('inference');
        };
      }
      this.worker.postMessage(message);
    } catch { this.fail('inference'); }
  }

  private receive(message: Update) {
    switch (message.type) {
      case 'media':
        return this.update({ ...empty, sourceId: this.view.sourceId + 1, file: this.view.inspecting,
          media: message.media, trackId: message.media.primary });
      case 'loading':
        return this.update({ status: 'loading', loaded: message.loaded, total: message.total });
      case 'initializing':
        return this.update({ status: 'initializing' });
      case 'progress':
        return this.update({ status: 'running', fraction: message.fraction });
      case 'confirmed':
        if (this.rerun) {
          this.rerun.segments.push(...message.segments);
          this.rerun.detected = message.language;
          return;
        }
        return this.update({ segments: this.view.segments.concat(message.segments), detected: message.language });
      case 'done': {
        const result = this.rerun;
        this.rerun = undefined;
        if (!result) return this.update({ status: 'done', fraction: 1 });
        if (!result.segments.some(segment => visible(segment.raw.text)))
          return this.update({ status: 'silent', fraction: 1 });
        return this.update({ status: 'done', fraction: 1,
          ...(this.hasEdits() ? { replacement: result } : { ...result, edited: undefined }) });
      }
      case 'error':
        // An unreadable file does not invalidate a previously loaded model.
        if (this.view.inspecting) {
          this.rejectFile(this.view.inspecting, message.reason);
          return this.update({ inspecting: undefined });
        }
        return this.fail(message.reason);
    }
  }

  private fail(error: Failure) {
    this.stop();
    this.update({ inspecting: undefined, status: 'error', error });
  }

  private stop() {
    this.rerun = undefined;
    this.worker?.terminate();
    this.worker = undefined;
  }

  cancel() {
    if (!busy(this.view)) return;
    const partial = !this.rerun && this.view.segments.some(segment => visible(segment.raw.text));
    this.stop();
    this.update(this.view.inspecting ? { inspecting: undefined } : { status: partial ? 'partial' : 'canceled' });
  }

  dispose() {
    const worker = this.worker;
    if (!worker) return;
    if (busy(this.view)) return this.stop();
    this.worker = undefined;
    worker.onmessage = worker.onerror = () => worker.terminate();
    worker.postMessage({ type: 'release' });
  }
}

export function busy({ status, inspecting }: View) {
  return !!inspecting || status === 'reading' || status === 'loading' || status === 'initializing' || status === 'running';
}
