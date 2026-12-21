import type { FileTaskStatus } from '../../ui/FileTaskList';
import { pickAudioFile } from '../media/audio-file';
import { blobBudget } from '../media/formats';
import {
  createProcessingState, replaceSource, setRecommendedPreset, setToolMode, updateSettings, type ToolMode,
} from '../processing-state';
import { bitrates, lossy, plan, recommended, samePlan, sameSettings,
  type Capabilities, type Choice, type Clip, type Stage, type Issue, type Media, type Result, type Settings, type Track } from './core';
import { MediaWorker } from './task';

export type Task = {
  id: string; file: File; media?: Media; track?: Track; status: FileTaskStatus;
  clips?: Partial<Record<number, Clip>>; stage?: Stage; saveAs?: string; canceled?: boolean; progress?: number; error?: Issue; result?: Result;
};
export function activeClip(task: Task, format: Choice) {
  return task.track && format !== 'original' ? task.clips?.[task.track.id] : undefined;
}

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
  error: undefined, progress: undefined, stage: undefined, saveAs: undefined, canceled: false,
});

export class Session {
  private readonly worker = new MediaWorker();
  private readonly formats = new Map<Choice, Settings>();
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

  chooseFormat(format: Choice) {
    const saved = this.formats.get(format);
    if (saved) this.configure(saved);
    else this.preset(format);
  }

  restoreSettings() {
    this.formats.clear();
    this.preset(this.view.caps?.wasm ? 'mp3' : 'wav');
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
    this.formats.set(settings.format, settings);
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

  setClip(id: string, trackId: number, clip?: Clip) {
    const task = this.view.tasks.find(t => t.id === id);
    if (!task || task.track?.id !== trackId || this.view.controls.settings.format === 'original') return;
    const previous = task.clips?.[trackId];
    if (previous?.start === clip?.start && previous?.end === clip?.end) return;
    if (this.active?.id === id) this.active.controller.abort();
    this.patch(id, { ...reset(task), clips: { ...task.clips, [trackId]: clip } });
  }

  run(id?: string, saveAs?: string) {
    const { caps, tasks, controls } = this.view;
    if (!caps || this.active) return;
    this.update({ tasks: tasks.map(task => {
      if (id && task.id !== id) return task;
      if (!task.track) return id ? { ...task, status: 'validating', error: undefined } : task;
      if (task.result || task.status === 'processing' ||
          typeof plan(task.track, controls.settings, caps) === 'string') return task;
      return { ...task, status: 'queued', error: undefined, canceled: false, saveAs };
    }) });
    void this.pump();
  }

  cancel(id?: string) {
    const { tasks } = this.view;
    if (this.active && (!id || id === this.active.id)) this.active.controller.abort();
    this.update({ tasks: tasks.map(task =>
      (!id || id === task.id) && (task.status === 'queued' || task.status === 'processing')
        ? { ...reset(task), canceled: true, saveAs: task.saveAs } : task) });
  }

  private async pump() {
    if (!this.view.caps || this.active || this.disposed) return;
    while (!this.disposed) {
      const { tasks, controls, caps } = this.view;
      const task = tasks.find(t => t.status === 'validating' || t.status === 'queued');
      if (!task) break;
      const { id, file, track, saveAs } = task;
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
          const budget = blobBudget - tasks.reduce((sum, t) => sum + (t.result?.blob?.size ?? 0), 0);
          this.update({ running: true });
          this.patch(id, { status: 'processing', progress: 0 });
          // For direct delivery pump starts synchronously in the row button's user gesture.
          let handle: FileSystemFileHandle | undefined;
          if (saveAs) {
            try {
              handle = await pickAudioFile(saveAs, spec.format);
            } catch (error) {
              if (error instanceof DOMException && error.name === 'AbortError') {
                if (!signal.aborted) this.patch(id, reset(task));
                continue;
              }
              throw 'write';
            }
          }
          if (signal.aborted) continue;
          const result = await this.worker.run({ type: 'extract', file, trackId: track.id, spec, budget,
            clip: activeClip(task, controls.settings.format), handle }, signal, {
            progress: progress => { if (!signal.aborted) this.patch(id, { progress }); },
            stage: stage => { if (!signal.aborted) this.patch(id, { stage }); },
          });
          if (!signal.aborted) this.patch(id, { status: 'ready', result, stage: undefined, saveAs: undefined, progress: 1 });
        }
      } catch (error) {
        if (!signal.aborted) this.patch(id, { status: 'error', stage: undefined, error: typeof error === 'string' ? error as Issue : 'worker' });
      } finally {
        this.active = undefined;
        if (this.disposed) this.worker.dispose();
      }
    }
    if (this.view.running) this.update({ running: false });
  }

  dispose() {
    this.disposed = true;
    // Let an open writable abort before terminating its worker. The task has a termination timeout.
    if (this.active) this.active.controller.abort();
    else this.worker.dispose();
  }
}
