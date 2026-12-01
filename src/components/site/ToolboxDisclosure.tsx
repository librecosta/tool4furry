import { ToolboxIcon, CaretDownIcon, SquaresFourIcon } from '@phosphor-icons/react';
import type { ToolboxDisclosureData } from '../../site/toolbox-navigation';
import { getToolIcon } from '../../site/tool-icons';
import n from './ToolboxDisclosure.module.scss';

export function ToolboxDisclosure({ toolbox, currentToolId, compact = false }: {
  toolbox: ToolboxDisclosureData; currentToolId?: string; compact?: boolean;
}) {
  const { labels: t, entries, toolsUrl } = toolbox;
  return (
    // The native open attribute may already change before island hydration.
    // React leaves it uncontrolled; preserve that early user interaction.
    <details data-tool-disclosure suppressHydrationWarning className={n.disclosure}>
      <summary suppressHydrationWarning aria-label={t.featuredTools} className={[n.control, n.trigger, compact && n.compactTrigger].filter(Boolean).join(' ')}>
        <span className={[!compact && n.mobileToolbox].filter(Boolean).join(' ')}><ToolboxIcon size={20} aria-hidden /></span>
        {!compact && <>
          <span className={n.toolboxLabel}><span className={n.labelFull}>{t.featuredTools}</span><span className={n.labelShort}>{t.featuredToolsShort}</span></span>
          <span className={n.chevron}><CaretDownIcon size={16} aria-hidden className={n.svg} /></span>
        </>}
      </summary>
      {/* The disclosure script may update aria/inert before hydration, too. */}
      <div data-tool-positioner suppressHydrationWarning className={[n.positioner, compact && n.compactPositioner].filter(Boolean).join(' ')}>
        <div data-tool-panel className={[n.panel, compact && n.compactPanel].filter(Boolean).join(' ')}>
          {entries.length > 0 && <ul data-tool-picks className={n.tools}>
            {entries.map(tool => {
              const icon = getToolIcon(tool.id);
              return <li key={tool.id}>
                <a href={tool.href} aria-current={tool.id === currentToolId ? 'page' : undefined} className={n.tool}>
                  {icon ? <img data-tool-icon={tool.id} src={icon[32]} srcSet={`${icon[32]} 32w, ${icon[128]} 128w`} sizes="32px"
                    width={32} height={32} alt="" decoding="async" className={n.toolIcon} />
                    : <SquaresFourIcon data-tool-icon-fallback size={32} aria-hidden="true" className={n.toolIcon} />}
                  <span className={n.toolCopy}><span className={n.toolTitle}>{tool.title}</span>
                  <span className={n.description}>{tool.description}</span></span>
                </a>
              </li>;
            })}
          </ul>}
          <a href={toolsUrl} data-tool-browse-all className={n.browseAll}>{t.browseAll}</a>
        </div>
      </div>
    </details>
  );
}
