import type { FileTaskStatus } from '../../ui/FileTaskList';
import { blobBudget } from '../media/formats';
import {
  createProcessingState, replaceSource, setRecommendedPreset, setToolMode, updateSettings, type ToolMode,
} from '../processing-state';
import { bitrates, lossy, plan, recommended, samePlan, sameSettings,
  type Capabilities, type Choice, type Issue, type Media, type Result, type Settings, type Track } from './core';
import { MediaWorker } from './task';

export type Task = {
  id: string; file: File; media?: Media; track?: Track; status: FileTaskStatus;
  progress?: number; error?: Issue; result?: Result;
};
const initial = createProcessingState<Settings, never>(recommended('mp3'));
export type View = {
  tasks: Task[];
  controls: typeof initial;
  caps?: Capabilities;
  running: boolean;
  failed?: boolean;
};

const reset = (task: Task): Task => ({
  ...task, result: undefined, status: task.result || task.status === 'stale' ? 'stale' : 'idle',
  error: undefined, progress: undefined,
});

export class Session {
  private readonly worker = new MediaWorker();
  private sequence = 0;
  private active?: { id: string; controller: AbortController };
  private disposed = false;
  private view: View = { controls: initial, tasks: [], running: false };

  constructor(private readonly publish: (view: View) => void) {}

  private update(patch: Partial<View>) {
    this.view = { ...this.view, ...patch };
    if (!this.disposed) this.publish(this.view);
  }

  private patch(id: string, patch: Partial<Task>) {
    this.update({ tasks: this.view.tasks.map(task => task.id === id ? { ...task, ...patch } : task) });
  }

  async start() {
    this.update({ failed: false });
    try {
      const caps = await this.worker.run({ type: 'capabilities' }, new AbortController().signal);
      if (this.disposed) return;
      const format = caps.wasm ? 'mp3' : 'wav';
      this.update({ caps, controls: createProcessingState(recommended(format)), failed: false });
      void this.pump();
    } catch {
      this.update({ failed: true });
    }
  }

  add(files: File[]) {
    const added = files.map((file): Task => ({ id: String(++this.sequence), file, status: 'validating' }));
    this.update({ tasks: [...this.view.tasks, ...added], controls: replaceSource(this.view.controls) });
    void this.pump();
  }

  remove(id: string) {
    if (this.active?.id === id) this.active.controller.abort();
    this.update({ tasks: this.view.tasks.filter(task => task.id !== id) });
  }

  mode(mode: ToolMode) {
    this.update({ controls: setToolMode(this.view.controls, mode) });
  }

  preset(format: Choice, high = false) {
    const { settings } = recommended(format, high);
    const rates = bitrates(format, this.view.caps!);
    this.configure(lossy(format) && !rates.includes(settings.bitrate)
      ? { ...settings, bitrate: rates[0] } : settings);
  }

  configure(settings: Settings) {
    const { controls, tasks, caps } = this.view;
    if (!caps || sameSettings(settings, controls.settings)) return;
    const next = updateSettings(setRecommendedPreset(controls, recommended(settings.format)), settings, sameSettings);
    this.update({ controls: next, tasks: tasks.map(task => {
      if (!task.track || samePlan(plan(task.track, settings, caps), plan(task.track, controls.settings, caps))) return task;
      if (this.active?.id === task.id) this.active.controller.abort();
      return reset(task);
    }) });
  }

  select(id: string, trackId: number) {
    const task = this.view.tasks.find(t => t.id === id);
    const track = task?.media?.tracks.find(t => t.id === trackId);
    if (!task || !track || trackId === task.track?.id) return;
    if (this.active?.id === id) this.active.controller.abort();
    this.patch(id, { ...reset(task), track });
  }

  run(id?: string) {
    const { caps, tasks, controls } = this.view;
    if (!caps) return;
    this.update({ tasks: tasks.map(task => {
      if (id && task.id !== id) return task;
      if (!task.track) return id ? { ...task, status: 'validating', error: undefined } : task;
      if (task.result || task.status === 'processing' ||
          typeof plan(task.track, controls.settings, caps) === 'string') return task;
      return { ...task, status: 'queued', error: undefined };
    }) });
    void this.pump();
  }

  cancel() {
    const { tasks } = this.view;
    this.active?.controller.abort();
    this.update({ tasks: tasks.map(task =>
      task.status === 'queued' || task.status === 'processing' ? reset(task) : task) });
  }

  private async pump() {
    if (!this.view.caps || this.active || this.disposed) return;
    while (!this.disposed) {
      const { tasks, controls, caps } = this.view;
      const task = tasks.find(t => t.status === 'validating' || t.status === 'queued');
      if (!task) break;
      const { id, file, track } = task;
      const controller = new AbortController();
      const { signal } = controller;
      this.active = { id, controller };
      try {
        if (!track) {
          const media = await this.worker.run({ type: 'inspect', file }, signal);
          if (!signal.aborted)
            this.patch(id, { status: 'idle', media, track: media.tracks.find(t => t.id === media.primary) });
        } else {
          const spec = plan(track, controls.settings, caps!);
          if (typeof spec === 'string') throw spec;
          const budget = blobBudget - tasks.reduce((sum, t) => sum + (t.result?.blob.size ?? 0), 0);
          this.update({ running: true });
          this.patch(id, { status: 'processing', progress: 0 });
          const result = await this.worker.run({ type: 'extract', file, trackId: track.id, spec, budget },
            signal, progress => this.patch(id, { progress }));
          if (!signal.aborted) this.patch(id, { status: 'ready', result, progress: 1 });
        }
      } catch (error) {
        if (!signal.aborted) this.patch(id, { status: 'error', error: typeof error === 'string' ? error as Issue : 'worker' });
      } finally {
        this.active = undefined;
      }
    }
    if (this.view.running) this.update({ running: false });
  }

  dispose() {
    this.disposed = true;
    this.active?.controller.abort();
    this.worker.dispose();
  }
}
