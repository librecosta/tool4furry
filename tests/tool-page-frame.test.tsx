import { definition as qrCodeDefinition } from '../src/tools/qr-code-generator/definition';
import { defaultLocale, localizedPath, type Locale } from '../src/i18n/locale';
import type { Region } from '../src/config/region';
import { getLocalized } from '../src/i18n/localized';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ToolPageFrameComponent from '../src/tools/ToolPageFrame';
import WorkbenchLab from '../src/lab/WorkbenchLab';
import { UiProvider } from '../src/ui/UiProvider';
import * as registry from '../src/tools/registry';
import type { ToolDefinition } from '../src/tools/types';
import { renderToString } from 'react-dom/server';
import { hydrateRoot, type Root } from 'react-dom/client';
import type { ComponentProps } from 'react';
import { ToolboxDisclosure } from '../src/components/site/ToolboxDisclosure';
import { getSiteMessages, getToolChromeMessages } from '../src/i18n/messages';
import { navigationToolIds } from '../src/site/catalog';
import { getToolboxDisclosureData } from '../src/site/toolbox-navigation';
import { getLanguageMenu } from '../src/site/language';
import { setViewport } from './setup';

function frameContext(region: Region, locale: Locale) {
  return {
    labels: getToolChromeMessages(locale),
    navigation: getLanguageMenu(localizedPath('/tools/', region, locale), region),
    toolbox: getToolboxDisclosureData(region, locale, import.meta.env.DEV),
  };
}

