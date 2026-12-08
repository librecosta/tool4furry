import type { Failure } from '../background-remover/protocol';
import { ImageFailure } from '../image/types';
import { StickerProcessor, type StickerMask, type StickerProgress, type StickerSource } from './processing';
import type { StickerOutput } from './encoding';
import { canEncodeRange, selectedRange, type MediaSource, type TimeRange, type VideoOutput, type VideoSettings } from './animation-spec';
import { defaultStickerTarget, defaultStickerWorkflow, defaultWebpQuality, StickerFailure, type StickerSettings, type StickerTarget, type StickerWorkflow } from './spec';
import {
  compositionKey, encodingKey, initialGeometry, stickerFields, stickerSettings, targetEffects,
  type StickerField, type StickerFields, type StickerGeometry, type StickerScope,
} from './settings';

type Issue = 'animated' | 'staticOnly' | 'mediaDecode' | 'rangeLong' | 'rangeShort' | 'videoEncode' |
  'tooLarge' | 'decodeError' | 'foreground' | 'compositionError' | 'inferenceError' | 'encodeError' | 'cancelled';
type State = 'queued' | 'processing' | 'ready' | 'adjustment' | 'failed' | 'cancelled';
type Workspace = { workflow: StickerWorkflow; target: StickerTarget; global: StickerFields };
type Local = { fields: Partial<StickerFields>; geometry: StickerGeometry };
type Plan = { settings: StickerSettings; compose: string; encode: string; video?: VideoSettings };
export type StickerSourcePreview = { blob: Blob; width: number; height: number };
export type StickerItem = {
  id: number;
  revision: number;
  file: File;
  name: string;
  source?: StickerSourcePreview;
  media?: MediaSource;
  preview?: Blob;
  composition?: ImageData;
  output?: StickerOutput | VideoOutput;
  progress?: StickerProgress;
  state: State;
  issue?: Issue;
  wasmRetry?: boolean;
  local: Local;
};
type Item = StickerItem & {
  version: number;
  plan: Plan;
  pending: boolean;
  invalid?: boolean;
  kind?: 'static' | 'animation';
  segmented?: { model: StickerFields['model']; mask?: StickerMask };
  compositionFor?: string;
  force?: boolean;
  wasm?: boolean;
};
type LocalEdit = { id: number; revision: number; local: Local; name?: string };
type Edit = { workspace?: Workspace; locals?: LocalEdit[] };
type Entry = { before: Edit; after: Edit };
type Job = { item: Item; version: number; cancelled?: boolean };

export type StickerView = Workspace & {
  items: StickerItem[];
  current?: StickerItem;
  active?: StickerItem;
  canUndo: boolean;
  canRedo: boolean;
};

const localDefaults = (): Local => ({ fields: {}, geometry: initialGeometry });
const workspaceDefaults = (): Workspace => ({
  workflow: defaultStickerWorkflow, target: defaultStickerTarget, global: stickerFields(defaultStickerWorkflow),
});

function issueFor(error: unknown, phase?: StickerProgress['phase']): Issue {
  if (error instanceof StickerFailure) {
    if (error.code === 'empty-foreground') return 'foreground';
    return error.code === 'inference' ? 'inferenceError' : 'compositionError';
  }
  if (phase === 'decoding') {
    return error instanceof ImageFailure && ['bytes', 'dimensions'].includes(error.code) ? 'tooLarge' : 'decodeError';
  }
  if (phase === 'composing') return 'compositionError';
  if (phase === 'segmenting') return 'inferenceError';
  return 'encodeError';
}

export const mediaKey = ({ id, revision }: StickerItem) => id + ':' + revision;

export class StickerSession {
  private workspace = workspaceDefaults();
  private items: Item[] = [];
  private currentId?: number;
  private nextId = 0;
  private active?: Job;
  private running = false;
  private disposed = false;
  private decoded?: { item: Item; source: StickerSource };
  private readonly undoStack: Entry[] = [];
  private readonly redoStack: Entry[] = [];
  private gesture?: Edit;
  private readonly processor = new StickerProcessor(progress => {
    const job = this.active;
    if (job && this.isLatest(job)) {
      job.item.progress = progress;
      this.publish();
    }
  });
  view: StickerView = { ...this.workspace, items: [], canUndo: false, canRedo: false };

  constructor(private readonly onChange: (view: StickerView) => void) {}

