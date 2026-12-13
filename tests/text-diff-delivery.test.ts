import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { expect, it } from 'vitest';

const read = (name: string) => readFileSync(name, 'utf8');
it('retains the complete BSD notice for the installed diff version', () => {
  const require = createRequire(import.meta.url);
  const root = dirname(dirname(require.resolve('diff')));
  const license = read(join(root, 'LICENSE')).replace(/\r\n/g, '\n');
  const { version } = JSON.parse(read(join(root, 'package.json')));
  const notice = read('src/tools/text-diff/diff.NOTICE.txt').replace(/\r\n/g, '\n');
  expect(notice).toContain(`diff ${version}`);
  expect(notice).toContain(license.trim());
});
