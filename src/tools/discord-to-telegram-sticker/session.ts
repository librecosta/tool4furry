import { StickerSession } from '../telegram-sticker-maker/session';
import type { StickerTarget } from '../telegram-sticker-maker/spec';
import { classifyFile, DiscordImportError, fetchDiscordFile, mergeResource, resourceKey,
  type DiscordResource, type ImportIssue, type MediaLane } from './discord';

export type DiscordEntry = {
  key: string;
  resource?: DiscordResource;
  local?: File;
  name?: string;
  lane?: MediaLane;
  itemId?: number;
  intake?: 'waiting' | 'fetching' | 'reading';
  issue?: ImportIssue;
  gifFallback?: 'queued' | 'tried';
  animatedWebp?: boolean;
};

export class DiscordStickerSession {
  readonly sessions: Record<MediaLane, StickerSession>;
  entries: DiscordEntry[] = [];
  private nextLocal = 0;
  private request?: { entry: DiscordEntry; controller: AbortController };
  private loading = false;
  private converting = false;
  private disposed = false;

  constructor(private readonly change: () => void) {
    this.sessions = {
      static: new StickerSession(change, { workflow: 'artwork', automatic: false }),
      animation: new StickerSession(change, { workflow: 'animation', automatic: false }),
    };
  }

  addResources(resources: readonly DiscordResource[]) {
    const existing = new Map(this.entries.map(entry => [entry.key, entry]));
    let queued = false;
    let renamed = false;
    for (const resource of resources) {
      const key = resourceKey(resource);
      const entry = existing.get(key);
      if (!entry) {
        const added: DiscordEntry = { key, resource, intake: 'waiting' };
        this.entries.push(added);
        existing.set(key, added);
        queued = true;
        continue;
      }
      const previous = entry.resource!;
      entry.resource = mergeResource(previous, resource);
      if (!entry.name && !previous.name && resource.name) {
        if (entry.lane && entry.itemId !== undefined) this.sessions[entry.lane].rename(entry.itemId, resource.name);
        else renamed = true;
      }
      if (resource.animated && !entry.local && entry.lane === 'static' && !entry.gifFallback) {
        this.detach(entry);
        this.queueGif(entry);
        queued = true;
      }
    }
    if (queued) this.startIntake();
    else if (renamed) this.change();
  }

  addFiles(files: readonly File[]) {
    if (!files.length) return;
    for (const local of files) this.entries.push({ key: 'local:' + ++this.nextLocal, local, intake: 'waiting' });
    this.startIntake();
  }

  supplyFile(entry: DiscordEntry, file: File) {
    if (this.request?.entry === entry) this.request.controller.abort();
    this.detach(entry);
    entry.local = file;
    entry.issue = undefined;
    entry.intake = 'waiting';
    this.startIntake();
  }

  retry(entry: DiscordEntry) {
    entry.issue = undefined;
    entry.gifFallback = undefined;
    entry.intake = 'waiting';
    this.startIntake();
  }

  rename(entry: DiscordEntry, name: string) {
    entry.name = name || undefined;
    if (entry.lane && entry.itemId !== undefined) this.sessions[entry.lane].rename(entry.itemId, entry.name ?? this.resourceName(entry));
  }

  remove(entry: DiscordEntry) {
    this.entries = this.entries.filter(value => value !== entry);
    if (this.request?.entry === entry) this.request.controller.abort();
    this.detach(entry);
    this.change();
  }

  setTarget(target: StickerTarget) {
    this.sessions.static.setTarget(target);
    this.sessions.animation.setTarget(target);
    this.process();
  }

  private resourceName(entry: DiscordEntry) {
    return entry.resource?.name ?? entry.resource?.id ?? '';
  }

  private detach(entry: DiscordEntry) {
    const { lane, itemId } = entry;
    entry.lane = undefined;
    entry.itemId = undefined;
    if (lane && itemId !== undefined) this.sessions[lane].remove(new Set([itemId]));
  }

