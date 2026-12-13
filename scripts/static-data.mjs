import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { register } from 'node:module';
import { extname, relative, resolve as resolvePath } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';

// Read the same pure metadata graph as Astro. Stable module URLs let Node
// share dependencies instead of embedding their sources in every importer.
const workspace = pathToFileURL(resolvePath('.') + '/').href;
let registered = false;
export function staticData(path) {
  if (!registered) {
    register(import.meta.url);
    registered = true;
  }
  return import(new URL(path, workspace).href);
}

export function resolve(specifier, context, nextResolve) {
  if (!context.parentURL?.startsWith(workspace) || !context.parentURL.endsWith('.ts'))
    return nextResolve(specifier, context);
  assert(specifier.startsWith('.'), 'Metadata must use pure local imports');
  const url = new URL(specifier, context.parentURL);
  if (!extname(url.pathname)) url.pathname += '.ts';
  return nextResolve(url.href, context);
}

export async function load(url, context, nextLoad) {
  if (!url.startsWith(workspace)) return nextLoad(url, context);
  if (/\.(?:png|avif|svg|webp|jpe?g|ico)\?url&no-inline$/.test(url)) {
    const source = relative(process.cwd(), fileURLToPath(url)).replaceAll('\\', '/');
    assert(source.startsWith('src/assets/'), 'Component URL imports belong to src/assets');
    return { format: 'module', source: `export default ${JSON.stringify(source)};`, shortCircuit: true };
  }
  if (!url.endsWith('.ts')) return nextLoad(url, context);
  const { outputText } = ts.transpileModule(await readFile(new URL(url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.ESNext } });
  return { format: 'module', source: outputText, shortCircuit: true };
}

// Astro marks plain island props and nested records with kind 0, and arrays with 1.
export function unpackAstroObject(record) {
  function unpack([kind, value]) {
    if (kind === 1) return value.map(unpack);
    assert.equal(kind, 0, 'Projected props must use only plain records and values');
    return value !== null && typeof value === 'object' ? unpackAstroObject(value) : value;
  }
  return Object.fromEntries(Object.entries(record).map(([key, prop]) => [key, unpack(prop)]));
}
