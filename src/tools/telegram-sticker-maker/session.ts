import type { Failure } from '../background-remover/protocol';
import { ImageFailure } from '../image/types';
import { StickerProcessor, type StickerMask, type StickerProgress, type StickerSource } from './processing';
import type { StickerOutput } from './encoding';
import { stickerDefaults, stickerTargets, StickerFailure, type StickerComposition, type StickerSettings, type StickerTarget, type StickerWorkflow } from './spec';

type Editor = { workflow: StickerWorkflow; settings: StickerSettings };
type Issue = 'animated' | 'unsupported' | 'tooLarge' | 'decodeError' | 'foreground' |
  'compositionError' | 'inferenceError' | 'encodeError' | 'cancelled';
export type StickerView = Editor & {
  file?: File;
  source?: StickerSource;
  composition?: ImageData;
  output?: StickerOutput;
  progress?: StickerProgress;
  issue?: Issue;
  wasmRetry?: boolean;
  canUndo: boolean;
  canRedo: boolean;
};

export function targetEffects(composition: StickerComposition, target: StickerTarget): StickerComposition {
  const factor = stickerTargets[target].edge / stickerTargets.sticker.edge;
  return {
    ...composition,
    outline: { ...composition.outline, width: composition.outline.width * factor },
    shadow: { ...composition.shadow, x: composition.shadow.x * factor, y: composition.shadow.y * factor,
      blur: composition.shadow.blur * factor },
  };
}

export const stickerFilename = (file: File, output: StickerOutput) =>
  `${file.name.replace(/\.[^.]+$/, '') || 'sticker'}.${output.format}`;

const defaults = (workflow: StickerWorkflow = 'photo', target: StickerTarget = 'sticker'): Editor =>
  ({ workflow, settings: { ...stickerDefaults(workflow), target } });

function issueFor(error: unknown, phase?: StickerProgress['phase']): Issue {
  if (error instanceof StickerFailure) {
    if (error.code === 'empty-foreground') return 'foreground';
    return error.code === 'inference' ? 'inferenceError' : 'compositionError';
  }
  if (phase === 'decoding')
    return error instanceof ImageFailure && ['bytes', 'dimensions'].includes(error.code) ? 'tooLarge' : 'decodeError';
  if (phase === 'composing') return 'compositionError';
  if (phase === 'segmenting') return 'inferenceError';
  return 'encodeError';
}

export class StickerSession {
  private editor = defaults();
  view: StickerView = { ...this.editor, canUndo: false, canRedo: false };
  private readonly processor = new StickerProcessor(progress => {
    if (this.view.file && this.fileRevision === this.workingRevision && !this.paused) this.publish({ progress });
  });
  private readonly undoStack: Editor[] = [];
  private readonly redoStack: Editor[] = [];
  private gesture?: Editor;
  private decoded?: { revision: number; source: StickerSource };
  private segmented?: { source: StickerSource; removal: StickerSettings['removal']; mask?: StickerMask };
  private rendered?: { source: StickerSource; mask?: StickerMask; target: StickerTarget;
    settings: StickerComposition; pixels: ImageData };
  private fileRevision = 0;
  private workingRevision = 0;
  private running = false;
  private requested = false;
  private paused = false;
  private disposed = false;
  private force = false;

  constructor(private readonly onChange: (view: StickerView) => void) {}

  private publish(patch: Partial<StickerView>) {
    if (this.disposed) return;
    this.view = { ...this.view, ...patch, ...this.editor, canUndo: !!this.gesture || this.undoStack.length > 0,
      canRedo: this.redoStack.length > 0 };
    this.onChange(this.view);
  }

  setFile(file?: File) {
    this.fileRevision++;
    this.processor.cancel();
    this.paused = false;
    this.force = false;
    this.undoStack.length = this.redoStack.length = 0;
    this.gesture = undefined;
    // Pixel crops belong to the previous source. Other choices can process the replacement.
    if (this.editor.settings.composition.crop) {
      const { settings } = this.editor;
      this.editor = { ...this.editor, settings: { ...settings, composition: { ...settings.composition, crop: undefined } } };
    }
    this.publish({ file, source: undefined, composition: undefined, output: undefined, issue: undefined, wasmRetry: false,
      progress: file ? { phase: 'decoding' } : undefined });
    this.queue();
  }

  setWorkflow(workflow: StickerWorkflow) {
    if (this.editor.workflow !== workflow) this.change(defaults(workflow, this.editor.settings.target));
  }

  update(settings: StickerSettings, live = false) {
    this.change({ ...this.editor, settings }, live);
  }

  reset() {
    this.change(defaults(this.editor.workflow, this.editor.settings.target));
  }

  private remember(editor: Editor) {
    this.undoStack.push(editor);
    if (this.undoStack.length > 40) this.undoStack.shift();
    this.redoStack.length = 0;
  }

