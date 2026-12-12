import { describe, expect, it } from 'vitest';
import { parseRegion } from '../src/config/region';
import { getAvailableTools, getPublishedTools } from '../src/tools/registry';
import { fixtureTool } from './fixtures/tools';

describe('published route boundary', () => {
  it('filters drafts and tools unavailable in the build region', () => {
    const registry = [
      fixtureTool('draft', { status: 'draft', regions: ['cn', 'global'] }),
      fixtureTool('china', { regions: ['cn'] }),
      fixtureTool('world', { regions: ['global'] }),
      fixtureTool('both', { regions: ['cn', 'global'] }),
    ];
    expect(getPublishedTools('cn', registry).map((tool) => tool.id)).toEqual([
      'china',
      'both',
    ]);
    expect(
      getPublishedTools('global', registry).map((tool) => tool.id),
    ).toEqual(['world', 'both']);
  });
  it('allows regional drafts only in development, on the same tool routes', () => {
    const registry = [fixtureTool('draft', { status: 'draft', regions: ['cn'] }), fixtureTool('published')];
    expect(getAvailableTools('cn', true, registry).map(tool => tool.slug)).toEqual(['draft', 'published']);
    expect(getAvailableTools('global', true, registry).map(tool => tool.slug)).toEqual(['published']);
    expect(getAvailableTools('cn', false, registry)).toEqual(getPublishedTools('cn', registry));
  });
});
describe('region configuration', () => {
  it('defaults to Chinese without environment configuration', () => {
    expect(parseRegion(undefined)).toBe('cn');
  });
  it('rejects a typo instead of silently publishing the wrong region', () => {
    expect(() => parseRegion('globla')).toThrow('Unsupported SITE_REGION');
  });
});
