import type { Failure, Media, Request, Segment, Update } from './transcript';

type Status = 'idle' | 'reading' | 'loading' | 'initializing' | 'running' | 'done' | 'canceled' | 'error';
export type View = {
  sourceId: number;
  file?: File;
  media?: Media;
  trackId?: number;
  language: string;
  enhance: boolean;
  detected?: string;
  status: Status;
  error?: Failure;
  loaded?: number;
  total?: number;
  fraction: number;
  segments: Segment[];
};

const empty = { status: 'idle' as const, fraction: 0, error: undefined, detected: undefined, segments: [] };
export const initial: View = { ...empty, sourceId: 0, language: 'auto', enhance: false };

export class Session {
  private view = initial;
  private worker?: Worker;
  constructor(private render: (next: View) => void) {}

  private update(change: Partial<View>) {
    this.view = { ...this.view, ...change };
    this.render(this.view);
  }

  remove() {
    if (busy(this.view.status)) this.stop();
    this.update({ ...empty, file: undefined, media: undefined, trackId: undefined });
  }

  open(file: File) {
    if (busy(this.view.status)) this.stop();
    this.update({ ...empty, sourceId: this.view.sourceId + 1, file, media: undefined, trackId: undefined, status: 'reading' });
    this.send({ type: 'inspect', file });
  }

  selectTrack(id: number) {
    if (busy(this.view.status) || id === this.view.trackId) return;
    this.update({ ...empty, trackId: id });
  }

  // Language and gain apply to the next run. Keep existing edits until it starts.
  configure(settings: Partial<Pick<View, 'language' | 'enhance'>>) {
    if (!busy(this.view.status)) this.update(settings);
  }

  start() {
    const { file, media, language, trackId, enhance, status } = this.view;
    const track = media?.tracks.find(t => t.id === trackId);
    if (!file || !track || busy(status)) return;
    this.update({ ...empty, status: 'reading' });
    this.send({ type: 'run', file, track, language, enhance });
  }

  private send(message: Request) {
    try {
      if (!this.worker) {
        const worker = this.worker = new Worker(new URL('./transcribe.worker.ts', import.meta.url), { type: 'module' });
        worker.onmessage = ({ data }: MessageEvent<Update>) => {
          if (this.worker === worker && busy(this.view.status)) this.receive(data);
        };
        worker.onerror = () => {
          if (this.worker === worker) this.fail('inference');
        };
      }
      this.worker.postMessage(message);
    } catch { this.fail('inference'); }
  }

  private receive(message: Update) {
    switch (message.type) {
      case 'media':
        return this.update({ media: message.media, trackId: message.media.primary, status: 'idle' });
      case 'loading':
        return this.update({ status: 'loading', loaded: message.loaded, total: message.total });
      case 'initializing':
        return this.update({ status: 'initializing' });
      case 'progress':
        return this.update({ status: 'running', fraction: message.fraction });
      case 'confirmed':
        return this.update({ segments: this.view.segments.concat(message.segments), detected: message.language });
      case 'done':
        return this.update({ status: 'done', fraction: 1 });
      case 'error':
        return this.fail(message.reason);
    }
  }

  private fail(error: Failure) {
    this.stop();
    this.update({ status: 'error', error });
  }

  private stop() {
    this.worker?.terminate();
    this.worker = undefined;
  }

  cancel() {
    this.stop();
    this.update({ status: 'canceled' });
  }

  dispose() {
    const worker = this.worker;
    if (!worker) return;
    if (busy(this.view.status)) return this.stop();
    this.worker = undefined;
    worker.onmessage = worker.onerror = () => worker.terminate();
    worker.postMessage({ type: 'release' });
  }
}

export function busy(status: Status) {
  return status === 'reading' || status === 'loading' || status === 'initializing' || status === 'running';
}
