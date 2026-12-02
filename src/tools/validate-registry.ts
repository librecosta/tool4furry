import { domains, groups, audiences, contexts } from '../site/taxonomy';
import { roles } from '../site/roles';
import { publishedLocales } from '../i18n/locale';
import { regions, type Region } from '../config/region';
import type { ToolDefinition } from './types';

// Pure validation: the caller supplies loader presence; metadata never imports implementations.
export function registryIssues(
  registry: readonly ToolDefinition[],
  loaders: Readonly<Record<string, unknown>>,
  region?: Region,
) {
  const issues: string[] = [];
  const ids = new Set<string>();
  const slugs = new Set<string>();
  const knownList = (
    values: readonly string[],
    known: object,
    label: string,
  ) => {
    if (new Set(values).size !== values.length)
      issues.push(`${label}: duplicate values`);
    for (const value of values)
      if (!Object.hasOwn(known, value))
        issues.push(`${label}: unknown ${value}`);
  };
  for (const tool of registry) {
    for (const [key, seen] of [
      ['id', ids],
      ['slug', slugs],
    ] as const) {
      const value = tool[key];
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value))
        issues.push(`${tool.id}: invalid ${key}`);
      if (seen.has(value)) issues.push(`${tool.id}: duplicate ${key}`);
      seen.add(value);
    }
    if (!Object.hasOwn(domains, tool.category))
      issues.push(`${tool.id}: unknown category`);
    if (
      !Object.hasOwn(groups, tool.group) ||
      groups[tool.group]?.category !== tool.category
    )
      issues.push(`${tool.id}: invalid category/group relationship`);
    knownList(tool.audiences ?? [], audiences, `${tool.id}: audiences`);
    knownList(tool.contexts ?? [], contexts, `${tool.id}: contexts`);
    knownList(tool.roles ?? [], roles, `${tool.id}: roles`);
    knownList(tool.regions, regions, `${tool.id}: regions`);
    if (!tool.regions.length) issues.push(`${tool.id}: missing regions`);
    if (!['draft', 'published'].includes(tool.status))
      issues.push(`${tool.id}: invalid status`);
    if (!['canvas', 'form', 'batch', 'custom'].includes(tool.mode))
      issues.push(`${tool.id}: invalid workspace mode`);
    if (tool.status === 'published') {
      if (
        // Production loaders are projected to the current deployment region.
        (!region || tool.regions.includes(region)) &&
        (!Object.hasOwn(loaders, tool.id) || typeof loaders[tool.id] !== 'function')
      )
        issues.push(`${tool.id}: missing loader`);
      const requiredLocales = new Set(tool.regions.filter(id => Object.hasOwn(regions, id)).flatMap(publishedLocales));
      for (const locale of requiredLocales) {
        const copy = tool.copy[locale];
        if (!copy?.title?.trim() || !copy?.description?.trim())
          issues.push(`${tool.id}: missing ${locale} copy`);
      }
    }
  }
  for (const id of Object.keys(loaders))
    if (!ids.has(id)) issues.push(`${id}: unregistered loader`);
  return issues;
}
export function assertValidRegistry(
  registry: readonly ToolDefinition[],
  loaders: Readonly<Record<string, unknown>>,
  region?: Region,
) {
  const issues = registryIssues(registry, loaders, region);
  if (issues.length)
    throw new Error(`Invalid tool registry:\n${issues.join('\n')}`);
}
