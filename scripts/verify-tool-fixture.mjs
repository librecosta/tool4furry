// Opt-in platform audit. Config and compilation read the SAME isolated Registry.
import assert from 'node:assert/strict';
import { cp, mkdir, mkdtemp, readFile, readdir, symlink, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { verifyBuildGraph } from '../tests/fixtures/build-graph.mjs';
import { staticData } from './static-data.mjs';

const region = process.argv[2] ?? 'cn';
assert(['cn', 'global'].includes(region), 'Specify cn or global');
const { localePaths } = await staticData('src/i18n/locale.ts');
const root = process.cwd();
const validation = resolve(root, '../.validation');
await mkdir(validation, { recursive: true });
const run = await mkdtemp(join(validation, 'multi-tool-'));
const source = join(run, 'source');
await mkdir(source);
for (const directory of ['src', 'public', 'tests', 'scripts', 'deploy'])
  await cp(join(root, directory), join(source, directory), { recursive: true });
for (const file of ['astro.config.mjs', 'tsconfig.json', 'package.json'])
  await cp(join(root, file), join(source, file));
// The isolated Registry below replaces real routes, so use a local-only SEO graph.
await writeFile(join(source, 'src/config/alternate-publication.ts'),
  'export const activeSnapshot = { schemaVersion: 1, deployment: null } as const;\n');
await symlink(join(root, 'node_modules'), join(source, 'node_modules'), process.platform === 'win32' ? 'junction' : 'dir');
const outDir = resolve(source, '../.validation/platform-v04a', region);
const registryPath = 'src/tools/registry.ts';
const contentPath = 'src/site/tool-content.ts';
const loadersPath = 'src/tools/loaders.ts';
const runtimePath = 'src/tools/ToolRuntime.tsx';
const sharedPath = 'tests/fixtures/FixtureTool.tsx';
const originals = Object.fromEntries(await Promise.all([registryPath, contentPath, loadersPath,
  runtimePath, sharedPath, 'astro.config.mjs', 'src/tools/image-converter/definition.ts'].map(async path => [path, await readFile(join(root, path), 'utf8')])));
const normalize = path => path.replaceAll('\\', '/');
const fixtureIds = [...Array.from({ length: 20 }, (_, i) => `fixture-${i + 1}`),
  'image-resizer-fixture', 'character-editor-fixture', 'cn-only-fixture'];
const resources = { 'image-resizer-fixture': 'resizer', 'character-editor-fixture': 'editor', 'cn-only-fixture': 'cn' };
const imageEntries = [
  ['image-converter', 'src/tools/image-converter/ImageConverter.tsx'],
  ['image-resize-crop', 'src/tools/image-resize-crop/ImageResizeCrop.tsx'],
  ['palette-extractor', 'src/tools/palette-extractor/PaletteExtractor.tsx'],
  ['image-compressor', 'src/tools/image-compressor/ImageCompressor.tsx'],
  ['comic-page-organizer', 'src/tools/comic-page-organizer/ComicPageOrganizer.tsx'],
  ['image-watermark', 'src/tools/image-watermark/ImageWatermark.tsx'],
  ['exif-metadata', 'src/tools/exif-metadata/ExifMetadata.tsx'],
];
const expectedEntries = Object.fromEntries([
  ...imageEntries,
  ['subtitle-tools', 'src/tools/subtitle-tools/SubtitleTools.tsx'],
  ...fixtureIds.map(id => [id, resources[id] ? `tests/fixtures/build-resources/${resources[id]}.tsx` : 'tests/fixtures/FixtureTool.tsx']),
]);
const publicationPath = join(source, 'tests/fixtures/publication.ts');
const originalPublication = await readFile(publicationPath, 'utf8');
const contentFixturePath = join(source, 'tests/fixtures/content.ts');
const originalContent = await readFile(contentFixturePath, 'utf8');
const evidence = [];

async function configure(phase) {
  const graphDirectory = JSON.stringify(join(run, `${phase}-graph`));
  const originalConfig = originals['astro.config.mjs'];
  const workerPlugins = 'plugins: () => [guardTranslationProjection(true)]';
  const clientPlugins = '    plugins: [';
  assert(originalConfig.includes(workerPlugins) && originalConfig.includes(clientPlugins), 'Graph probe seams changed');
  const config = originalConfig
    .replace(workerPlugins, `plugins: () => [guardTranslationProjection(true), buildGraphProbe(${graphDirectory}, 'worker')]`)
    .replace(clientPlugins, `${clientPlugins}\n      buildGraphProbe(${graphDirectory}, 'client'),`);
  await writeFile(join(source, 'astro.config.mjs'), "import { buildGraphProbe } from './tests/fixtures/build-graph.mjs';\n" + config);
  await writeFile(join(source, runtimePath), originals[runtimePath]);
  await writeFile(join(source, sharedPath), originals[sharedPath]);
  const expression = phase === 'empty'
    ? "publicationFixtures.map(tool => tool.id === 'cn-only-fixture' ? tool : { ...tool, status: 'draft' as const })"
    : 'publicationFixtures';
  const registry = originals[registryPath].replace(
    /export const tools: readonly ToolDefinition\[\] = [\s\S]*?;\r?\n/,
    original => original.replace('export const tools:', 'const realTools:') +
      `export const tools: readonly ToolDefinition[] = [
  ...${expression},
  ...realTools.filter(tool => !publicationFixtures.some(fixture => fixture.id === tool.id))
    .map(tool => ({ ...tool, status: 'draft' as const })),
];\n`,
  );
  assert.notEqual(registry, originals[registryPath], 'Registry seam changed');
  await writeFile(join(source, registryPath), "import { publicationFixtures } from '../../tests/fixtures/publication';\n" + registry);
  const content = originals[contentPath].replace(
    'Object.entries(sourceContents)',
    'Object.entries({ ...fixtureContents, ...sourceContents })',
  );
  assert.notEqual(content, originals[contentPath], 'Static content seam changed');
  await writeFile(join(source, contentPath), "import { fixtureContents } from '../../tests/fixtures/content';\n" + content);
  // No transform-time Registry replacement. Only copied metadata changes.
  await writeFile(publicationPath, ['promoted', 'swapped-loaders'].includes(phase)
    ? originalPublication.replace("fixtureTool('image-resizer-fixture', { status: 'draft' })", "fixtureTool('image-resizer-fixture')")
    : originalPublication);
  const fixtureContent = phase === 'missing-content'
    ? originalContent.replace('localeIds.map(', "localeIds.filter(locale => locale !== 'en').map(") : originalContent;
  if (phase === 'missing-content') assert.notEqual(fixtureContent, originalContent, 'Missing content seam changed');
  await writeFile(contentFixturePath, fixtureContent);
  const entries = fixtureIds.filter(id => phase !== 'missing-loader' || id !== 'cn-only-fixture').map(id => {
    let target = resources[id] ? `build-resources/${resources[id]}` : 'FixtureTool';
    // Both tools remain Published and both resource sets still exist. Counts and
    // marker checks alone cannot distinguish this deliberately swapped binding.
    if (phase === 'swapped-loaders' && ['image-resizer-fixture', 'character-editor-fixture'].includes(id))
      target = `build-resources/${id === 'image-resizer-fixture' ? 'editor' : 'resizer'}`;
    return `  '${id}': import.meta.env.DEV || import.meta.env.T4F_TOOL_${id.replaceAll('-', '_').toUpperCase()}_AVAILABLE\n    ? () => import('../../tests/fixtures/${target}') : undefined,`;
  });
  // Explicit literal import branches, exactly like the production Loader.
  const loaders = originals[loadersPath].replace(/\n};\s*$/, `\n${entries.join('\n')}\n};\n`);
  assert.notEqual(loaders, originals[loadersPath], 'Loader seam changed');
  await writeFile(join(source, loadersPath), loaders);
  if (phase === 'shared-draft-leak')
    await writeFile(join(source, sharedPath), "import draftAsset from './build-resources/resizer.wasm?url';\n" +
      originals[sharedPath].replace('<div data-fixture-counter>', '<div data-fixture-counter data-draft-asset={draftAsset}>'));
  if (phase === 'eager-published')
    await writeFile(join(source, runtimePath), "import EagerLeak from '../../tests/fixtures/build-resources/cn';\n" +
      originals[runtimePath].replace('<div data-tool-runtime={toolId}>', '<div data-tool-runtime={toolId}><EagerLeak />'));
}

