import { defaultLocale } from '../src/i18n/locale';
import { describe, expect, it } from 'vitest';
import {
  getCatalogEntries,
  getHomepageEntries,
  getCatalogSections,
} from '../src/site/catalog';
import type { ToolDefinition } from '../src/tools/types';
import { fixtureTools } from './fixtures/tools';
import { assertValidRegistry } from '../src/tools/validate-registry';
import { imageResizeCropDefinition } from '../src/tools/image-resize-crop/definition';
import { imageConverterDefinition } from '../src/tools/image-converter/definition';
import { tools } from '../src/tools/registry';
import { paletteExtractorDefinition } from '../src/tools/palette-extractor/definition';

// Test-only metadata; never registered as a real tool or given a loader.
function fixture(
  id: string,
  overrides: Partial<ToolDefinition> = {},
): ToolDefinition {
  return {
    id,
    slug: id,
    category: 'images',
    group: 'image-processing',
    mode: 'canvas',
    status: 'published',
    regions: ['cn', 'global'],
    copy: {
      zh: { title: `${id} 中文`, description: '中文说明' },
      en: { title: `${id} English`, description: 'English description' },
    },
    ...overrides,
  };
}

describe('static tool discovery', () => {
  it('supports an empty registry in both regions', () => {
    expect(getCatalogEntries('cn', [])).toEqual([]);
    expect(getCatalogEntries('global', [])).toEqual([]);
  });

  it.each(['cn', 'global'] as const)(
    'discovers twenty-eight Published tools and one Draft in DEV %s',
    (region) => {
      const entries = getCatalogEntries(region, undefined, true);
      expect(entries.map((entry) => [entry.id, entry.href, entry.title])).toEqual([
        ['image-converter', '/tools/image-converter/', imageConverterDefinition.copy[defaultLocale(region)]!.title],
        ['image-resize-crop', '/tools/image-resize-crop/', imageResizeCropDefinition.copy[defaultLocale(region)]!.title],
        ['palette-extractor', '/tools/palette-extractor/', paletteExtractorDefinition.copy[defaultLocale(region)]!.title],
        ...tools.slice(3).map(tool => [tool.id, `/tools/${tool.slug}/`, tool.copy[defaultLocale(region)]!.title]),
      ]);
      expect(getHomepageEntries(region, undefined, [], true)).toEqual(entries.slice(0,9));
      expect(getCatalogSections(region, undefined, true).flatMap((section) =>
        section.groups.flatMap((group) => group.entries),
      ).map(entry => entry.id)).toEqual([
        'image-converter', 'image-resize-crop', 'palette-extractor', 'image-compressor', 'comic-page-organizer', 'image-watermark', 'exif-metadata',
        'qr-code-generator', 'color-contrast',
        'video-frame-extractor', 'code-image-generator', 'svg-converter',
        'audio-trimmer',
        'text-cleaner', 'text-diff', 'markdown-editor', 'subtitle-tools',
        'pdf-merge', 'pdf-split', 'images-to-pdf',
        'json-formatter', 'url-base64', 'timestamp-converter',
        'csv-json-converter', 'regex-tester', 'uuid-generator',
        'zip-manager', 'batch-file-renamer', 'file-hash',
      ]);
      const published = entries.filter(entry => entry.status === 'published');
      expect(getCatalogEntries(region)).toEqual(published);
      expect(getHomepageEntries(region)).toEqual(published.slice(0, 9)); // Homepage projection keeps its existing nine-entry cap.
      // Catalog category order places the creative tools before text.
      expect(getCatalogSections(region).flatMap(section => section.groups.flatMap(group => group.entries))).toEqual([
        ...published.slice(0, 7), published[19], published[22], published[24], published[25], published[20], ...published.slice(13, 15), published[21], published[15], ...published.slice(7, 10), ...published.slice(16, 19), published[23], ...published.slice(26, 28), ...published.slice(10, 13),
      ]);
      expect(imageConverterDefinition.status).toBe('published');
      expect(imageResizeCropDefinition.status).toBe('published');
      expect(paletteExtractorDefinition.status).toBe('published');
      expect(published.map(entry => entry.id)).toEqual(['image-converter', 'image-resize-crop', 'palette-extractor', 'image-compressor', 'comic-page-organizer', 'image-watermark', 'exif-metadata', 'pdf-merge', 'pdf-split', 'images-to-pdf', 'zip-manager', 'batch-file-renamer', 'file-hash', 'text-cleaner', 'text-diff', 'subtitle-tools', 'json-formatter', 'url-base64', 'timestamp-converter', 'color-contrast', 'audio-trimmer', 'markdown-editor', 'video-frame-extractor', 'csv-json-converter', 'code-image-generator', 'svg-converter', 'regex-tester', 'uuid-generator']);
    },
  );

  it.each(['cn', 'global'] as const)(
    'keeps regional draft visibility consistent across DEV %s discovery',
    (region) => {
      const otherRegion = region === 'cn' ? 'global' : 'cn';
      const list: ToolDefinition[] = [
        ...fixtureTools(1),
        { ...fixtureTools(1)[0], id: 'local-draft', slug: 'local-draft', status: 'draft', regions: [region] },
        { ...fixtureTools(1)[0], id: 'other-draft', slug: 'other-draft', status: 'draft', regions: [otherRegion] },
      ];
      const entries = getCatalogEntries(region, list, true);
      expect(entries.map((entry) => entry.id)).toEqual(['fixture-1', 'local-draft']);
      expect(getHomepageEntries(region, list, ['other-draft'], true)).toEqual(entries);
      expect(getCatalogSections(region, list, true).flatMap((section) =>
        section.groups.flatMap((group) => group.entries),
      )).toEqual(entries);
      expect(getCatalogEntries(region, list).map((entry) => entry.id)).toEqual(['fixture-1']);
    },
  );

  it.each(['cn', 'global'] as const)(
    'includes only published tools for %s, with localized card data and real route shapes',
    (region) => {
      const registry = [
        fixture('both', { slug: 'actual-route' }),
        fixture('draft', { status: 'draft' }),
        fixture('cn-only', { regions: ['cn'] }),
        fixture('global-only', { regions: ['global'] }),
      ];
      const cards = getCatalogEntries(region, registry);
      expect(cards.map((card) => card.id)).toEqual(['both', `${region}-only`]);
      expect(cards[0]).toEqual({
        id: 'both',
        href: '/tools/actual-route/',
        title: region === 'cn' ? 'both 中文' : 'both English',
        description: region === 'cn' ? '中文说明' : 'English description',
        category: region === 'cn' ? '图像与素材' : 'Images & Assets',
        categoryId: 'images',
        groupId: 'image-processing',
        group: region === 'cn' ? '图片处理' : 'Image Processing',
        roles: [],
        status: 'published',
      });
      expect(registry.map((tool) => tool.status)).toEqual([
        'published',
        'draft',
        'published',
        'published',
      ]);
    },
  );

  it('returns an empty catalog when only drafts or another region are available', () => {
    expect(
      getCatalogEntries('cn', [
        fixture('draft', { status: 'draft' }),
        fixture('global', { regions: ['global'] }),
      ]),
    ).toEqual([]);
  });

  it('rejects unknown categories before publication, including inherited property names', () => {
    for (const category of ['new-category', 'constructor', '__proto__']) {
      expect(() =>
        assertValidRegistry(
          [
            fixture('new', {
              category: category as ToolDefinition['category'],
            }),
          ],
          { new: () => null },
        ),
      ).toThrow('unknown category');
    }
  });

  it('uses topic categories independently of workbench modes', () => {
    const registry = [
      fixture('canvas-images', { category: 'images', mode: 'canvas' }),
      fixture('form-images', { category: 'images', mode: 'form' }),
    ];
    expect(
      getCatalogEntries('global', registry).map((card) => card.category),
    ).toEqual(['Images & Assets', 'Images & Assets']);
  });

  it.each([0, 3, 20, 100])(
    'projects %i tools without losing full catalog coverage or inflating menus',
    (count) => {
      const list = fixtureTools(count);
      const entries = getCatalogEntries('cn', list);
      const sections = getCatalogSections('cn', list);
      expect(getCatalogEntries('cn', list, true)).toEqual(entries);
      expect(getHomepageEntries('cn', list, undefined, true)).toEqual(getHomepageEntries('cn', list));
      expect(getCatalogSections('cn', list, true)).toEqual(sections);
      expect(
        sections.flatMap((section) =>
          section.groups.flatMap((group) => group.entries),
        ),
      ).toEqual(entries);
      expect(getHomepageEntries('cn', list)).toHaveLength(Math.min(9, count));
    },
  );
  it('filters editorial IDs, deduplicates and fills in stable registry order', () => {
    const list = [
      fixture('draft', { status: 'draft' }),
      fixture('global', { regions: ['global'] }),
      ...fixtureTools(20),
    ];
    expect(
      getHomepageEntries('cn', list, [
        'missing',
        'draft',
        'global',
        'fixture-12',
        'fixture-12',
      ]).map((entry) => entry.id),
    ).toEqual([
      'fixture-12',
      ...Array.from({ length: 8 }, (_, i) => `fixture-${i + 1}`),
    ]);
    expect(getCatalogSections('cn', list).map((section) => section.id)).toEqual(
      ['images'],
    );
  });
});
