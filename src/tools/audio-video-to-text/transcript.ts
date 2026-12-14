import type { AudioInfo } from '../media/audio-timing';

export type Model = 'whisper' | 'zipformer';
export type Track = AudioInfo & {
  id: number;
  name: string | null;
  language: string;
  codec: string;
  startSample: number;
};
export type Media = { tracks: Track[]; primary: number };

export type NativeSegment = { start: number; end: number; text: string };
export type NativeTokens = { text: string; start_time: number; timestamps: number[]; tokens: string[] };
export type Segment = {
  raw: NativeSegment | NativeTokens;
  offset: number;
  start: number | null;
  end: number | null;
  tokenTimes?: number[];
};
export type Request =
  | { type: 'inspect'; file: File }
  | { type: 'run'; file: File; track: Track; model: Model; language: string }
  | { type: 'release' };
export type Failure = 'unreadable' | 'noAudio' | 'unsupported' | 'isolation' | 'download' | 'init' | 'decode' | 'inference';
export type Update =
  | { type: 'media'; media: Media }
  | { type: 'loading'; loaded: number; total: number }
  | { type: 'initializing' }
  | { type: 'progress'; fraction: number }
  | { type: 'partial'; text: string }
  | { type: 'confirmed'; segments: Segment[]; language?: string }
  | { type: 'error'; reason: Failure }
  | { type: 'done' | 'released' };

const marks = new Set(['[blank_audio]', '[music]', '[music playing]', '(upbeat music)',
  '(audience applauding)', '[applause]', '(applause)', '[applauding]']);

export function visible(text: string) {
  return !!text.trim() && !marks.has(text.trim().toLowerCase());
}

export function joinText(segments: Segment[]) {
  let out = '', space = false;
  for (const { raw: { text } } of segments) {
    if (!visible(text)) continue;
    const word = text.trim();
    if (out) {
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
