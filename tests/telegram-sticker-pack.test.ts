import { expect, it } from 'vitest';
import { unzipSync, strFromU8 } from 'fflate';
import Papa from 'papaparse';
import { packBlob, packDefaults, planPack } from '../src/tools/telegram-sticker-maker/pack';
import type { StickerItem } from '../src/tools/telegram-sticker-maker/session';
import type { StickerOutput } from '../src/tools/telegram-sticker-maker/encoding';

const blob = new Blob(['sticker'], { type: 'image/png' });
const output: StickerOutput = { blob, status: 'ready', format: 'png', mime: 'image/png', width: 512, height: 420,
  bytes: blob.size, byteBudget: 512000, hasTransparency: true };
const item = (name: string, patch: Partial<StickerItem> = {}) =>
  ({ id: 1, file: new File(['original'], name), name: '', emoji: '', output, ...patch }) as StickerItem;

it('packages an immutable ordered selection, deduplicates Unicode names and matches CSV to the actual archive', async () => {
  const emoji = '👩🏽‍🔧,🦊';
  const items = [
    item('犬.PNG', { emoji }), item('犬.jpg'),
    item('e\u0301.png'), item('É.png'), item('missing.png', { output: undefined }),
    item('large.png', { output: { ...output, status: 'over-budget' } }),
  ];
  const plan = planPack(items, 'sticker', { ...packDefaults, csv: true });
  items.reverse();
  expect(plan).toMatchObject({ count: 4, skipped: 2, format: 'zip', bytes: blob.size * 4, name: 'telegram-stickers.zip' });
  const result = await packBlob(plan, new AbortController().signal);
  const archive = unzipSync(new Uint8Array(await result.arrayBuffer()));
  const names = Object.keys(archive);
  expect(names).toEqual(['犬.png', '犬 (2).png', 'é.png', 'É (2).png', 'stickers.csv']);
  const csv = Papa.parse<{ filename: string; emoji: string; order: string }>(strFromU8(archive['stickers.csv']), { header: true });
  expect(csv.errors).toEqual([]);
  expect(csv.data.map(row => row.filename)).toEqual(names.slice(0, -1));
  expect(csv.data.map(row => row.order)).toEqual(['1', '2', '3', '4']);
  expect(csv.data[0].emoji).toBe(emoji);
});

it('downloads one ready file directly and keeps naming and formula protection aligned', async () => {
  const plan = planPack([item('old.png', { name: '=SUM(1)' })], 'emoji', packDefaults);
  expect(plan).toMatchObject({ name: '_=SUM(1).png', zip: false, format: 'png', count: 1 });
  expect(await packBlob(plan, new AbortController().signal)).toBe(blob);
  const csv = planPack([item('a.png', { emoji: '=SUM(1)', name: '图/'.repeat(100) })], 'emoji',
    { ...packDefaults, naming: 'prefix', prefix: '贴纸', zipName: 'CON', csv: true });
  expect(csv.name).toBe('_CON.zip');
  expect(csv.entries[0].name).toBe('贴纸-01.png');
  expect(await csv.entries[1].blob.text()).toContain("'=SUM(1)");
  const long = planPack([item('a.png', { name: '画👩🏽‍🔧'.repeat(100) })], 'sticker', packDefaults);
  expect(new TextEncoder().encode(long.name).length).toBeLessThanOrEqual(180);
});

it('supports cancelling the existing Stored ZIP packer', async () => {
  const plan = planPack([item('a.png'), item('b.png')], 'sticker', packDefaults);
  const abort = new AbortController();
  const packing = packBlob(plan, abort.signal);
  abort.abort();
  await expect(packing).rejects.toMatchObject({ code: 'changed' });
});