  private finishGesture() {
    if (!this.gesture) return false;
    this.remember(this.gesture);
    this.gesture = undefined;
    return true;
  }

  commitGesture() {
    if (!this.finishGesture()) return;
    this.publish({});
    this.queue();
  }

  private change(next: Editor, live = false) {
    if (live) this.gesture ??= this.editor;
    else {
      this.finishGesture();
      if (this.view.file) this.remember(this.editor);
    }
    this.apply(next);
  }

  undo() {
    this.finishGesture();
    const previous = this.undoStack.pop();
    if (!previous) return;
    this.redoStack.push(this.editor);
    this.apply(previous);
  }

  redo() {
    const next = this.redoStack.pop();
    if (!next) return;
    this.undoStack.push(this.editor);
    this.apply(next);
  }

  private apply(next: Editor) {
    if (next.settings.removal !== this.editor.settings.removal) {
      this.force = false;
      if (this.view.progress?.phase === 'segmenting') this.processor.cancel();
    }
    this.editor = next;
    this.retry();
  }

  rerun(wasm = false) {
    this.finishGesture();
    if (wasm) {
      const { settings } = this.editor;
      this.editor = { ...this.editor, settings: { ...settings, removal: { ...settings.removal, backend: 'wasm' } } };
    }
    this.force = true;
    this.segmented = undefined;
    this.rendered = undefined;
    this.processor.cancel();
    this.retry();
  }

  retry() {
    this.paused = false;
    this.publish({ issue: undefined, output: undefined, wasmRetry: false });
    this.queue();
  }

  cancel() {
    this.paused = true;
    this.processor.cancel();
    this.publish({ progress: undefined, issue: 'cancelled' });
  }

  dispose() {
    this.disposed = true;
    this.processor.dispose();
    if (!this.running) this.releaseSource();
  }

  private releaseSource() {
    this.decoded?.source.close();
    this.decoded = this.segmented = this.rendered = undefined;
  }

  private queue() {
    this.requested = true;
    if (!this.running && !this.disposed) void this.drain();
  }

  private async drain() {
    this.running = true;
    while (this.requested && !this.disposed) {
      this.requested = false;
      const { file } = this.view;
      const revision = this.fileRevision;
      if (this.decoded?.revision !== revision) this.releaseSource();
      if (!file || this.paused) continue;
      this.workingRevision = revision;
      const editor = this.editor;
      try {
        await this.run(file, revision, editor);
      } catch (error) {
        if (this.current(revision, editor) && !(error instanceof DOMException && error.name === 'AbortError')) {
          const progress = this.view.progress;
          const infer = progress?.phase === 'segmenting' ? progress.inference : undefined;
          const failure = error instanceof Error ? error.cause as Failure | undefined : undefined;
          this.publish({ progress: undefined, issue: issueFor(error, progress?.phase),
            wasmRetry: infer?.selection.backend === 'webgpu' &&
              ['unsupported', 'initialization', 'inference', 'device-lost'].includes(failure?.code ?? '') });
        }
      }
    }
    this.running = false;
    if (this.disposed) this.releaseSource();
  }

  private current(revision: number, editor?: Editor) {
    return !this.disposed && !this.paused && this.fileRevision === revision && (!editor || this.editor === editor);
  }

  private async run(file: File, revision: number, editor: Editor) {
    if (!this.decoded) {
      const intake = await this.processor.read(file);
      if (!this.current(revision)) {
        if (intake.status === 'static') intake.source.close();
        return;
      }
      if (intake.status === 'non-static') {
        this.publish({ progress: undefined, issue: intake.reason === 'unconfirmed' ? 'unsupported' : 'animated' });
        return;
      }
      this.decoded = { revision, source: intake.source };
      this.publish({ source: intake.source });
    }
    if (!this.current(revision, editor)) return;
    const { source } = this.decoded;
    const { target, removal, composition, encoding } = editor.settings;
    if (this.segmented?.source !== source || this.segmented.removal !== removal) {
      const mask = await this.processor.segment(source, { ...removal, force: this.force }, this.segmented?.mask);
      if (!this.current(revision) || this.editor.settings.removal !== removal) return;
      this.segmented = { source, removal, mask };
      this.force = false;
    }
    if (!this.current(revision, editor)) return;
    const { mask } = this.segmented;
    if (this.rendered?.source !== source || this.rendered.mask !== mask ||
      this.rendered.target !== target || this.rendered.settings !== composition) {
      const pixels = await this.processor.compose(source, target, targetEffects(composition, target), mask);
      if (!this.current(revision)) return;
      this.rendered = { source, mask, target, settings: composition, pixels };
    }
    if (!this.current(revision, editor)) return;
    const { pixels } = this.rendered;
    this.publish({ composition: pixels, progress: undefined });
    if (this.gesture || this.view.output) return;
    const output = await this.processor.encode(pixels, target, encoding);
    if (this.current(revision, editor)) this.publish({ output, progress: undefined });
  }
}
