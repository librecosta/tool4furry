import { decodeChecked, readImageSource } from '../image/browser-codec';
import type { ImageLimits } from '../image/limits';
import { ImageResources } from '../image/resources';
import { failureCode, type ImageErrorCode, type ImageSource } from '../image/types';
import { fullCrop } from '../image-resize-crop/geometry';
import { naturalPages, planIntake } from '../image-converter/intake';
import { centered, defaults, forCount, type Photo, type Settings } from './layout';

export type Material = Photo & {
  file: File;
  source: ImageSource;
  preview: HTMLCanvasElement;
  importIndex: number;
};
export type Document = { photos: Material[]; settings: Settings };
export type Sort = 'ascending' | 'descending' | 'reverse' | 'importOrder';

export function sorted(photos: Material[], order: Sort) {
  if (order === 'reverse') return photos.toReversed();
  if (order === 'importOrder') return photos.toSorted((a, b) => a.importIndex - b.importIndex);
  const sorted = naturalPages(photos);
  return order === 'ascending' ? sorted : sorted.reverse();
}

export function movePhoto<T extends Photo>(photos: T[], from: number, to: number, swap = false) {
  if (from === to || !photos[from] || !photos[to]) return photos;
  const result = photos.slice();
  if (swap) [result[from], result[to]] = [result[to], result[from]];
  else result.splice(to, 0, ...result.splice(from, 1));
  return result;
}

async function load(file: File, index: number, limits: ImageLimits, signal: AbortSignal): Promise<Material> {
  const resources = new ImageResources();
  const source = await readImageSource(file, limits);
  signal.throwIfAborted();
  const bitmap = await decodeChecked(source.blob, source.info, resources, limits);
  const { width, height } = source;
  const ratio = Math.min(1, 640 / Math.max(width, height), Math.sqrt(160_000 / (width * height)));
  const preview = resources.canvas(Math.max(1, Math.round(width * ratio)), Math.max(1, Math.round(height * ratio)));
  try {
    signal.throwIfAborted();
    const ctx = preview.getContext('2d');
    if (!ctx) throw new Error('canvas');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, preview.width, preview.height);
    return { id: String(index), importIndex: index, source, file, preview, width, height,
      crop: fullCrop(source), turns: 0, focus: centered };
  } catch (error) {
    resources.release(preview);
    throw error;
  } finally { resources.close(bitmap); }
}

export async function importPhotos(files: File[], existing: Material[], limits: ImageLimits, signal: AbortSignal,
  nextIndex: () => number, progress: (value: number) => void) {
  const added: Material[] = [];
  const skipped: string[] = [];
  let reason: ImageErrorCode | undefined;
  try {
    for (const [i, file] of files.entries()) {
      signal.throwIfAborted();
      if (planIntake([file], [...existing, ...added], limits).accepted.length) {
        try { added.push(await load(file, nextIndex(), limits, signal)); }
        catch (error) { signal.throwIfAborted(); reason ??= failureCode(error); skipped.push(file.name); }
      } else skipped.push(file.name);
      progress((i + 1) / files.length);
    }
    signal.throwIfAborted();
    return { added, skipped, reason };
  } catch (error) {
    for (const photo of added) photo.preview.width = 0;
    throw error;
  }
}

// History shares files and downsampled previews. Keep at most one extra
// intake budget across undo/redo, even after clearing a large batch.
export class History {
  private states: Document[] = [{ photos: [], settings: defaults }];
  private cursor = 0;
  private group?: string;
  private previews = new Set<HTMLCanvasElement>();

  constructor(readonly limits: ImageLimits) {}
  get current() { return this.states[this.cursor]; }
  get canUndo() { return this.cursor > 0; }
  get canRedo() { return this.cursor < this.states.length - 1; }
  finish = () => { this.group = undefined; };

  step(direction: 'undo' | 'redo') {
    this.finish();
    if (direction === 'undo' ? this.canUndo : this.canRedo) this.cursor += direction === 'undo' ? -1 : 1;
    return this.current;
  }

  commit({ photos, settings }: Document, group?: string) {
    if (!group || group !== this.group) this.cursor++;
    this.group = group;
    this.states.splice(this.cursor, Infinity, { photos, settings: forCount(settings, photos.length) });
    const live = new Set<HTMLCanvasElement>();
    let bytes = 0;
    for (let i = this.cursor; i >= 0; i--) {
      const photos = this.states[i].photos;
      const extra = new Map(photos.filter(p => !live.has(p.preview)).map(p => [p.preview, p.file.size]));
      for (const size of extra.values()) bytes += size;
      if (this.cursor - i > 40 || bytes > this.limits.totalBytes * 2 || live.size + extra.size > this.limits.files * 2) {
        this.states.splice(0, i + 1);
        this.cursor -= i + 1;
        break;
      }
      for (const preview of extra.keys()) live.add(preview);
    }
    for (const preview of this.previews) if (!live.has(preview)) preview.width = 0;
    this.previews = live;
    return this.current;
  }

  dispose() {
    for (const preview of this.previews) preview.width = 0;
    this.previews.clear();
    this.states = [{ photos: [], settings: defaults }];
    this.cursor = 0;
  }
}