  private makePlan(local: Local): Plan {
    const fields = { ...this.workspace.global, ...local.fields };
    const settings = stickerSettings(fields, local.geometry, this.workspace.target);
    if (this.workspace.workflow === 'animation') {
      settings.removal = { model: 'original' };
      const video = { fps: fields.fps, speed: fields.speed, bitrate: fields.bitrate };
      return { settings, video, compose: compositionKey(settings), encode: JSON.stringify([video, local.geometry.range]) };
    }
    return { settings, compose: compositionKey(settings), encode: encodingKey(settings.encoding) };
  }

  private find(id: number) {
    return this.items.find(item => item.id === id);
  }

  private publish() {
    if (this.disposed) return;
    const items = this.items.map(({ id, revision, file, name, source, media, preview, composition, output, progress,
      state, issue, wasmRetry, local }) => ({
      id, revision, file, name, source, media, preview, composition, output, progress, state, issue, wasmRetry, local,
    }));
    this.view = { ...this.workspace, items, current: items.find(item => item.id === this.currentId),
      active: items.find(item => item.id === this.active?.item.id && item.state === 'processing'),
      canUndo: !!this.gesture || this.undoStack.length > 0, canRedo: this.redoStack.length > 0 };
    this.onChange(this.view);
  }

  private request(item: Item) {
    item.version++;
    item.pending = true;
    item.output = undefined;
    item.progress = undefined;
    item.issue = undefined;
    item.wasmRetry = false;
    item.state = 'queued';
  }

  private newItem(file: File, id = ++this.nextId, revision = 0, local = localDefaults(), name = ''): Item {
    return { id, revision, file, name, local, state: 'queued', pending: true, version: 0, plan: this.makePlan(local) };
  }

  add(files: readonly File[]) {
    if (!files.length) return;
    const added = files.map(file => this.newItem(file));
    this.items.push(...added);
    this.currentId ??= added[0].id;
    this.schedule();
  }

  replace(id: number, file: File) {
    const item = this.find(id);
    if (!item) return;
    this.commitGesture();
    if (this.active?.item === item) this.interrupt();
    if (!this.running && this.workspace.workflow === 'animation') this.processor.releaseAnimation();
    if (!this.running && this.decoded?.item === item) this.releaseSource();
    this.items = this.items.map(old => old === item
      ? this.newItem(file, id, item.revision + 1, { ...item.local, geometry: initialGeometry }, item.name)
      : old);
    this.schedule();
  }

  remove(ids: ReadonlySet<number>) {
    if (!ids.size) return;
    this.commitGesture();
    if (this.active && ids.has(this.active.item.id)) this.interrupt();
    if (!this.running && this.workspace.workflow === 'animation') this.processor.releaseAnimation();
    if (!this.running && this.decoded && ids.has(this.decoded.item.id)) this.releaseSource();
    const index = this.items.findIndex(item => item.id === this.currentId);
    this.items = this.items.filter(item => !ids.has(item.id));
    if (!this.items.some(item => item.id === this.currentId)) {
      this.currentId = this.items[Math.min(Math.max(0, index), this.items.length - 1)]?.id;
    }
    this.schedule();
  }

  select(id: number) {
    if (id === this.currentId || !this.find(id)) return;
    this.commitGesture();
    this.currentId = id;
    if (!this.running && this.decoded?.item.id !== id) this.releaseSource();
    this.schedule();
  }

  move(id: number, index: number) {
    const from = this.items.findIndex(item => item.id === id);
    if (from < 0 || index < 0 || index >= this.items.length || from === index) return;
    const [item] = this.items.splice(from, 1);
    this.items.splice(index, 0, item);
    this.publish();
  }

  rename(id: number, name: string) {
    const item = this.find(id);
    if (!item || item.name === name) return;
    item.name = name;
    this.publish();
  }

  private localEdit(item: Item, local: Local): Edit {
    return { locals: [{ id: item.id, revision: item.revision, local }] };
  }

  setField<K extends StickerField>(scope: StickerScope, field: K, value: StickerFields[K], live = false) {
    if (scope === 'global') {
      if (this.workspace.global[field] === value) return;
      this.edit({ workspace: { ...this.workspace, global: { ...this.workspace.global, [field]: value } } }, live);
      return;
    }
    const item = this.currentId === undefined ? undefined : this.find(this.currentId);
    if (!item) return;
    const override = item.local.fields[field];
    if ((override === undefined ? this.workspace.global[field] : override) === value) return;
    this.edit(this.localEdit(item, { ...item.local, fields: { ...item.local.fields, [field]: value } }), live);
  }