function ToolPageFrame(props: Omit<ComponentProps<typeof ToolPageFrameComponent>, keyof ReturnType<typeof frameContext>>) {
  return <ToolPageFrameComponent {...props} {...frameContext(props.region, props.locale)} />;
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe('product navigation', () => {
  it.each(['form', 'canvas'] as const)('uses one decorative symbol and one responsive wordmark in %s navigation', mode => {
    render(<ToolPageFrame region="cn" locale="zh" mode={mode} title="Tool">Workspace</ToolPageFrame>);
    const brand = screen.getByRole('link', { name: `Tool4Furry · ${getSiteMessages('zh').home}` });
    expect(brand.querySelectorAll('[data-brand-symbol][aria-hidden="true"]')).toHaveLength(1);
    expect(brand.querySelectorAll('[data-brand-wordmark]')).toHaveLength(1);
    expect(brand.querySelector('[data-brand-wordmark]')?.textContent).toBe('Tool4Furry');
    expect(brand.querySelector('img')).toBeNull();
  });

  it.each([['cn', 'en'], ['global', 'zh']] as const)('renders %s navigation in independent locale %s', (region, locale) => {
    const { container } = render(<ToolPageFrame region={region} locale={locale} mode="form" title="Tool">Workspace</ToolPageFrame>);
    expect(screen.getByRole('navigation', { name: getSiteMessages(locale).headerNav })).toBeTruthy();
    expect(screen.getByRole('link', { name: `Tool4Furry · ${getSiteMessages(locale).home}` }).getAttribute('href')).toBe(localizedPath('/', region, locale));
    expect(container.querySelector('[data-language-link]:not([aria-current])')?.getAttribute('href')).toBe('/tools/');
  });
  it('keeps the role column beside the curated tools and preserves editorial order', async () => {
    vi.stubEnv('DEV', true);
    const entries = [...registry.tools].reverse();
    vi.spyOn(registry, 'getAvailableTools').mockReturnValue(entries);
    const user = userEvent.setup();
    const { container } = render(<ToolPageFrame region="cn" locale="zh" mode="form" title="Current" currentToolId="fixture-12">Workspace</ToolPageFrame>);
    await user.click(screen.getByLabelText(getSiteMessages('zh').featuredTools, { selector: 'summary' }));
    expect([...container.querySelectorAll('[data-tool-group="featured"] > a')].map(link => link.getAttribute('href')))
      .toEqual(navigationToolIds.map(id => `/tools/${id}/`));
    expect(container.querySelector('[data-tool-panel] [aria-current]')).toBeNull();
    expect(screen.getByRole('link', { name: getSiteMessages('zh').browseAll }).getAttribute('href')).toBe('/tools/');
    const panel = container.querySelector('[data-tool-panel]')!;
    const choices = screen.getByRole('group', { name: getSiteMessages('zh').toolboxFilters });
    expect(panel.children.length).toBe(2);
    expect(panel.firstElementChild).toBe(choices);
    expect(choices.firstElementChild).toBe(screen.getByRole('link', { name: getSiteMessages('zh').browseAll }));
    expect([...choices.querySelectorAll<HTMLButtonElement>('button')].map(button => button.dataset.toolFilter))
      .toEqual(['featured', 'painter', 'composer', 'developer', 'animator', 'operations', 'studio']);
    expect(choices.querySelector('[aria-pressed="true"]')?.textContent).toBe(getSiteMessages('zh').toolboxFeatured);
    expect(panel.lastElementChild?.querySelector('[data-tool-group="featured"]:not([hidden])')).toBeTruthy();
  });
  it.each([false, true])('preserves disclosure enhancement before hydration (closing=%s)', async closing => {
    const host = document.createElement('div');
    const toolbox = getToolboxDisclosureData('cn', 'zh');
    host.innerHTML = renderToString(<ToolboxDisclosure toolbox={toolbox} />);
    document.body.append(host);
    const details = host.querySelector('details')!;
    details.open = true;
    if (closing) details.dataset.toolMotion = 'closing';
    details.querySelector('summary')!.setAttribute('aria-expanded', String(!closing));
    const positioner = details.querySelector('[data-tool-positioner]')!;
    positioner.setAttribute('aria-hidden', String(closing));
    positioner.toggleAttribute('inert', closing);
    const selected = details.querySelector('[data-tool-filter="operations"]')!;
    const featured = details.querySelector<HTMLElement>('[data-tool-group="featured"]')!;
    const operations = details.querySelector<HTMLElement>('[data-tool-group="operations"]')!;
    details.querySelector('[data-tool-filter="featured"]')!.setAttribute('aria-pressed', 'false');
    selected.setAttribute('aria-pressed', 'true');
    featured.hidden = true;
    operations.hidden = false;
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    let root: Root | undefined;
    try {
      await act(async () => { root = hydrateRoot(host, <ToolboxDisclosure toolbox={toolbox} />); });
      expect(host.querySelector('details')!.open).toBe(true);
      expect(positioner.hasAttribute('inert')).toBe(closing);
      expect(details.querySelector('summary')!.getAttribute('aria-expanded')).toBe(String(!closing));
      expect(selected.getAttribute('aria-pressed')).toBe('true');
      expect(featured.hidden).toBe(true);
      expect(operations.hidden).toBe(false);
      const firstPick = operations.querySelector('a')!;
      expect(firstPick.hasAttribute('aria-current')).toBe(false);
      await act(async () => root!.render(<ToolboxDisclosure toolbox={toolbox} currentToolId="qr-code-generator" />));
      expect(operations.querySelector('a')).toBe(firstPick);
      expect(firstPick.getAttribute('aria-current')).toBe('page');
      expect(operations.hidden).toBe(false);
      expect(details.open).toBe(true);
      expect(positioner.hasAttribute('inert')).toBe(closing);
      expect(errors).not.toHaveBeenCalled();
    } finally {
      await act(async () => root?.unmount());
      host.remove();
    }
  });
  it('lets keyboard users reach the compact canvas controls and return to their trigger', async () => {
    const user = userEvent.setup();
    render(<ToolPageFrame region="cn" locale="zh" mode="canvas" title="Canvas">Canvas content</ToolPageFrame>);
    const trigger = screen.getByRole('button', { name: getSiteMessages('zh').navigationOptions });
    await user.click(trigger);
    const language = await screen.findByLabelText('切换语言（当前为简体中文）', { selector: 'summary' });
    await waitFor(() => expect(document.activeElement).toBe(language));
    await user.click(language);
    expect(screen.getByRole('link', { name: 'English' }).getAttribute('href')).toBe('/en/tools/');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });

  it('uses the shared appearance controller without replacing tool content or focusing the account slot', async () => {
    let appearance: 'light' | 'dark' = 'light';
    vi.stubGlobal('t4fAppearance', {
      get: () => appearance,
      toggle: () => {
        appearance = appearance === 'light' ? 'dark' : 'light';
        window.dispatchEvent(new Event('t4f:appearance'));
      },
    });
    const user = userEvent.setup();
    const { container } = render(
      <ToolPageFrame region="cn" locale="zh" mode="form" title="Tool">
        <input aria-label="Retained value" defaultValue="file loaded" />
      </ToolPageFrame>,
    );
    const input = screen.getByRole('textbox') as HTMLInputElement;
    await user.type(input, ' and ready');
    await user.click(screen.getByRole('button', { name: getSiteMessages('zh').switchDark }));
    expect(appearance).toBe('dark');
    expect(screen.getByRole('button', { name: getSiteMessages('zh').switchLight }).getAttribute('aria-pressed')).toBe('false');
    expect(screen.getByRole('textbox')).toBe(input);
    expect(input.value).toBe('file loaded and ready');
    act(() => { appearance = 'light'; window.dispatchEvent(new Event('t4f:appearance')); });
    expect(screen.getByRole('button', { name: getSiteMessages('zh').switchDark }).getAttribute('aria-pressed')).toBe('true');
    const account = screen.getByRole('img', { name: getSiteMessages('zh').accountReserved });
    expect(account.matches('button, a, [tabindex]')).toBe(false);
    expect(account.querySelector('svg')?.getAttribute('width')).toBe('20');
    expect(account.querySelector('svg')?.getAttribute('height')).toBe('20');
    const controls = container.querySelector('[data-navigation-controls]')!;
    expect([...controls.children].map(element => element.tagName)).toEqual(['DETAILS', 'A', 'BUTTON', 'SPAN']);
    expect(controls.children[1].getAttribute('href')).toBe('https://github.com/librecosta/tool4furry');
    expect(controls.children[1].getAttribute('rel')).toBe('noopener noreferrer');
    expect(controls.querySelector('[data-language-link]:not([aria-current])')?.getAttribute('href')).toBe('/en/tools/');
  });

  it('keeps form identity in content and lets the Astro intro own the sole H1', () => {
    const { container, rerender } = render(
      <ToolPageFrame region="cn" locale="zh" mode="form" title="Form identity">
        Workspace
      </ToolPageFrame>,
    );
    const header = container.querySelector('[data-tool-page-entry]')!;
    expect(header.querySelector('h1')).toBeNull();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
      'Form identity',
    );
    expect(
      screen.getByRole('navigation', { name: getSiteMessages('zh').headerNav }),
    ).toBeTruthy();
    expect(container.querySelector('summary')!.getAttribute('aria-label')).toBe(getSiteMessages('zh').featuredTools);
    rerender(
      <ToolPageFrame
        region="cn" locale="zh"
        mode="form"
        title="Form identity"
        intro={<h1>Static intro</h1>}
      >
        Workspace
      </ToolPageFrame>,
    );
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.queryByText('Form identity')).toBeNull();
    expect(container.querySelectorAll('[data-tool-page-entry]')).toHaveLength(1);
  });

  it.each(['cn', 'global'] as const)(
    'keeps the native empty production toolbox and ordinary catalog link in %s',
    async (region) => {
      vi.stubEnv('DEV', false);
      vi.spyOn(registry, 'getAvailableTools').mockReturnValue([]);
      const user = userEvent.setup();
      const t = getSiteMessages(defaultLocale(region));
      const { container } = render(
        <ToolPageFrame region={region} locale={defaultLocale(region)} mode="canvas" title="Current identity">
          Workspace
        </ToolPageFrame>,
      );
      expect(container.querySelectorAll('[data-tool-page-entry]')).toHaveLength(
        1,
      );
      expect(
        screen
          .getByRole('link', { name: `Tool4Furry · ${t.home}` })
          .getAttribute('href'),
      ).toBe('/');
      const trigger = container.querySelector('summary')!;
      await user.tab(); // Brand link and toolbox are separate focus targets.
      await user.tab();
      expect(document.activeElement).toBe(trigger);
      await user.click(trigger); // jsdom does not implement native summary Enter activation.
      const panel = container.querySelector('[data-tool-panel]')!;
      const browseAll = screen.getByRole('link', { name: t.browseAll });
      expect(panel.querySelector('[data-tool-group="featured"]')?.textContent).toBe(t.toolboxEmpty);
      expect([...panel.querySelectorAll('a')]).toEqual([browseAll]);
      expect(panel.firstElementChild?.firstElementChild).toBe(browseAll);
      expect(browseAll.getAttribute('href')).toBe('/tools/');
      expect(screen.queryByRole('menu')).toBeNull();
      expect(container.querySelector('details')?.open).toBe(true);
      await user.tab();
      expect(document.activeElement).toBe(browseAll);
      for (const button of panel.querySelectorAll('[data-tool-filter]')) {
        await user.tab();
        expect(document.activeElement).toBe(button);
      }
      await user.click(trigger);
      expect(container.querySelector('details')?.open).toBe(false);
      expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
        'Current identity',
      );
    },
  );

  it.each([false, true])('links only available regional tools with DEV=%s, using flat slugs', async (dev) => {
    vi.stubEnv('DEV', dev);
    const entry = (
      id: string,
      status: ToolDefinition['status'],
      regions: ToolDefinition['regions'],
    ): ToolDefinition => ({
      id,
      slug: `${id}-slug`,
      status,
      regions,
      category: 'images',
      group: 'image-processing',
      mode: 'form',
      copy: {
        zh: { title: id, description: '' },
        en: { title: id, description: '' },
      },
    });
    const fixtures = [
      entry('qr-code-generator', 'draft', ['cn']),
      entry('zip-manager', 'published', ['global']),
      entry('image-converter', 'published', ['cn']),
      entry('code-image-generator', 'published', ['cn']),
      entry('fursona-badge-workshop', 'published', ['cn']),
    ];
    const actualTools = structuredClone(registry.tools);
    const original = registry.getAvailableTools;
    const available = vi
      .spyOn(registry, 'getAvailableTools')
      .mockImplementation((region, dev) => original(region, dev, fixtures));
    const user = userEvent.setup();
    render(
      <ToolPageFrame
        region="cn" locale="zh"
        mode="form"
        currentToolId="fursona-badge-workshop"
        title="current"
      >
        Workspace
      </ToolPageFrame>,
    );
    await user.click(screen.getByLabelText(getSiteMessages('zh').featuredTools, { selector: 'summary' }));
    const item = await screen.findByRole('link', { name: 'fursona-badge-workshop' });
    expect(item.getAttribute('href')).toBe('/tools/fursona-badge-workshop-slug/');
    expect(item.getAttribute('aria-current')).toBe('page');
    expect(screen.queryByRole('link', { name: 'qr-code-generator' })?.getAttribute('href') ?? null)
      .toBe(dev ? '/tools/qr-code-generator-slug/' : null);
    expect(screen.queryByText('image-converter')).toBeNull();
    expect(screen.queryByText('code-image-generator')).toBeNull();
    expect(screen.queryByText('zip-manager')).toBeNull();
    expect(available).toHaveBeenCalledWith('cn', dev, registry.tools);
    expect([...document.querySelectorAll('[data-tool-group="featured"] > a')].map(link => link.getAttribute('href')))
      .toEqual(dev ? ['/tools/qr-code-generator-slug/', '/tools/fursona-badge-workshop-slug/'] : ['/tools/fursona-badge-workshop-slug/']);
    expect(registry.tools).toEqual(actualTools); // Fixtures never populate the real registry.
    for (const region of ['cn', 'global'] as const) {
      const regionalTools = actualTools.filter(tool => tool.regions.includes(region));
      expect(original(region, false)).toEqual(regionalTools.filter(tool => tool.status === 'published'));
      expect(original(region, true)).toEqual(regionalTools);
    }
  });

  it.each([{ region: 'cn', dev: false }, { region: 'global', dev: false }, { region: 'cn', dev: true }, { region: 'global', dev: true }] as const)('links the real published QR Code Generator in the $region toolbox (DEV=$dev)', async ({ region, dev }) => {
    vi.stubEnv('DEV', dev);
    const user = userEvent.setup();
    render(<ToolPageFrame region={region} locale={defaultLocale(region)} mode="form" currentToolId="qr-code-generator" title="QR Code Generator">Workspace</ToolPageFrame>);
    await user.click(screen.getByLabelText(getSiteMessages(defaultLocale(region)).featuredTools, { selector: 'summary' }));
    const title = getLocalized(qrCodeDefinition.copy, defaultLocale(region)).title;
    const item = await screen.findByRole('link', { name: name => name.startsWith(title) });
    expect(item.getAttribute('href')).toBe('/tools/qr-code-generator/');
    expect(item.getAttribute('aria-current')).toBe('page');
    expect(screen.queryByText(getSiteMessages(defaultLocale(region)).empty)).toBeNull();
    expect(qrCodeDefinition.status).toBe('published');
  });

  it('separates DEV navigation from the toolbox and local canvas actions', async () => {
    setViewport();
    const user = userEvent.setup();
    const { container } = render(
      <UiProvider labels={getSiteMessages('zh')}>
        <WorkbenchLab region="cn" locale="zh" mode="canvas" {...frameContext('cn', 'zh')} />
      </UiProvider>,
    );
    expect(container.querySelectorAll('[data-tool-page-entry]')).toHaveLength(
      1,
    );
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
      'DEMO · 画布',
    );
    expect(screen.getByRole('button', { name: '选择' })).toBeTruthy();
    expect(container.querySelectorAll('a[href^="/lab/"]')).toHaveLength(0);
    await user.click(
      screen.getByRole('button', { name: '开发预览 · DEV ONLY' }),
    );
    const menu = await screen.findByRole('menu', {
      name: '开发预览 · DEV ONLY',
    });
    expect(
      [...menu.querySelectorAll('a')].map((link) => link.getAttribute('href')),
    ).toEqual([
      '/lab/canvas',
      '/lab/form',
      '/lab/batch',
      '/lab/ui',
      '/lab/files',
      '/lab/hero-effects',
      '/lab/image-fusion',
    ]);
    expect(
      screen
        .getByRole('menuitem', { name: '画布' })
        .getAttribute('aria-current'),
    ).toBe('page');
  });
});
