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
  gifTried?: boolean;
  animatedWebp?: boolean;
};

export class DiscordStickerSession {
  readonly sessions: Record<MediaLane, StickerSession>;
  entries: DiscordEntry[] = [];
  private nextLocal = 0;
  private request?: { entry: DiscordEntry; controller: AbortController };
  private running = false;
  private dirty = false;
  private disposed = false;

  constructor(private readonly change: () => void) {
    this.sessions = {
      static: new StickerSession(change, { workflow: 'artwork', automatic: false }),
      animation: new StickerSession(change, { workflow: 'animation', automatic: false }),
    };
  }

  addResources(resources: readonly DiscordResource[]) {
    const existing = new Map(this.entries.map(entry => [entry.key, entry]));
    for (const resource of resources) {
      const key = resourceKey(resource);
      const previous = existing.get(key);
      if (!previous) {
        this.entries.push({ key, resource, intake: 'waiting' });
        continue;
      }
      previous.resource = mergeResource(previous.resource!, resource);
      if (!previous.name && resource.name && previous.lane && previous.itemId !== undefined) {
        this.sessions[previous.lane].rename(previous.itemId, previous.resource.name!);
      }
      if (resource.animated && !previous.local && previous.lane === 'static' && !previous.gifTried) {
        this.detach(previous);
        previous.intake = 'waiting';
      }
    }
    this.process();
  }

  addFiles(files: readonly File[]) {
    for (const local of files) this.entries.push({ key: 'local:' + ++this.nextLocal, local, intake: 'waiting' });
    this.process();
  }

  supplyFile(entry: DiscordEntry, file: File) {
    if (this.request?.entry === entry) this.request.controller.abort();
    this.detach(entry);
    entry.local = file;
    entry.issue = undefined;
    entry.intake = 'waiting';
    this.process();
  }

  retry(entry: DiscordEntry) {
    entry.issue = undefined;
    entry.gifTried = false;
    entry.intake = 'waiting';
    this.process();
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

  private async intake(entry: DiscordEntry, gif = false) {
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
        const resource = entry.resource!;
        if (gif) entry.gifTried = true;
        ({ file, input } = await fetchDiscordFile(resource, signal, gif));
        if (!gif && entry.resource?.animated && input.kind !== 'animation') {
          entry.gifTried = true;
          ({ file, input } = await fetchDiscordFile(resource, signal, true));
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
    if (this.disposed) return;
    this.dirty = true;
    this.change();
    if (!this.running) void this.drain();
  }

  private async drain() {
    this.running = true;
    try {
      do {
        this.dirty = false;
        let entry: DiscordEntry | undefined;
        while (!this.disposed && (entry = this.entries.find(value => value.intake === 'waiting'))) await this.intake(entry);
        if (this.disposed) break;
        await this.sessions.static.processPending();
        if (this.disposed) break;
        await this.sessions.animation.processPending();
        const failed = new Set(this.sessions.animation.view.items.filter(item => item.issue === 'mediaDecode').map(item => item.id));
        for (const entry of this.entries) {
          if (this.disposed) break;
          if (entry.lane !== 'animation' || entry.itemId === undefined || !failed.has(entry.itemId) ||
            !entry.animatedWebp || entry.gifTried || entry.intake) continue;
          await this.intake(entry, true);
          this.dirty = true;
        }
      } while (this.dirty && !this.disposed);
    } finally {
      this.running = false;
    }
  }

  dispose() {
    this.disposed = true;
    this.request?.controller.abort();
    this.sessions.static.dispose();
    this.sessions.animation.dispose();
    this.entries = [];
  }
}