  setSingleFormat(format: StickerFields['format']) {
    const item = this.currentId === undefined ? undefined : this.find(this.currentId);
    if (!item) return;
    const { quality } = { ...this.workspace.global, ...item.local.fields };
    if (format !== 'webp' || quality !== null) {
      this.setField('current', 'format', format);
      return;
    }
    this.edit(this.localEdit(item, { ...item.local, fields: { ...item.local.fields, format, quality: defaultWebpQuality } }));
  }

  inherit(field: StickerField) {
    const item = this.view.current && this.find(this.view.current.id);
    if (!item || !Object.hasOwn(item.local.fields, field)) return;
    const fields = { ...item.local.fields };
    delete fields[field];
    this.edit(this.localEdit(item, { ...item.local, fields }));
  }

  setGeometry(geometry: Partial<StickerGeometry>, live = false) {
    const item = this.view.current && this.find(this.view.current.id);
    if (item) this.edit(this.localEdit(item, { ...item.local, geometry: { ...item.local.geometry, ...geometry } }), live);
  }

  setRange(id: number, range?: TimeRange, speed?: number, live = false) {
    const item = this.find(id);
    if (!item?.media) return;
    const geometry = { ...item.local.geometry, range };
    const fields = speed === undefined || speed === (item.local.fields.speed ?? this.workspace.global.speed)
      ? item.local.fields : { ...item.local.fields, speed };
    const previous = item.local.geometry.range;
    if (previous?.start === range?.start && previous?.end === range?.end && fields === item.local.fields) return;
    this.edit(this.localEdit(item, { geometry, fields }), live);
  }

  setWorkflow(workflow: StickerWorkflow) {
    if (workflow !== this.workspace.workflow) this.edit({ workspace: { ...this.workspace, workflow, global: stickerFields(workflow) } });
  }

  setTarget(target: StickerTarget) {
    if (target !== this.workspace.target) this.edit({ workspace: { ...this.workspace, target } });
  }

  reset(scope: StickerScope | 'all') {
    const item = this.view.current && this.find(this.view.current.id);
    if (scope === 'current') {
      if (item) this.edit({ locals: [{ id: item.id, revision: item.revision, local: localDefaults(), name: '' }] });
      return;
    }
    this.edit({ workspace: { ...this.workspace, global: stickerFields(this.workspace.workflow) },
      locals: scope === 'all' ? this.items.map(({ id, revision }) => ({ id, revision, local: localDefaults() })) : undefined });
  }

  private snapshot(edit: Edit): Edit {
    return {
      workspace: edit.workspace ? this.workspace : undefined,
      locals: edit.locals?.flatMap(({ id, revision, name }) => {
        const item = this.find(id);
        return item?.revision === revision ? [{ id, revision, local: item.local, name: name === undefined ? undefined : item.name }] : [];
      }),
    };
  }

  private apply(edit: Edit, forceRemoval?: Item) {
    const wasAnimation = this.workspace.workflow === 'animation';
    if (edit.workspace) this.workspace = edit.workspace;
    const switchedMedium = wasAnimation !== (this.workspace.workflow === 'animation');
    if (switchedMedium) this.interrupt();
    for (const { id, revision, local, name } of edit.locals ?? []) {
      const item = this.find(id);
      if (item?.revision !== revision) continue;
      item.local = local;
      if (name !== undefined) item.name = name;
    }
    for (const item of this.items) {
      const plan = this.makePlan(item.local);
      const previous = item.plan;
      item.plan = plan;
      if (switchedMedium) {
        item.preview = undefined;
        item.invalid = false;
        this.request(item);
        continue;
      }
      if (previous.settings.removal.model !== plan.settings.removal.model) {
        item.segmented = undefined;
        item.force = item.wasm = undefined;
        if (item !== forceRemoval && this.active?.item === item && item.progress?.phase === 'segmenting') this.interrupt();
      }
      if (item === forceRemoval) this.requestRemoval(item, false);
      else if (!item.invalid && (previous.compose !== plan.compose || previous.encode !== plan.encode)) {
        if (plan.video && this.active?.item === item) this.interrupt();
        this.request(item);
      }
    }
    this.schedule();
  }

