import type { Failure, Media, Model, Request, Segment, Update } from './transcript';

type Status = 'idle' | 'reading' | 'loading' | 'initializing' | 'running' | 'done' | 'canceled' | 'error';
export type View = {
  file?: File;
  media?: Media;
  trackId?: number;
  model: Model;
  language: string;
  detected?: string;
  status: Status;
  error?: Failure;
  loaded?: number;
  total?: number;
  fraction: number;
  partial: string;
  segments: Segment[];
};

const empty = { status: 'idle', fraction: 0, partial: '', error: undefined, detected: undefined } as const;
export const initial: View = { ...empty, segments: [], model: 'whisper', language: 'auto' };

export class Session {
  private view: View = initial;
  private worker?: Worker;
  private active = false;
  private release?: Promise<void>;
  constructor(private render: (next: View) => void) {}

  private update(change: Partial<View>) {
    this.view = { ...this.view, ...change };
    this.render(this.view);
  }

  open(file: File) {
    if (this.active) this.cancel();
    this.update({ ...empty, segments: [], file, media: undefined, trackId: undefined, status: 'reading' });
    void this.send({ type: 'inspect', file });
  }

  choose(settings: Partial<Pick<View, 'trackId' | 'model' | 'language'>>) {
    if (this.active) return;
    if (settings.model && settings.model !== this.view.model) this.dispose();
    if (!this.view.media) return this.update(settings);
    this.update({ ...empty, segments: [], ...settings });
  }

  start() {
    const { file, media, model, language, trackId } = this.view;
    const track = media?.tracks.find(t => t.id === trackId);
    if (!file || !track || this.active) return;
    this.update({ ...empty, segments: [], status: 'running' });
    void this.send({ type: 'run', file, track, model, language });
  }

  private async send(message: Request) {
    this.active = true;
    const owner = this.view;
    if (this.release) await this.release;
    if (!this.active || owner !== this.view) return;
    try {
      const worker = this.worker ??= new Worker(new URL('./transcribe.worker.ts', import.meta.url), { type: 'module' });
      worker.onmessage = ({ data }: MessageEvent<Update>) => {
        if (this.worker === worker && this.active) this.receive(data);
      };
      worker.onerror = () => {
        if (this.worker === worker) this.fail('inference');
      };
      worker.postMessage(message);
    } catch { this.fail('inference'); }
  }

  private receive(message: Update) {
    switch (message.type) {
      case 'media':
        this.active = false;
        return this.update({ media: message.media, trackId: message.media.primary, status: 'idle' });
      case 'loading':
        return this.update({ status: 'loading', loaded: message.loaded, total: message.total });
      case 'initializing':
        return this.update({ status: 'initializing' });
      case 'progress':
        return this.update({ status: 'running', fraction: message.fraction });
      case 'partial':
        return this.update({ partial: message.text });
      case 'confirmed':
        return this.update({ segments: this.view.segments.concat(message.segments), partial: '', detected: message.language });
      case 'done':
        this.active = false;
        return this.update({ status: 'done', fraction: 1, partial: '' });
      case 'error':
        return this.fail(message.reason);
    }
  }

  private fail(error: Failure) {
    this.stop();
    this.update({ status: 'error', error, partial: '' });
  }

  // Native inference can block the event loop. Terminate the entire worker
  // subtree on interruption and keep only already committed segments.
  private stop() {
    this.active = false;
    this.worker?.terminate();
    this.worker = undefined;
  }

  cancel() {
    this.stop();
    this.update({ status: 'canceled', partial: '' });
  }

  dispose() {
    if (this.active) return this.stop();
    const worker = this.worker;
    if (!worker) return;
    this.worker = undefined;
    this.release = new Promise<void>(resolve => {
      const finish = () => { worker.terminate(); resolve(); };
      worker.onmessage = finish;
      worker.onerror = finish;
      worker.postMessage({ type: 'release' });
    });
  }
}
