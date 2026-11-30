import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, extname, relative, resolve } from 'node:path';
import ts from 'typescript';

// Read the same pure metadata graph as Astro, without importing React/tool code.
// Local TS imports are resolved for this Node audit only; no generated sources.
// URL imports become source paths here, then final HTML URLs are byte-verified.
export async function staticData(path) {
  return import(await metadataURL(resolve(path)));
}
const metadataURLs = new Map();
async function metadataURL(path) {
  if (metadataURLs.has(path)) return metadataURLs.get(path);
  let js = ts.transpileModule(await readFile(path, 'utf8'), { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
  const parsed = ts.createSourceFile(path, js, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  for (const statement of [...parsed.statements].reverse()) {
    if (!ts.isImportDeclaration(statement) && !ts.isExportDeclaration(statement)) continue;
    const specifier = statement.moduleSpecifier;
    if (!specifier) continue;
    assert(ts.isStringLiteral(specifier) && specifier.text.startsWith('.'), 'Metadata must use pure local imports');
    let dependencyURL;
    if (/\.(?:png|avif|svg|webp|jpe?g|ico)\?url&no-inline$/.test(specifier.text)) {
      const source = relative(process.cwd(), resolve(dirname(path), specifier.text.split('?')[0])).replaceAll('\\', '/');
      assert(source.startsWith('src/assets/'), 'Component URL imports belong to src/assets');
      dependencyURL = 'data:text/javascript;base64,' + Buffer.from(`export default ${JSON.stringify(source)};`).toString('base64');
    } else {
      const dependency = resolve(dirname(path), specifier.text + (extname(specifier.text) ? '' : '.ts'));
      dependencyURL = await metadataURL(dependency);
    }
    js = js.slice(0, specifier.getStart(parsed)) + JSON.stringify(dependencyURL) + js.slice(specifier.end);
  }
  const url = 'data:text/javascript;base64,' + Buffer.from(js).toString('base64');
  metadataURLs.set(path, url);
  return url;
}

// Astro marks plain island props and nested records with kind 0.
export function unpackAstroObject(record) {
  return Object.fromEntries(Object.entries(record).map(([key, [kind, value]]) => {
    assert.equal(kind, 0, 'A projected message must use only plain records and values');
    return [key, value !== null && typeof value === 'object' ? unpackAstroObject(value) : value];
  }));
}
