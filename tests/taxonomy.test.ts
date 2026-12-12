import { describe, expect, it } from 'vitest';
import {
  assertValidRegistry,
  registryIssues,
} from '../src/tools/validate-registry';
import type { ToolDefinition } from '../src/tools/types';
import { fixtureTool, fixtureLoaders } from './fixtures/tools';

describe('publication metadata gate', () => {
  it.each([
    { category: 'documents' },
    { group: 'invoice-processing' },
    { category: 'constructor' },
    { audiences: ['unknown'] },
    { contexts: ['personal'] },
    { audiences: ['creator', 'creator'] },
    { contexts: ['studio', 'studio'] },
    { roles: ['unknown'] },
    { roles: ['painter', 'painter'] },
    { regions: ['other'] },
    { regions: ['cn', 'cn'] },
    { regions: [] },
    { slug: '../escape' },
    { id: 'Bad ID' },
    { status: 'pretend' },
    { mode: 'infinite' },
  ])('rejects invalid metadata %j', (override) => {
    const tool = fixtureTool('bad', override as Partial<ToolDefinition>);
    expect(() => assertValidRegistry([tool], fixtureLoaders([tool]))).toThrow(
      'Invalid tool registry',
    );
  });
  it('rejects duplicate IDs, duplicate slugs, missing published copy and loaders', () => {
    const tool = fixtureTool('one');
    expect(registryIssues([tool, tool], fixtureLoaders([tool])).join()).toMatch(
      /duplicate id.*duplicate slug/,
    );
    expect(
      registryIssues(
        [tool, fixtureTool('two', { slug: tool.slug })],
        fixtureLoaders([tool]),
      ).join(),
    ).toContain('duplicate slug');
    expect(registryIssues([tool], {})).toContain('one: missing loader');
    expect(
      registryIssues(
        [
          fixtureTool('one', {
            copy: { ...tool.copy, zh: { title: '', description: '' } },
          }),
        ],
        fixtureLoaders([tool]),
      ),
    ).toContain('one: missing zh copy');
    expect(
      registryIssues([fixtureTool('draft', { status: 'draft' })], {}),
    ).toEqual([]);
  });
  it('requires only regional loaders while still validating all publication metadata', () => {
    const tool = fixtureTool('cn-only', { regions: ['cn'] });
    expect(registryIssues([tool], {}, 'cn')).toContain('cn-only: missing loader');
    expect(registryIssues([tool], {}, 'global')).toEqual([]);
    expect(registryIssues([tool], {})).toContain('cn-only: missing loader');
    expect(registryIssues([{ ...tool, copy: { ...tool.copy, en: { title: '', description: '' } } }], {}, 'global'))
      .toContain('cn-only: missing en copy');
    expect(registryIssues([tool, { ...tool }], {}, 'global')).toContain('cn-only: duplicate id');
  });
  it('rejects implementation entries not registered as metadata', () => {
    expect(registryIssues([], { unknown: () => Promise.resolve({ default: () => null }) }))
      .toContain('unknown: unregistered loader');
  });
});
