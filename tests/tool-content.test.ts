import { describe, expect, it } from 'vitest';
import { assertPublishedContent, getToolPageContent, type ToolContentMap } from '../src/site/tool-content';
import { fixtureTool } from './fixtures/tools';

const content = {
  title: 'Test — Tool4Furry',
  description: 'Honest test description',
  h1: 'Test heading',
  intro: 'Test intro',
};
const map: ToolContentMap = {
  one: { zh: content, en: { ...content, h1: 'English heading' } },
};
describe('Astro-only content boundary', () => {
  it('requires localized content only for published region routes', () => {
    const one = fixtureTool('one');
    expect(getToolPageContent(one, 'global', map).h1).toBe('English heading');
    expect(() => assertPublishedContent([{ ...one, regions: ['cn'] }], map)).not.toThrow();
    expect(() =>
      getToolPageContent({ ...one, regions: ['cn'] }, 'global', map),
    ).toThrow('Unpublished');
    expect(() =>
      getToolPageContent({ ...one, status: 'draft' }, 'cn', map),
    ).toThrow('Unpublished');
    expect(getToolPageContent({ ...one, status: 'draft' }, 'cn', map, true)).toEqual(content);
    const draft = { ...one, status: 'draft' as const, copy: { en: one.copy.en } };
    expect(getToolPageContent(draft, 'global', {}, true, 'ja')).toMatchObject({
      h1: one.copy.en.title, intro: one.copy.en.description,
    });
    expect(() => getToolPageContent({ ...one, regions: ['cn'] }, 'global', map, true)).toThrow('Unpublished');
    expect(() =>
      assertPublishedContent([{ ...one, regions: ['cn'] }], {
        one: { zh: content },
      }),
    ).toThrow('en');
  });
  it.each(['title', 'description', 'h1', 'intro'])(
    'blocks missing %s before publication',
    (key) => {
      expect(() =>
        getToolPageContent(fixtureTool('one'), 'cn', {
          one: { zh: { ...content, [key]: '' } },
        }),
      ).toThrow('Missing tool content');
    },
  );
  it('rejects duplicate brand titles and blank guide items', () => {
    for (const bad of [
      { title: 'Tool4Furry · Tool4Furry' },
      { steps: [''] },
      { faq: [{ question: 'Q', answer: '' }] },
    ])
      expect(() =>
        getToolPageContent(fixtureTool('one'), 'cn', {
          one: { zh: { ...content, ...bad } },
        }),
      ).toThrow();
  });
});
