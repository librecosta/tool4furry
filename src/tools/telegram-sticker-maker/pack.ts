import Papa from 'papaparse';
import { safeName } from '../general/bounds';
import { packZip } from '../image-converter/zip';
import type { StickerItem } from './session';
import type { StickerTarget } from './spec';

export type PackOptions = { naming: 'original' | 'numbered' | 'prefix'; prefix: string; zipName: string; csv: boolean };
export const packDefaults: PackOptions = { naming: 'original', prefix: '', zipName: '', csv: false };
export const packNames = { sticker: 'telegram-stickers.zip', emoji: 'telegram-emoji.zip', icon: 'telegram-pack-icons.zip' } as const;
const videoPackNames = { sticker: 'telegram-video-stickers.zip', emoji: 'telegram-video-emoji.zip', icon: 'telegram-video-pack-icons.zip' };
export const defaultPackName = (target: StickerTarget, animation: boolean) => (animation ? videoPackNames : packNames)[target];
const formula = /^[=+@\t\r]|^-(?!\d+$)/;
const encoder = new TextEncoder();

function filename(base: string, ext: string, tail = '') {
  let stem = base.normalize('NFC').replace(/[\x00-\x1f\x7f<>:"/\\|?*]/g, '_').trim().replace(/[. ]+$/, '') || 'sticker';
  if (formula.test(stem + '.' + ext)) stem = '_' + stem;
  const ending = tail + '.' + ext;
  const budget = 180 - encoder.encode(ending).length;
  let text = '';
  let bytes = 0;
  for (const character of stem) {
    bytes += encoder.encode(character).length;
    if (bytes > budget || text.length + character.length + ending.length > 159) break;
    text += character;
  }
  text = text.replace(/[. ]+$/, '');
  const name = text + ending;
  return safeName(name) ? name : '_' + name; // Reserved device names.
}

function stem(item: StickerItem) {
  return item.name.trim().replace(/\.(png|webp|webm)$/i, '') || item.file.name.replace(/\.[^.]+$/, '');
}

function namedStem(item: StickerItem, options: PackOptions, number: string) {
  if (options.naming === 'prefix') return (options.prefix.trim() || 'sticker') + '-' + number;
  const base = stem(item);
  return options.naming === 'numbered' ? number + '-' + base : base;
}

export function stickerFilename(item: StickerItem, options?: PackOptions) {
  if (!item.output) return item.name.trim() || item.file.name;
  return filename(options ? namedStem(item, options, '01') : stem(item), item.output.format);
}

export function planPack(items: readonly StickerItem[], target: StickerTarget, options: PackOptions, animation = false) {
  const ready = items.flatMap(item => item.output?.status === 'ready' && (item.output.format === 'webm') === animation
    ? [{ item, output: item.output }] : []);
  const digits = Math.max(2, String(ready.length).length);
  const used = new Set<string>();
  const records = ready.map(({ item, output }, index) => {
    const order = index + 1;
    const number = String(order).padStart(digits, '0');
    const base = namedStem(item, options, number);
    let name = filename(base, output.format);
    for (let suffix = 2; used.has(name.toLowerCase()); suffix++) name = filename(base, output.format, ' (' + suffix + ')');
    used.add(name.toLowerCase());
    return { order, name, emoji: target === 'icon' ? '' : item.emoji.trim(), ...output };
  });
  const entries = records.map(({ name, blob }) => ({ name, blob }));
  const zip = entries.length > 1 || options.csv;
  if (options.csv && records.length) {
    const fields = ['order', 'filename', 'emoji', 'width', 'height', 'bytes'];
    if (animation) fields.push('duration_seconds', 'fps');
    const csv = Papa.unparse({
      fields,
      data: records.map(row => {
        const common = [row.order, row.name, row.emoji, row.width, row.height, row.bytes];
        return row.format === 'webm' ? [...common, Number(row.duration.toFixed(3)), Number(row.fps.toFixed(3))] : common;
      }),
    }, { escapeFormulae: formula });
    entries.push({ name: 'stickers.csv', blob: new Blob([csv], { type: 'text/csv;charset=utf-8' }) });
  }
  const format = records.length ? (zip ? 'zip' as const : records[0].format) : undefined;
  return {
    entries, zip, format, count: records.length, skipped: items.length - records.length,
    bytes: records.reduce((sum, row) => sum + row.bytes, 0),
    name: zip ? options.zipName.trim() ? filename(options.zipName.trim().replace(/\.zip$/i, ''), 'zip') : defaultPackName(target, animation)
      : entries[0]?.name,
  };
}

export async function packBlob(plan: ReturnType<typeof planPack>, signal: AbortSignal) {
  signal.throwIfAborted();
  return plan.zip ? packZip(plan.entries, signal) : plan.entries[0].blob;
}
