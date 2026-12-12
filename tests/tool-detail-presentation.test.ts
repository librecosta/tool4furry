import { expect, it } from 'vitest';
import { getRelatedCatalogEntries } from '../src/site/tool-content';
import { fixtureTool } from './fixtures/tools';

it('filters region, Draft and other groups before the existing three-item selection, and preserves empty results', () => {
  const tool = fixtureTool('current');
  const registry = [
    tool,
    fixtureTool('foreign', { regions: ['global'] }),
    fixtureTool('hidden', { status: 'draft' }),
    fixtureTool('other-group', { group: 'pdf-tools', category: 'documents' }),
    ...['one', 'two', 'three', 'four'].map(id => fixtureTool(id)),
  ];
  expect(getRelatedCatalogEntries(tool, 'cn', registry, false, 'zh').map(entry => entry.id)).toEqual(['one', 'two', 'three']);
  expect(getRelatedCatalogEntries(tool, 'cn', registry, true, 'en').map(entry => entry.id)).toEqual(['hidden', 'one', 'two']);
  expect(getRelatedCatalogEntries(tool, 'global', registry, false, 'en').map(entry => entry.id)).toEqual(['foreign', 'one', 'two']);
  expect(getRelatedCatalogEntries(tool, 'cn', [tool], false, 'en')).toEqual([]);
});

it('prefers curated tool relationships over group defaults', () => {
  const priority = {
    'telegram-sticker-maker': ['discord-to-telegram-sticker'],
    'discord-to-telegram-sticker': ['telegram-sticker-maker'],
    'fursona-badge-workshop': ['fursona-color-advisor', 'background-remover', 'qr-code-generator'],
    'fursona-color-advisor': ['fursona-badge-workshop', 'palette-extractor', 'color-contrast'],
  };
  const relationships = Object.entries(priority);
  const ids = new Set(relationships.flatMap(([id, related]) => [id, ...related]));
  const registry = [
    fixtureTool('group-default'),
    ...Array.from(ids, id => Object.hasOwn(priority, id)
      ? fixtureTool(id)
      : fixtureTool(id, { group: 'design-utilities', category: 'creative' })),
  ];
  for (const [id, expected] of relationships) {
    const tool = registry.find(entry => entry.id === id)!;
    const related = getRelatedCatalogEntries(tool, 'global', registry, false, 'en');
    expect(related.slice(0, expected.length).map(entry => entry.id), id).toEqual(expected);
  }
});
