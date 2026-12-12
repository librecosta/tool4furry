import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { expect, it } from 'vitest';

const read = (path: string) => readFileSync(path, 'utf8');
it('ships the complete JSON language and grammar notices separately from the shared editor', () => {
  const toolNotice = read('src/tools/json-formatter/json-language.NOTICE.txt').replace(/\r\n/g, '\n');
  const sharedNotice = read('src/ui/text-editor/codemirror.NOTICE.txt');
  const resolvePackage = (name: string, resolver: ReturnType<typeof createRequire>) => {
    let root = dirname(resolver.resolve(name));
    while (!existsSync(join(root, 'package.json'))) root = dirname(root);
    return { root, manifest: JSON.parse(read(join(root, 'package.json'))) };
  };
  const language = resolvePackage('@codemirror/lang-json', createRequire(import.meta.url));
  const grammar = resolvePackage('@lezer/json', createRequire(join(language.root, 'package.json')));
  for (const { root, manifest: pkg } of [language, grammar]) {
    expect(pkg.license).toBe('MIT');
    expect(toolNotice).toContain(`${pkg.name}@${pkg.version}`);
    expect(toolNotice).toContain(read(join(root, 'LICENSE')).replace(/\r\n/g, '\n'));
    expect(sharedNotice).not.toContain(`${pkg.name}@`);
  }
});

it('ships the complete MIT license of every installed editor runtime dependency', () => {
  const notice = read('src/ui/text-editor/codemirror.NOTICE.txt').replace(
    /\r\n/g,
    '\n',
  );
  const visited = new Set<string>();
  function visit(name: string, resolver = createRequire(import.meta.url)) {
    let root = dirname(resolver.resolve(name));
    while (!existsSync(join(root, 'package.json'))) root = dirname(root);
    const pkg = JSON.parse(read(join(root, 'package.json')));
    if (visited.has(pkg.name)) return;
    visited.add(pkg.name);
    expect(pkg.license, pkg.name).toBe('MIT');
    expect(notice).toContain(`${pkg.name}@${pkg.version}`);
    expect(notice, pkg.name).toContain(
      read(join(root, 'LICENSE')).replace(/\r\n/g, '\n'),
    );
    const nested = createRequire(join(root, 'package.json'));
    for (const dependency of Object.keys(pkg.dependencies ?? {}))
      visit(dependency, nested);
  }
  for (const name of [
    '@codemirror/state',
    '@codemirror/view',
    '@codemirror/commands',
  ])
    visit(name);
  expect(visited.size).toBeGreaterThanOrEqual(3);
});