  private put(entry: DiscordEntry, file: File, lane: MediaLane) {
    if (entry.lane !== lane) this.detach(entry);
    const session = this.sessions[lane];
    if (entry.itemId === undefined) {
      const before = this.entries.slice(0, this.entries.indexOf(entry)).filter(value => value.lane === lane).length;
      [entry.itemId] = session.add([file]);
      entry.lane = lane;
      session.move(entry.itemId, before);
    } else session.replace(entry.itemId, file);
    // The Discord name is also retained when the user supplies replacement bytes.
    session.rename(entry.itemId, entry.name ?? this.resourceName(entry));
  }

  private queueGif(entry: DiscordEntry) {
    entry.gifFallback = 'queued';
    entry.intake = 'waiting';
  }

  private startIntake() {
    if (this.disposed) return;
    this.change();
    if (!this.loading) void this.loadImports();
  }

  private async loadImports() {
    this.loading = true;
    try {
      let entry: DiscordEntry | undefined;
      while (!this.disposed && (entry = this.entries.find(value => value.intake === 'waiting'))) {
        await this.intake(entry);
        this.process();
      }
    } finally {
      this.loading = false;
    }
  }

  private async intake(entry: DiscordEntry) {
    const controller = new AbortController();
    const { signal } = controller;
    this.request = { entry, controller };
    entry.intake = entry.local ? 'reading' : 'fetching';
    this.change();
    try {
      let file = entry.local;
      let input;
      if (file) input = await classifyFile(file);
      else {
        const gif = entry.gifFallback === 'queued';
        if (gif) entry.gifFallback = 'tried';
        ({ file, input } = await fetchDiscordFile(entry.resource!, signal, gif));
        if (!gif && entry.resource?.animated && input.kind !== 'animation') {
          entry.gifFallback = 'tried';
          ({ file, input } = await fetchDiscordFile(entry.resource, signal, true));
        }
      }
      signal.throwIfAborted();
      entry.animatedWebp = !entry.local && entry.resource?.type === 'emoji' && input.kind === 'animation' && input.format === 'webp';
      this.put(entry, file, input.kind === 'animation' ? 'animation' : 'static');
    } catch (error) {
      if (!signal.aborted) {
        this.detach(entry);
        entry.issue = error instanceof DiscordImportError ? error.issue : 'invalid';
      }
    } finally {
      this.request = undefined;
      if (!signal.aborted) entry.intake = undefined;
      if (!this.disposed) this.change();
    }
  }

  process() {
    if (!this.disposed && !this.converting && this.nextLane()) void this.convertQueued();
  }

  private nextLane(): MediaLane | undefined {
    if (this.sessions.static.view.items.some(item => item.state === 'queued')) return 'static';
    if (this.sessions.animation.view.items.some(item => item.state === 'queued')) return 'animation';
  }

  private async convertQueued() {
    this.converting = true;
    try {
      // Intake can publish more files while one conversion lane drains.
      let lane: MediaLane | undefined;
      while (!this.disposed && (lane = this.nextLane())) {
        await this.sessions[lane].processPending();
        if (lane === 'animation' && !this.disposed) this.queueFailedWebp();
      }
    } finally {
      this.converting = false;
    }
  }

  private queueFailedWebp() {
    const failed = new Set(this.sessions.animation.view.items.filter(item => item.issue === 'mediaDecode').map(item => item.id));
    let queued = false;
    for (const entry of this.entries) {
      if (entry.lane !== 'animation' || entry.itemId === undefined || !failed.has(entry.itemId) ||
        !entry.animatedWebp || entry.gifFallback || entry.intake) continue;
      this.queueGif(entry);
      queued = true;
    }
    if (queued) this.startIntake();
  }

  dispose() {
    this.disposed = true;
    this.request?.controller.abort();
    this.sessions.static.dispose();
    this.sessions.animation.dispose();
    this.entries = [];
  }
}
