import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('retains the attributions for bundled hash implementations', () => {
  const notice = readFileSync('src/tools/file-hash/hash-wasm.NOTICE.txt', 'utf8').replace(/\r\n/g, '\n');
  for (const algorithm of ['md5', 'sha1', 'sha256', 'sha512']) {
    const source = readFileSync(`node_modules/hash-wasm/src/${algorithm}.c`, 'utf8');
    const header = source.slice(0, source.indexOf('*/') + 2).replace(/\r\n/g, '\n');
    expect(notice).toContain(header);
  }
  expect(notice).toContain('Stephan Brumme');
  expect(notice).toContain('The origin of this software must not be misrepresented');
});
