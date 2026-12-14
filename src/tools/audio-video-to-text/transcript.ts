import type { AudioInfo } from '../media/audio-timing';

export type Track = AudioInfo & {
  id: number;
  name: string | null;
  language: string;
  codec: string;
  startSample: number;
};
export type Media = { tracks: Track[]; primary: number };

export type NativeSegment = { start: number; end: number; text: string };
export type Segment = {
  raw: NativeSegment;
  offset: number;
  start: number;
  end: number;
};
export type Request =
  | { type: 'inspect'; file: File }
  | { type: 'run'; file: File; track: Track; language: string; enhance: boolean }
  | { type: 'release' };
export type Failure = 'unreadable' | 'noAudio' | 'unsupported' | 'isolation' | 'download' | 'init' | 'decode' | 'inference';
export type Update =
  | { type: 'media'; media: Media }
  | { type: 'loading'; loaded: number; total: number }
  | { type: 'initializing' }
  | { type: 'progress'; fraction: number }
  | { type: 'confirmed'; segments: Segment[]; language?: string }
  | { type: 'error'; reason: Failure }
  | { type: 'done' | 'released' };

const marks = new Set(['[blank_audio]', '[music]', '[music playing]', '(upbeat music)',
  '(audience applauding)', '[applause]', '(applause)', '[applauding]']);

export function visible(text: string) {
  return !!text.trim() && !marks.has(text.trim().toLowerCase());
}

export function joinText(segments: readonly { text: string; joinBefore?: string }[]) {
  let out = '', space = false;
  for (const { text, joinBefore } of segments) {
    if (!text.trim()) continue;
    // Preserve explicit line breaks, including those at a segment boundary.
    const word = text.replace(/^[ \t]+|[ \t]+$/g, '');
    if (out && joinBefore !== undefined) out += joinBefore;
    else if (out && !out.endsWith('\n') && !word.startsWith('\n')) {
      const latin = /[\p{Script=Latin}\p{Nd}]/u;
      const last = out.at(-1)!, next = word[0];
      const separate = (latin.test(last) || /[,.!?:;)\]]/.test(last)) && latin.test(next);
      const decimal = /\d[.,]$/.test(out) && /\d/.test(next);
      const spaced = (space || /^\s/.test(text)) && !/[ぁ-ヿ㐀-鿿]/.test(last + next) && !/[.,?!:;)'’]/.test(next);
      if (!decimal && (separate || spaced)) out += ' ';
    }
    out += word;
    space = /\s$/.test(text);
  }
  return out;
}
