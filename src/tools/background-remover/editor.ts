import type { PreviewPoint } from '../image/preview-geometry';
import { fullCrop, type CropRect } from '../image-resize-crop/geometry';
import { initialComposition, type Composition } from './composition';
import { MaskStroke, readMaskTile, unionRect, writeMaskTile, type Brush, type Mask, type MaskTile } from '../image/mask-edits';
import type { Dimensions, RemovalResult, Selection } from './protocol';

type ModelMask = Pick<RemovalResult, 'initialMask' | 'probability'> & { selection: Selection };
type MaskState = { mask: Mask; model?: ModelMask; modified: boolean };
type HistoryEntry =
  | { kind: 'brush'; tiles: MaskTile[]; modified: boolean; bytes: number }
  | { kind: 'mask'; previous: MaskState; bytes: number }
  | { kind: 'composition'; previous: Composition; bytes: number }
  | { kind: 'reset'; previous: MaskState; composition: Composition; bytes: number };

const historyBudget = 64 * 1024 * 1024;
const historyLimit = 32;

export class RemovalEditor {
  private current: MaskState;
  private undoEntries: HistoryEntry[] = [];
  private redoEntries: HistoryEntry[] = [];
  private stroke?: MaskStroke;
  private damage?: CropRect;
  composition: Composition;

  constructor(readonly size: Dimensions) {
    this.current = { mask: new Uint8ClampedArray(size.width * size.height).fill(255), modified: false };
    this.composition = initialComposition(size);
  }

  get mask() { return this.current.mask; }
  get model() { return this.current.model; }
  get modified() { return this.current.modified || !!this.stroke?.changed; }
  get drawing() { return !!this.stroke; }
  get canUndo() { return !!this.undoEntries.length; }
  get canRedo() { return !!this.redoEntries.length; }

  takeDamage() {
    const damage = this.damage;
    this.damage = undefined;
    return damage;
  }

  replaceMask(mask: Mask) {
    if (!mask.some((value, index) => value !== this.mask[index])) return false;
    this.setMask({ mask, model: this.model, modified: true });
    return true;
  }

  useModel(result: ModelMask) {
    this.setMask({ mask: result.initialMask.slice(), model: result, modified: false });
  }

  resetMask() {
    if (!this.modified) return;
    this.setMask({ mask: this.model?.initialMask.slice() ?? new Uint8ClampedArray(this.mask.length).fill(255),
      model: this.model, modified: false });
  }

  resetEdits() {
    this.record(this.restoreEdits(
      { mask: new Uint8ClampedArray(this.mask.length).fill(255), modified: false },
      initialComposition(this.size),
    ));
  }

  private setMask(next: MaskState) {
    this.record(this.maskEntry(this.current, next));
    this.current = next;
  }

  setComposition(next: Composition) {
    const previous = this.composition;
    this.record(this.compositionEntry(previous, next));
    this.composition = next;
  }

  beginStroke() {
    this.stroke = new MaskStroke(this.mask, this.size);
  }

  paint(a: PreviewPoint, b: PreviewPoint, brush: Brush) {
    const rect = this.stroke?.paint(a, b, brush, this.composition.crop);
    if (rect) this.damage = unionRect(this.damage, rect);
  }

  endStroke(commit: boolean) {
    const tiles = this.stroke?.finish(commit) ?? [];
    this.stroke = undefined;
    if (!tiles.length) return false;
    if (commit) {
      this.record({ kind: 'brush', tiles, modified: this.current.modified,
        bytes: tiles.reduce((size, tile) => size + tile.values.byteLength, 0) });
      this.current.modified = true;
    } else {
      for (const tile of tiles) this.damage = unionRect(this.damage, tile.rect);
    }
    return true;
  }

  undo() {
    this.travel(this.undoEntries, this.redoEntries);
  }

  redo() {
    this.travel(this.redoEntries, this.undoEntries);
  }

  private maskEntry(previous: MaskState, next: MaskState): HistoryEntry {
    const modelBytes = previous.model && previous.model !== next.model
      ? previous.model.initialMask.byteLength + previous.model.probability.values.byteLength : 0;
    return { kind: 'mask', previous: { ...previous }, bytes: previous.mask.byteLength + modelBytes };
  }

  private compositionEntry(previous: Composition, next: Composition): HistoryEntry {
    const background = previous.background;
    const bytes = background.kind === 'image' && (next.background.kind !== 'image' || next.background.file !== background.file)
      ? background.file.size : 0;
    return { kind: 'composition', previous, bytes };
  }

  private restoreEdits(next: MaskState, composition: Composition): HistoryEntry {
    const previous: HistoryEntry = {
      kind: 'reset', previous: this.current, composition: this.composition,
      bytes: this.maskEntry(this.current, next).bytes + this.compositionEntry(this.composition, composition).bytes,
    };
    this.current = next;
    this.composition = composition;
    this.damage = fullCrop(this.size);
    return previous;
  }

  private record(entry: HistoryEntry) {
    this.redoEntries = [];
    this.undoEntries.push(entry);
    this.limit(this.undoEntries);
  }

  private limit(entries: HistoryEntry[]) {
    let size = entries.reduce((sum, entry) => sum + entry.bytes, 0);
    // Retain the latest edit even if a single very large image exceeds the history budget.
    while (entries.length > 1 && (size > historyBudget || entries.length > historyLimit)) size -= entries.shift()!.bytes;
  }

  private travel(from: HistoryEntry[], to: HistoryEntry[]) {
    const entry = from.pop();
    if (!entry) return;
    if (entry.kind === 'reset') {
      to.push(this.restoreEdits(entry.previous, entry.composition));
    } else if (entry.kind === 'composition') {
      to.push(this.compositionEntry(this.composition, entry.previous));
      this.composition = entry.previous;
    } else if (entry.kind === 'mask') {
      to.push(this.maskEntry(this.current, entry.previous));
      this.current = entry.previous;
      this.damage = fullCrop(this.size);
    } else {
      const tiles = entry.tiles.map(tile => {
        const current = readMaskTile(this.mask, this.size.width, tile);
        writeMaskTile(this.mask, this.size.width, tile);
        this.damage = unionRect(this.damage, tile.rect);
        return current;
      });
      to.push({ ...entry, tiles, modified: this.current.modified });
      this.current.modified = entry.modified;
    }
    this.limit(to);
  }
}