async function build(phase, failure, graphFailure) {
  await configure(phase);
  const result = spawnSync(process.execPath, [join(root, 'node_modules/astro/bin/astro.mjs'), 'build', '--outDir', outDir], {
    cwd: source, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024,
    env: { ...process.env, SITE_REGION: region, NODE_ENV: 'production' },
  });
  const log = (result.stdout ?? '') + (result.stderr ?? '');
  await writeFile(join(run, `${phase}.log`), log);
  if (failure) {
    assert.notEqual(result.status, 0, `Expected ${phase} build to fail`);
    assert(log.includes(failure), `${phase} failed for an unrelated reason; see ${run}`);
    evidence.push({ phase, rejected: failure });
    console.log(`Verified ${phase}: ${failure}`);
    return;
  }
  assert.equal(result.status, 0, `Fixture ${phase} build failed; see ${run}/${phase}.log`);
  const files = (await readdir(outDir, { recursive: true })).map(normalize);
  const text = Object.fromEntries(await Promise.all(files.filter(file => /\.(js|css|html|xml|txt)$/.test(file))
    .map(async file => [file, await readFile(join(outDir, file), 'utf8')])));
  const allText = Object.values(text).join('\n');
  const available = phase === 'empty' ? [] : [...imageEntries.map(([id]) => id), ...fixtureIds.filter(id =>
    id.startsWith('fixture-') || id === 'cn-only-fixture' && region === 'cn' ||
    id === 'character-editor-fixture' && region === 'global' || id === 'image-resizer-fixture' && ['promoted', 'swapped-loaders'].includes(phase))];
  for (const { params: { locale } } of localePaths(region)) {
    const prefix = locale ? `${locale}/` : '';
    assert.deepEqual(files.filter(file => new RegExp(`^${prefix}tools/[^/]+/index\\.html$`).test(file)).sort(),
      available.map(id => `${prefix}tools/${id}/index.html`).sort(), 'Every published locale follows the Registry gate');
    for (const id of Object.keys(expectedEntries)) {
      const expected = available.includes(id);
      for (const page of [`${prefix}index.html`, `${prefix}tools/index.html`]) {
        if (page.endsWith('tools/index.html')) assert.equal(text[page].includes(`data-tool-card="${id}"`), expected);
        if (!expected) assert(!text[page].includes(`href="/${prefix}tools/${id}/"`), 'No excluded discovery link');
      }
      assert.equal(text['sitemap-0.xml'].includes(`/${prefix}tools/${id}/`), expected);
      assert.equal(text['llms.txt'].includes(`/${prefix}tools/${id}/`), expected && !prefix);
    }
  }
  const check = spawnSync(process.execPath, ['scripts/verify-build.mjs', region, outDir, '--fixture'], { cwd: source, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  await writeFile(join(run, `${phase}-guard.log`), (check.stdout ?? '') + (check.stderr ?? ''));
  assert.equal(check.status, 0, `Static guards failed; see ${run}/${phase}-guard.log`);
  const privateResults = {};
  // The leak counterexample intentionally violates aggregate exclusion too.
  // Its diagnostic must come from ownership, after a successful real build.
  for (const [id, asset] of phase === 'shared-draft-leak' ? [] : Object.entries(resources)) {
    const expected = available.includes(id);
    const wasm = files.filter(file => new RegExp(`/${asset}-[\\w-]+\\.wasm$`).test(file));
    const worker = files.filter(file => new RegExp(`/${asset}\\.worker-[\\w-]+\\.js$`).test(file));
    assert.equal(wasm.length, expected ? 1 : 0, `${id} WASM eligibility`);
    assert.equal(worker.length, expected ? 1 : 0, `${id} Worker eligibility`);
    assert.equal(allText.includes(`${asset}-private`), expected, `${id} private JS/CSS chain eligibility`);
    if (expected) {
      assert(Object.entries(text).some(([file, code]) => file.endsWith('.css') && code.includes(`--e2b-${asset}-private`)));
      const binary = await readFile(join(outDir, wasm[0]));
      assert.deepEqual(binary, await readFile(join(source, `tests/fixtures/build-resources/${asset}.wasm`)));
      const { instance } = await WebAssembly.instantiate(binary);
      assert.equal(instance.exports.answer(), 42);
      assert(text[worker[0]].includes(wasm[0].split('/').at(-1)), 'Worker imports the emitted WASM');
    }
    privateResults[id] = { included: expected, wasm, worker };
  }
  const shared = Object.entries(text).filter(([file, code]) => file.endsWith('.js') && code.includes('e2b-shared-published-v1'));
  assert.equal(shared.length, phase === 'empty' ? 0 : 1, 'One real shared module, no excluded private dependencies');
  const graphDirectory = join(run, `${phase}-graph`);
  const graphFiles = await readdir(graphDirectory);
  const client = JSON.parse(await readFile(join(graphDirectory, 'client.json'), 'utf8'));
  const workers = await Promise.all(graphFiles.filter(file => file.startsWith('worker-'))
    .map(async file => JSON.parse(await readFile(join(graphDirectory, file), 'utf8'))));
  // Read the actual copied Loader, including the negative scenario's bindings.
  const loaders = await readFile(join(source, loadersPath), 'utf8');
  await writeFile(join(graphDirectory, 'loaders.ts'), loaders);
  const verify = () => verifyBuildGraph({ client, workers, loaderSource: loaders, expectedEntries, available, resources, text });
  let graph;
  if (graphFailure) {
    assert.throws(verify, error => error.message.startsWith(graphFailure), `Wrong ownership rejection in ${phase}`);
    graph = { rejected: graphFailure, buildSucceeded: true, staticGuardsPassed: true, aggregateChecksPassed: phase !== 'shared-draft-leak' };
  } else graph = verify();
  await writeFile(join(graphDirectory, 'ownership.json'), JSON.stringify(graph, null, 2));
  const snapshot = join(run, phase);
  await cp(outDir, snapshot, { recursive: true });
  await writeFile(join(snapshot, 'FIXTURE-ONLY.txt'), 'Test output only. Never deploy.\n');
  evidence.push({ phase, tools: available, resources: privateResults, sharedChunks: shared.map(([file]) => file), graph, output: snapshot });
  console.log(`Verified ${region}/${phase}: ${graphFailure ?? `${available.length} tools; routes, resources, ownership graph and static guards`}.`);
}

try {
  await build('baseline');
  if (region === 'cn') {
    await build('missing-loader', 'cn-only-fixture: missing loader');
    await build('missing-content', 'Missing tool content: fixture-1/cn/en');
    await build('eager-published', undefined, 'G2 runtime eagerly imports tool: cn-only-fixture');
    await build('shared-draft-leak', undefined, 'G2 excluded private dependency: image-resizer-fixture');
  } else {
    await build('promoted');
    await build('swapped-loaders', undefined, 'G2 loader binding: image-resizer-fixture');
    // Same output directory: Published -> Draft must remove stale assets.
    await build('empty');
  }
} finally {
  for (const [path, before] of Object.entries(originals))
    assert.equal(await readFile(join(root, path), 'utf8'), before, `Real workspace changed: ${path}`);
}
await writeFile(join(run, 'evidence.json'), JSON.stringify({ region, evidence }, null, 2) + '\n');
console.log(`Multi-tool build audit passed. Evidence and isolated sources: ${run}`);
