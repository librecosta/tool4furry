import { readFile, readdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import ts from 'typescript';
import { staticData } from './static-data.mjs';

const [
  { resources }, { auditScopeMessages, projectToolMessages }, { auditSiteMessages },
  { auditCatalogMessages }, { assertLocaleConfiguration, regionIds, regions }, { assertPublishedContent },
  { publicPageGraph }, { getInformationContent },
] = await Promise.all([
  'src/i18n/resources.ts', 'src/i18n/tool-messages.ts', 'src/i18n/messages.ts',
  'src/site/catalog-copy.ts', 'src/config/region.ts', 'src/site/tool-content.ts',
  'src/site/page-variants.ts', 'src/site/information-content.ts',
].map(staticData));

assertLocaleConfiguration();
assertPublishedContent();

const issues = [];
const sources = new Map();
const registeredLocales = new Set(regionIds.flatMap(region => regions[region].targetLocales));
for (const [scope, { en }] of Object.entries(resources)) {
  for (const locale of Object.keys(resources[scope].translations)) {
    if (!registeredLocales.has(locale) || locale === 'en') issues.push(`${scope}: invalid override locale ${locale}`);
  }
  for (const key of Object.keys(en)) {
    if (!key.startsWith(`${scope}.`)) issues.push(`${scope}: key belongs to another scope: ${key}`);
    if (sources.has(key)) issues.push(`${scope}: duplicate source key ${key}`);
    sources.set(key, scope);
  }
}

// Qualified key literals can also be referenced by error objects and control tables.
// Static analysis verifies every key-shaped translation call and counts direct references.
const referenced = new Set();
const toolProjections = new Map();
const currentTools = new Set(regionIds.flatMap(region => publicPageGraph.pages(region).flatMap(page => page.tool?.id ?? [])));
let oldCalls = 0;
const toolScopes = new Set(Object.keys(resources));
const sourcePaths = (await readdir('src', { recursive: true })).map(path => path.replaceAll('\\', '/'));
for (const path of sourcePaths.filter(path => /\.(?:ts|tsx|astro)$/.test(path))) {
  const text = await readFile(resolve('src', path), 'utf8');
  const isResource = path.startsWith('i18n/resources/');
  if (path.endsWith('.astro')) {
    for (const [, key] of text.matchAll(/(?:\bt\(|\btranslate\([^,]+,\s*)['"]([^'"]+)['"]/g)) {
      if (sources.has(key)) referenced.add(key);
    }
    continue;
  }
  const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
  const toolId = /^tools\/([^/]+)\//.exec(path)?.[1];
  if (currentTools.has(toolId) && !toolProjections.has(toolId)) toolProjections.set(toolId, projectToolMessages(toolId, 'en'));
  const projection = toolProjections.get(toolId);
  function visit(node) {
    if (!isResource && ts.isStringLiteralLike(node) && sources.has(node.text)) {
      referenced.add(node.text);
      if (projection && !Object.hasOwn(projection, node.text)) issues.push(`${path}: message is outside the tool's projection: ${node.text}`);
    }
    if (isResource && ts.isObjectLiteralExpression(node)) {
      let parent = node.parent;
      if (ts.isAsExpression(parent) || ts.isSatisfiesExpression(parent)) parent = parent.parent;
      const seen = new Set();
      for (const property of ts.isVariableDeclaration(parent) ? node.properties : []) {
        if (!property.name || (!ts.isIdentifier(property.name) && !ts.isStringLiteralLike(property.name))) continue;
        if (seen.has(property.name.text)) issues.push(`${path}: duplicate message ${property.name.text}`);
        seen.add(property.name.text);
      }
    }
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
      const name = node.expression.text;
      const key = node.arguments[name === 'translate' ? 1 : 0];
      if (name === 'tr') oldCalls++;
      if (key && ts.isStringLiteralLike(key) && ['t', 'translate', 'fail'].includes(name) &&
          toolScopes.has(key.text.split('.')[0]) && !sources.has(key.text)) {
        issues.push(`${path}: missing English message ${key.text}`);
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}
if (oldCalls) issues.push(`${oldCalls} retired tr calls remain`);
const directReferences = referenced.size;

// The shared Creative Asset Library looks up keys from catalog IDs at runtime.
const assets = JSON.parse(await readFile('src/assets/creative/catalog.json', 'utf8'));
const assetKeys = new Set(assets.flatMap(({ id, category }) => [
  `ui-creative-assets.title.${id}`, `ui-creative-assets.category.${category}`,
]));
for (const key of assetKeys) {
  if (!sources.has(key)) issues.push(`Creative asset catalog is missing an English message: ${key}`);
  else referenced.add(key);
}
const unreferenced = [...sources.keys()].filter(key => !referenced.has(key));
for (const key of unreferenced) issues.push(`Message has no source reference: ${key}`);

function summary(audit) {
  for (const { locale, key, code } of audit.diagnostics) issues.push(`${locale}/${key}: ${code}`);
  const { counts, fallbackKeys } = audit;
  return { keys: Object.keys(audit.statuses).length, ...counts, fallbackKeys };
}

const regionalReport = Object.fromEntries(regionIds.map(region => [region, Object.fromEntries(
  regions[region].publishedLocales.map(locale => {
    const pages = publicPageGraph.pages(region).filter(page => page.locale === locale);
    const tools = pages.flatMap(page => page.tool ?? []);
    for (const kind of ['about', 'privacy', 'terms']) getInformationContent(region, locale, kind);
    const scopes = new Set(tools.flatMap(tool => Object.keys(projectToolMessages(tool.id, locale)).map(key => sources.get(key))));
    const site = auditSiteMessages(locale);
    for (const key of ['homeTitle', 'homeDescription', 'homeHeroLead', 'homeHeroClose', 'homeHeroIntroLead',
      'homeHeroIntroDetail', 'catalogTitle', 'catalogDescription', 'tools', 'catalogIntro', 'toolSteps', 'toolLimitations', 'toolFaq']) {
      if (site.statuses[key] !== 'translated') issues.push(`${region}/${locale}: missing localized static content ${key}`);
    }
    const domains = {
      site: summary(site),
      catalog: summary(auditCatalogMessages(locale)),
      ...Object.fromEntries([...scopes].sort().map(scope => [scope, summary(auditScopeMessages(scope, locale))])),
    };
    return [locale, { pages: pages.length, tools: tools.length, domains }];
  }),
)]));

// Qualify messages for Draft and LAB in development without adding them to production.
const development = Object.fromEntries(Object.entries(resources).map(([scope, { translations }]) => [scope, Object.fromEntries(
  ['en', ...Object.keys(translations)].map(locale => [locale, summary(auditScopeMessages(scope, locale))]),
)]));

const report = {
  runtimeKeys: sources.size,
  directRuntimeReferences: directReferences,
  catalogRuntimeReferences: assetKeys.size,
  retiredTrCalls: oldCalls,
  unreferenced,
  regionalReport,
  development,
};
const reportPath = process.argv[2];
if (reportPath) await writeFile(reportPath, JSON.stringify(report, null, 2) + '\n', 'utf8');

for (const [region, locales] of Object.entries(report.regionalReport)) {
  for (const [locale, { pages, tools, domains }] of Object.entries(locales)) {
    const counts = Object.values(domains).reduce((sum, domain) => ({
      keys: sum.keys + domain.keys,
      fallback: sum.fallback + domain.fallback,
      intentionalEnglish: sum.intentionalEnglish + domain.intentionalEnglish,
    }), { keys: 0, fallback: 0, intentionalEnglish: 0 });
    console.log(`${region}/${locale}: ${pages} pages, ${tools} tools, ${counts.keys} message keys, ${counts.fallback} fallbacks, ${counts.intentionalEnglish} intentional English`);
  }
}
console.log(`Source: ${sources.size} runtime keys, ${directReferences} direct references, ${assetKeys.size} creative asset keys, ${oldCalls} retired tr calls`);
if (issues.length) {
  console.error([...new Set(issues)].join('\n'));
  process.exitCode = 1;
}
