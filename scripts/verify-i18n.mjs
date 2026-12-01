import { readFile, readdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import ts from 'typescript';
import { staticData } from './static-data.mjs';
import assert from 'node:assert/strict';

const [
  { resources }, { auditScopeMessages, projectToolMessages }, { auditSiteMessages },
  { auditCatalogMessages }, { assertLocaleConfiguration, regionIds, regions }, { assertPublishedContent, getToolPageContent, toolPageContents },
  { publicPageGraph, createPageGraph }, { getInformationContent }, { tools: registry },
  { pageCandidateLocales }, { localizedHomepage, localizedTaxonomy, localizedInformation },
] = await Promise.all([
  'src/i18n/resources.ts', 'src/i18n/tool-messages.ts', 'src/i18n/messages.ts',
  'src/site/catalog-copy.ts', 'src/config/region.ts', 'src/site/tool-content.ts',
  'src/site/page-variants.ts', 'src/site/information-content.ts',
  'src/tools/registry.ts', 'src/config/locale-preview.ts', 'src/site/localized/site-copy.ts',
].map(staticData));

assertLocaleConfiguration();
assertPublishedContent();

const issues = [];
const sources = new Map();
// Some existing tool APIs substitute literal tokens after message projection.
// Their names are invisible to the message interpolator but still part of the copy contract.
const literalTokens = text => [...text.matchAll(/\{\{([A-Za-z]\w*)\}\}/g)].map(([, token]) => token).sort().join(',');
const registeredLocales = new Set(regionIds.flatMap(region => regions[region].targetLocales));
for (const [scope, { en, translations }] of Object.entries(resources)) {
  for (const locale of Object.keys(translations)) {
    if (!registeredLocales.has(locale) || locale === 'en') issues.push(`${scope}: invalid override locale ${locale}`);
  }
  for (const key of Object.keys(en)) {
    if (!key.startsWith(`${scope}.`)) issues.push(`${scope}: key belongs to another scope: ${key}`);
    if (sources.has(key)) issues.push(`${scope}: duplicate source key ${key}`);
    sources.set(key, scope);
    const source = en[key];
    const tokens = typeof source === 'string' && literalTokens(source);
    if (!tokens) continue;
    for (const [locale, entries] of Object.entries(translations)) {
      const target = entries[key];
      if (target === undefined || target?.english === true) continue;
      if (typeof target !== 'string' || literalTokens(target) !== tokens)
        issues.push(`${locale}/${key}: literal substitution tokens must match English: ${tokens}`);
    }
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
  const statuses = Object.entries(audit.statuses);
  const intentionalEnglishKeys = statuses.filter(([, status]) => status === 'intentionalEnglish').map(([key]) => key);
  return { keys: statuses.length, ...counts, fallbackKeys, intentionalEnglishKeys };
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

const candidateGraph = createPageGraph(registry, undefined, { dev: true, locales: pageCandidateLocales });
const candidateTools = registry.filter(tool => tool.regions.includes('global'));
const scripts = { 'zh-Hant': /\p{Script=Han}/u, ja: /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u, ko: /\p{Script=Hangul}/u };

function assertLocalizedText(locale, target, source, path) {
  if (Object.hasOwn(scripts, locale)) assert(scripts[locale].test(target), path);
  else assert.notEqual(target, source, path);
}

function staticFields(target, source, path) {
  if (typeof source === 'string') {
    assert.equal(typeof target, 'string', path);
    if (/(?:\.href|\.id)$/.test(path)) {
      assert.equal(target, source, path);
      return 0;
    }
    if (source.trim()) assert(target.trim(), path);
    return target.trim() ? 1 : 0;
  }
  assert(target && typeof target === 'object', path);
  if (Array.isArray(source)) assert.equal(target.length, source.length, path);
  return Object.entries(source).reduce((sum, [key, value]) => sum + staticFields(target[key], value, `${path}.${key}`), 0);
}

const candidates = Object.fromEntries(pageCandidateLocales.map(locale => {
  const domainMessages = Object.fromEntries(Object.keys(resources).filter(scope => scope !== 'lab')
    .map(scope => [scope, summary(auditScopeMessages(scope, locale))]));
  const site = summary(auditSiteMessages(locale));
  const catalog = summary(auditCatalogMessages(locale));
  const tools = Object.fromEntries(candidateTools.map(tool => {
    const route = `global/${locale}/${tool.id}`;
    const content = getToolPageContent(tool, 'global', undefined, true, locale);
    const { headings, ...source } = toolPageContents[tool.id].en;
    const requiredSeo = headings ? { ...source, headings } : source;
    const registryFields = staticFields(tool.copy[locale], tool.copy.en, `${route}/registry`);
    const seoFields = staticFields(content, requiredSeo, `${route}/seo`);
    for (const key of ['title', 'description', 'intro'])
      assertLocalizedText(locale, content[key], source[key], `${route}: ${key} needs target-language text`);
    assert(Object.hasOwn(tool.copy, locale), `${route}: no registry copy`);
    const sharedScopes = [...new Set(Object.keys(projectToolMessages(tool.id, locale)).map(key => sources.get(key)))].sort();
    return [tool.id, { registryFields, seoFields, status: tool.status, ownMessages: domainMessages[tool.id], scopes: sharedScopes }];
  }));
  const information = Object.fromEntries(['about', 'privacy', 'terms'].map(kind => {
    const content = getInformationContent('global', locale, kind);
    assert.strictEqual(content, localizedInformation[locale]?.[kind], `${locale}/${kind}: no localized information`);
    assertLocalizedText(locale, content.h1, getInformationContent('global', 'en', kind).h1, `${locale}/${kind}: no localized heading`);
    return [kind, staticFields(content, getInformationContent('global', 'en', kind), `${locale}/${kind}`)];
  }));
  const homepage = localizedHomepage[locale];
  const taxonomy = localizedTaxonomy[locale];
  assert(homepage && taxonomy, `${locale}: missing homepage or taxonomy`);
  const alternates = candidateGraph.pages('global').filter(page => page.locale === locale)
    .map(page => candidateGraph.getSeo(page));
  assert(alternates.every(({ canonical, alternates }) => alternates.some(({ url }) => url === canonical)));
  return [locale, { tools, information, domains: { site, catalog, ...domainMessages },
    homepageFields: staticFields(homepage, localizedHomepage.ja, `${locale}/homepage`),
    taxonomyFields: staticFields(taxonomy, localizedTaxonomy.ja, `${locale}/taxonomy`),
    calculatedIndexPages: alternates.length,
    lab: summary(auditScopeMessages('lab', locale)),
  }];
}));

const report = {
  runtimeKeys: sources.size,
  directRuntimeReferences: directReferences,
  catalogRuntimeReferences: assetKeys.size,
  retiredTrCalls: oldCalls,
  unreferenced,
  regionalReport,
  development,
  candidates,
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
for (const [locale, { tools, domains, information }] of Object.entries(candidates)) {
  const counts = Object.values(domains).reduce((sum, domain) => ({
    keys: sum.keys + domain.keys,
    fallback: sum.fallback + domain.fallback,
    intentionalEnglish: sum.intentionalEnglish + domain.intentionalEnglish,
  }), { keys: 0, fallback: 0, intentionalEnglish: 0 });
  console.log(`global/${locale} (candidate): ${Object.keys(tools).length} tools, ${counts.keys} message keys, ${counts.fallback} fallbacks, ${counts.intentionalEnglish} intentional English, ${Object.keys(information).length} information pages`);
}
console.log(`Source: ${sources.size} runtime keys, ${directReferences} direct references, ${assetKeys.size} creative asset keys, ${oldCalls} retired tr calls`);
if (issues.length) {
  console.error([...new Set(issues)].join('\n'));
  process.exitCode = 1;
}
