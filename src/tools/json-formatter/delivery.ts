import { batchTime } from '../file-naming';
import { fail, MiB, safeName } from '../general/bounds';
import { maxJsonInput } from './core';

export const jsonMime = 'application/json;charset=utf-8';
export const maxJsonFile = 32 * MiB;
export type OutputStyle = 'formatted' | 'minified';

export async function readJsonFile(file: File) {
  if (!/\.json$/i.test(file.name)) fail("json-formatter.chooseAJsonFile2");
  if (file.size > maxJsonFile) fail("json-formatter.jsonFilesMustBe32MibOr");
  let bytes: ArrayBuffer;
  try {
    bytes = await file.arrayBuffer();
  } catch {
    return fail("json-formatter.thisFileCouldNotBeRead");
  }
  let text: string;
  try {
    // The default BOM behavior removes only the first UTF-8 BOM.
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes).replace(/\r\n?/g, '\n');
  } catch {
    return fail("json-formatter.theFileIsNotValidUtf8");
  }
  if (text.length > maxJsonInput)
    fail("json-formatter.theDecodedFileExceedsTheJsonInput");
  return text;
}

function jsonStem(filename: string) {
  const cleaned = filename.replace(/\.json$/i, '')
    .replace(/[<>:"/\\|?*\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, '-')
    .trim().replace(/^[.]+|[.\s]+$/g, '');
  const encoder = new TextEncoder();
  let stem = '', bytes = 0;
  for (const char of cleaned) {
    bytes += encoder.encode(char).length;
    if (bytes > 140) break;
    stem += char;
  }
  stem = stem.replace(/[.\s]+$/g, '');
  return safeName(stem) ? stem : 'json';
}

export function createJsonNamer() {
  let previous = -Infinity;
  return (source: string, style: OutputStyle, now = new Date()) => {
    // Advance by a millisecond for repeated clicks or a backwards clock adjustment.
    previous = Math.max(previous + 1, now.getTime());
    const time = batchTime(new Date(previous));
    return jsonStem(source) + '-' + style + '-' + time.slice(0, -3) + '-' + time.slice(-3) + '.json';
  };
}
