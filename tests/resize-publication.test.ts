import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('retains the original crop library attribution in the distributed ISC notice', () => {
  const notice = readFileSync('src/tools/image-resize-crop/crop.NOTICE.txt', 'utf8');
  expect(notice).toContain('Copyright (c) 2015, Dominic Tobias');
});
