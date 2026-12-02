import type { ReactNode } from 'react';
import type { Region } from '../config/region';
import { localizedPath, type Locale } from '../i18n/locale';
import type { LabMessages } from './messages';
import s from './UILab.module.scss';

export interface GalleryContext {
  t: LabMessages;
  locale: Locale;
  region: Region;
}

type Consumer = readonly [name: string, tool: string];

export function GalleryExample({
  t, locale, region, title, source, consumers, snippet, wide, children,
}: GalleryContext & {
  title: string;
  source: readonly string[];
  consumers: readonly Consumer[];
  snippet: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <article className={wide ? `${s.card} ${s.wide}` : s.card}>
      <header className={s.cardHeader}>
        <h2 className={s.cardTitle}>{title}</h2>
        <a className={s.link} href={`https://github.com/librecosta/tool4furry/blob/develop/${source[0]}`}
          target="_blank" rel="noreferrer" aria-label={`${t.gallerySource} · ${title}`}>
          {t.gallerySource}
        </a>
      </header>
      {children}
      <details className={s.usage}>
        <summary>{t.galleryUsage}</summary>
        <pre><code>{snippet}</code></pre>
        {source.slice(1).map(path => (
          <a key={path} className={s.sourcePath} href={`https://github.com/librecosta/tool4furry/blob/develop/${path}`}
            target="_blank" rel="noreferrer">{path}</a>
        ))}
        {consumers.length ? (
          <ul aria-label={t.galleryConsumers} className={s.usageLinks}>
            {consumers.map(([name, tool]) => (
              <li key={tool}><a className={s.link} href={localizedPath(`/tools/${tool}/`, region, locale)}>{name}</a></li>
            ))}
          </ul>
        ) : <p className={s.sampleLabel}>{t.galleryExampleOnly}</p>}
      </details>
    </article>
  );
}
