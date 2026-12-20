import { brushSegment, readMaskTile, tileRect, writeMaskTile, type MaskTile } from '../image/mask-edits';
import { fullCrop, type CropRect } from '../image-resize-crop/geometry';
import type { PreviewPoint } from '../image/preview-geometry';
import { countMask, type Frame, type Pixels } from './repair';

type Edit = { tiles: MaskTile[]; rgb?: Pixels; bytes: number };
const historyBytes = 48 * 1024 ** 2;

export class Editor implements Frame {
  readonly mask: Uint8Array<ArrayBuffer>;
  readonly rgba: Pixels;
  readonly transparent: boolean;
  private stroke = new Map<number, MaskTile>();
  private history: Edit[] = [];
  private position = 0;
  private repairs = 0;
  selected = 0;
  editable = 0;
  revision = 0;

  constructor(readonly width: number, readonly height: number, readonly original: Pixels) {
    this.mask = new Uint8Array(width * height);
    this.rgba = original.slice();
    this.transparent = false;
    for (let i = 3; i < original.length; i += 4) {
      if (original[i] !== 255) { this.transparent = true; break; }
    }
  }

  get modified() { return this.repairs > 0; }
  get canUndo() { return this.position > 0; }
  get canRedo() { return this.position < this.history.length; }

  private set(x: number, y: number, value: number) {
    const i = y * this.width + x;
    if (this.mask[i] === value) return;
    const tile = tileRect(this, x, y);
    if (!this.stroke.has(tile.key)) this.stroke.set(tile.key, readMaskTile(this.mask, this.width, tile));
    this.mask[i] = value;
    const delta = value ? 1 : -1;
    this.selected += delta;
    if (this.rgba[i * 4 + 3]) this.editable += delta;
  }

  paint(from: PreviewPoint, to: PreviewPoint, size: number, erase: boolean) {
    return brushSegment(from, to, { size, hardness: 100, restore: !erase }, fullCrop(this),
      (x, y, strength) => { if (strength >= (size === 1 ? 0.25 : 0.5)) this.set(x, y, erase ? 0 : 255); });
  }

  rectangle({ x, y, width, height }: CropRect) {
    for (let row = y; row < y + height; row++)
      for (let col = x; col < x + width; col++) this.set(col, row, 255);
    this.finish(true);
  }

  finish(commit: boolean) {
    if (!this.stroke.size) return;
    const tiles = [...this.stroke.values()];
    this.stroke.clear();
    if (commit) this.record(tiles);
    else {
      for (const tile of tiles) writeMaskTile(this.mask, this.width, tile);
      this.recount();
    }
    this.revision++;
  }

  private recount() {
    this.selected = countMask(this.mask);
    this.editable = this.transparent ? countMask(this.mask, this.rgba) : this.selected;
  }

  private record(tiles: MaskTile[], rgb?: Pixels) {
    this.history.length = this.position;
    this.history.push({ tiles, rgb, bytes: tiles.reduce((n, tile) => n + tile.values.length, rgb?.length ?? 0) });
    // Always keep the last operation reversible, even for a single large selection.
    let bytes = this.history.reduce((n, edit) => n + edit.bytes, 0);
    while (this.history.length > 1 && (bytes > historyBytes || this.history.length > 64))
      bytes -= this.history.shift()!.bytes;
    this.position = this.history.length;
  }

  // Swap the packed patch in place. The same storage serves undo and redo.
  private swapRGB(rgb: Pixels) {
    if (rgb.length !== this.editable * 3) throw new Error('incomplete repair');
    let k = 0;
    for (let i = 0; i < this.mask.length; i++) {
      if (!this.mask[i] || !this.rgba[i * 4 + 3]) continue;
      for (let c = 0; c < 3; c++) {
        const p = i * 4 + c, previous = this.rgba[p];
        this.rgba[p] = rgb[k];
        rgb[k++] = previous;
      }
    }
  }

  clear(rgb?: Pixels) {
    if (!this.selected) return;
    if (rgb) {
      this.swapRGB(rgb);
      this.repairs++;
    }
    for (let i = 0; i < this.mask.length; i++)
      if (this.mask[i]) this.set(i % this.width, Math.floor(i / this.width), 0);
    this.record([...this.stroke.values()], rgb);
    this.stroke.clear();
    this.revision++;
  }

  step(action: 'undo' | 'redo') {
    const undo = action === 'undo';
    if (undo ? !this.canUndo : !this.canRedo) return;
    const edit = this.history[undo ? --this.position : this.position++];
    if (edit.rgb && !undo) this.swapRGB(edit.rgb);
    for (const tile of edit.tiles) {
      const current = readMaskTile(this.mask, this.width, tile);
      writeMaskTile(this.mask, this.width, tile);
      tile.values = current.values;
    }
    this.recount();
    if (edit.rgb && undo) this.swapRGB(edit.rgb);
    if (edit.rgb) this.repairs += undo ? -1 : 1;
    this.revision++;
  }

  reset() {
    this.rgba.set(this.original);
    this.mask.fill(0);
    this.stroke.clear();
    this.history = [];
    this.position = this.repairs = this.selected = this.editable = 0;
    this.revision++;
  }
}
