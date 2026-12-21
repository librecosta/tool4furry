import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';
import { readImageSource } from '../src/tools/image/browser-codec';
import { imageAccept, imagePicker } from '../src/tools/image/formats';
import { inspectImage } from '../src/tools/image/inspect-image';
import { inspectBmff } from '../src/tools/image/inspect-avif';
import { desktopImageLimits, mobileImageLimits, resolveImageLimits } from '../src/tools/image/limits';
import { formats } from '../src/tools/image/types';

it('separates raster picker hints from output and specialist formats', () => {
  const hints = imageAccept.split(',');
  expect(hints).toEqual(expect.arrayContaining(['.jfif', '.bmp', '.gif', '.avif', '.heic', '.heif', 'image/x-ms-bmp']));
  expect(hints).not.toContain('.svg');
  expect(hints).not.toContain('.ico');
  expect(imagePicker(['jpeg'])).not.toContain('.gif');
  expect(formats).not.toContain('bmp');
});

it.each([
  ['static.jpg', 'wrong.PNG', 'image/png', 'jpeg'],
  ['transparent.png', 'wrong.JFIF', 'application/octet-stream', 'png'],
  ['static.webp', '', '', 'webp'],
  ['avif/ff8.avif', 'photo', '', 'avif'],
  ['avif/sharp-alpha.avif', 'alpha.bin', 'text/plain', 'avif'],
])('uses actual %s content for the decoder', async (path, name, type, format) => {
  const file = new File([await readFile('tests/fixtures/images/' + path)], name, { type });
  const source = await readImageSource(file);
  expect(source.info.format).toBe(format);
  expect(source.blob.type).toBe('image/' + format);
  expect(source.file).toBe(file);
  if (format === 'avif') await expect(inspectBmff(file, desktopImageLimits, true)).rejects.toMatchObject({ code: 'avifVariant' });
});

it('accepts the shipped SDR artwork without requiring the output encoder profile', async () => {
  const image = new Blob([await readFile('src/assets/visuals/wavefield.avif')]);
  await expect(inspectImage(image)).resolves.toMatchObject({ format: 'avif', width: 1440, height: 576 });
});

it('does not treat arbitrary BMFF video or an icon directory as an editable raster', async () => {
  for (const hex of ['000000146674797069736f6d0000020069736f6d', '000001000100'])
    await expect(inspectImage(new Blob([Buffer.from(hex, 'hex')]))).rejects.toMatchObject({ code: 'unsupported' });
});

it.each([2, -2])('checks signed BMP height %i, row padding and byte bounds', async height => {
  const data = Buffer.alloc(54 + 24);
  data.write('BM');
  data.writeUInt32LE(54, 10);
  data.writeUInt32LE(40, 14);
  data.writeInt32LE(3, 18);
  data.writeInt32LE(height, 22);
  data.writeUInt16LE(1, 26);
  data.writeUInt16LE(24, 28);
  const image = new Blob([data]);
  await expect(inspectImage(image)).resolves.toMatchObject({ format: 'bmp', width: 3, height: 2 });
  await expect(inspectImage(image.slice(0, -1))).rejects.toMatchObject({ code: 'corrupt' });
  await expect(inspectImage(image, 100, { ...desktopImageLimits, pixels: 5 })).rejects.toMatchObject({ code: 'dimensions' });
});

it('identifies frames from GIF descriptors and keeps animation handling opt-in', async () => {
  const header = Buffer.from('47494638396101000100800000000000ffffff', 'hex');
  const frame = Buffer.from('2c0000000001000100000202440100', 'hex');
  const single = new Blob([header, frame, ';']);
  const animated = new Blob([header, frame, frame, ';']);
  await expect(inspectImage(single)).resolves.toEqual({ format: 'gif', width: 1, height: 1, orientation: 1 });
  await expect(inspectImage(animated)).rejects.toMatchObject({ code: 'animated' });
  await expect(inspectImage(animated, 100, mobileImageLimits, undefined, true)).resolves.toMatchObject({ firstFrame: 'gif' });
});

it('retains the mobile budget on tablets without classifying a Windows touchscreen as a phone', () => {
  expect(resolveImageLimits({ userAgent: 'Windows NT 10.0', coarsePointer: true })).toBe(desktopImageLimits);
  expect(resolveImageLimits({ userAgent: 'Macintosh', coarsePointer: true })).toBe(mobileImageLimits);
});