  private remember(entry: Entry) {
    this.undoStack.push(entry);
    if (this.undoStack.length > 40) this.undoStack.shift();
    this.redoStack.length = 0;
  }

  private edit(after: Edit, live = false, forceRemoval?: Item) {
    if (live) this.gesture ??= this.snapshot(after);
    else {
      this.commitGesture();
      this.remember({ before: this.snapshot(after), after });
    }
    this.apply(after, forceRemoval);
  }

  commitGesture() {
    if (!this.gesture) return;
    this.remember({ before: this.gesture, after: this.snapshot(this.gesture) });
    this.gesture = undefined;
    this.schedule();
  }

  undo() {
    this.commitGesture();
    const entry = this.undoStack.pop();
    if (!entry) return;
    this.redoStack.push(entry);
    this.apply(entry.before);
  }

  redo() {
    const entry = this.redoStack.pop();
    if (!entry) return;
    this.undoStack.push(entry);
    this.apply(entry.after);
  }

  retry(ids: ReadonlySet<number>) {
    for (const item of this.items) {
      if (ids.has(item.id) && !item.invalid && (item.state === 'failed' || item.state === 'cancelled')) this.request(item);
    }
    this.schedule();
  }

  rerun(id: number, wasm = false) {
    const item = this.find(id);
    if (!item || item.invalid || item.plan.video || item.kind === 'animation') return;
    if (item.plan.settings.removal.model === 'original') {
      if (wasm) return;
      const fields = { ...item.local.fields, model: 'u2netp' as const };
      this.edit(this.localEdit(item, { ...item.local, fields }), false, item);
      return;
    }
    this.commitGesture();
    this.requestRemoval(item, wasm);
    this.schedule();
  }

  private requestRemoval(item: Item, wasm: boolean) {
    if (this.active?.item === item) this.interrupt();
    item.force = true;
    item.wasm = wasm;
    item.segmented = undefined;
    item.compositionFor = undefined;
    this.request(item);
  }

  cancel(ids: ReadonlySet<number>) {
    for (const item of this.items) {
      if (!ids.has(item.id) || (item.state !== 'queued' && item.state !== 'processing')) continue;
      if (this.active?.item === item) this.interrupt();
      item.pending = false;
      item.state = 'cancelled';
      item.issue = 'cancelled';
      item.progress = undefined;
    }
    this.publish();
  }

  private interrupt() {
    if (!this.active) return;
    this.active.cancelled = true;
    this.processor.cancel();
  }

  dispose() {
    this.disposed = true;
    this.interrupt();
    this.processor.dispose();
    if (!this.running) this.releaseSource();
  }

  private releaseSource() {
    this.decoded?.source.close();
    this.decoded = undefined;
  }

  private schedule() {
    this.publish();
    if (!this.running && (this.workspace.workflow !== 'animation' || this.items.length === 0)) this.processor.releaseAnimation();
    if (!this.running && !this.disposed) void this.drain();
  }

  private next() {
    const current = this.items.find(item => item.id === this.currentId);
    if (this.gesture) return !current?.plan.video && current?.pending && current.compositionFor !== current.plan.compose ? current : undefined;
    return current?.pending ? current : this.items.find(item => item.pending);
  }

  private isPresent(job: Job) {
    return !this.disposed && !job.cancelled && this.find(job.item.id) === job.item;
  }

  private isLatest(job: Job) {
    return this.isPresent(job) && job.item.version === job.version;
  }

  private async drain() {
    this.running = true;
    let item: Item | undefined;
    while (!this.disposed && (item = this.next())) {
      const job = { item, version: item.version };
      this.active = job;
      item.state = 'processing';
      item.progress = undefined;
      this.publish();
      try {
        await this.run(job);
      } catch (error) {
        if (this.isLatest(job)) this.fail(item, error);
      } finally {
        if (this.isLatest(job)) item.progress = undefined;
        this.active = undefined;
        if (this.disposed || this.decoded?.item.id !== this.currentId || !this.isPresent(job)) this.releaseSource();
        this.publish();
      }
    }
    this.running = false;
    if (this.workspace.workflow !== 'animation' || this.items.length === 0) this.processor.releaseAnimation();
  }

  private fail(item: Item, error: unknown) {
    const phase = item.progress?.phase;
    const infer = item.progress?.phase === 'segmenting' ? item.progress.inference : undefined;
    const failure = error instanceof Error ? error.cause as Failure | undefined : undefined;
    item.issue = item.plan.video && !(error instanceof StickerFailure)
      ? phase === 'decoding' ? 'mediaDecode' : phase === 'encoding' || phase === 'validating' ? 'videoEncode' : 'compositionError'
      : issueFor(error, phase);
    item.invalid = phase === 'decoding';
    item.state = 'failed';
    item.pending = false;
    item.wasmRetry = infer?.selection.backend === 'webgpu' &&
      ['unsupported', 'initialization', 'inference', 'device-lost'].includes(failure?.code ?? '');
  }

  private async open(job: Job) {
    const { item } = job;
    if (this.decoded?.item === item) return this.decoded.source;
    this.releaseSource();
    const intake = await this.processor.read(item.file);
    if (!this.isPresent(job)) {
      if (intake.status === 'static') intake.source.close();
      return;
    }
    if (intake.status === 'non-static') {
      item.issue = intake.reason === 'unconfirmed' ? 'decodeError' : 'animated';
      item.kind = intake.reason === 'unconfirmed' ? undefined : 'animation';
      item.invalid = intake.reason === 'unconfirmed';
      item.state = 'failed';
      item.pending = false;
      return;
    }
    const { source } = intake;
    item.kind = 'static';
    this.decoded = { item, source };
    item.source ??= { blob: source.blob, width: source.bitmap.width, height: source.bitmap.height };
    this.publish();
    return source;
  }

  private async run(job: Job) {
    const { item } = job;
    const plan = item.plan;
    if (plan.video) {
      await this.runAnimation(job, plan.video);
      return;
    }
    if (item.kind === 'animation') {
      item.issue = 'animated';
      item.state = 'failed';
      item.pending = false;
      return;
    }
    const { removal, composition, target, encoding } = plan.settings;
    if (!item.composition || item.compositionFor !== plan.compose) {
      const source = await this.open(job);
      if (!source || !this.isPresent(job) || item.plan.settings.removal.model !== removal.model) return;
      if (item.segmented?.model !== removal.model) {
        const mask = await this.processor.segment(source, { ...removal, force: !!item.force, backend: item.wasm ? 'wasm' : undefined });
        if (!this.isPresent(job) || item.plan.settings.removal.model !== removal.model) return;
        item.segmented = { model: removal.model, mask };
        item.force = false;
      }
      if (item.plan.compose !== plan.compose) return;
      const pixels = await this.processor.compose(source, target, targetEffects(composition, target), item.segmented.mask);
      if (!this.isPresent(job) || item.plan.compose !== plan.compose) return;
      item.composition = pixels;
      item.compositionFor = plan.compose;
      this.publish();
    }
    if (!this.isLatest(job)) return;
    if (this.gesture) {
      item.state = 'queued';
      return;
    }
    const output = await this.processor.encode(item.composition, target, encoding);
    if (!this.isLatest(job)) return;
    item.output = output;
    item.preview = output.blob;
    item.state = output.status === 'ready' ? 'ready' : 'adjustment';
    item.pending = false;
  }

  private async runAnimation(job: Job, video: VideoSettings) {
    const { item } = job;
    if (item.kind === 'static') {
      item.issue = 'staticOnly';
      item.state = 'failed';
      item.pending = false;
      return;
    }
    const key = mediaKey(item);
    const media = item.media ?? await this.processor.inspectAnimation(item.file, key);
    if (!this.isLatest(job)) return;
    if (!media) {
      item.kind = 'static';
      item.issue = 'staticOnly';
      item.state = 'failed';
      item.pending = false;
      return;
    }
    item.kind = 'animation';
    item.media = media;
    const range = selectedRange(media.duration, item.local.geometry.range);
    const limitation = canEncodeRange(range, video, media.duration);
    if (limitation) {
      item.issue = limitation;
      item.state = 'adjustment';
      item.pending = false;
      return;
    }
    this.publish();
    const { target, composition } = item.plan.settings;
    const output = await this.processor.encodeAnimation({
      kind: 'encode', key, file: item.file, range, target, composition: targetEffects(composition, target), video,
    });
    if (!this.isLatest(job)) return;
    item.output = output;
    item.preview = output.poster;
    item.state = output.status === 'ready' ? 'ready' : 'adjustment';
    item.pending = false;
  }
}
