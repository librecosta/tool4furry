import { translate } from '../../i18n/runtime';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Locale } from '../../i18n/locale';
import { Button } from '../../ui/Button';
import { CheckboxField } from '../../ui/CheckboxField';

import type { DiffResult } from './core';
import { displayRows, endingLabel } from './report';
import form from '../../workbench/form-tool-layout.module.scss';
import s from './diff.module.scss';

const rowHeight = 28;
export function DiffViewer({ locale, result, busy, error, ignore, setIgnore, changesOnly, setChangesOnly, actions, message }: {
  locale: Locale; result?: DiffResult; busy: boolean; error?: string;
  ignore: boolean; setIgnore: (value: boolean) => void;
  changesOnly: boolean; setChangesOnly: (value: boolean) => void;
  actions: ReactNode; message: string;
}) {
  const rows = useMemo(() => result ? displayRows(result, changesOnly) : [], [result, changesOnly]);
  const scroll = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ top: 0, height: 420 });
  useEffect(() => {
    if (scroll.current) scroll.current.scrollTop = 0;
    setPosition(previous => ({ ...previous, top: 0 }));
  }, [rows]);
  useEffect(() => {
    const element = scroll.current;
    if (!element || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => setPosition({ top: element.scrollTop, height: element.clientHeight }));
    observer.observe(element);
    return () => observer.disconnect();
  }, [rows.length > 0]);
  const virtual = rows.length > 500;
  const start = virtual ? Math.min(Math.max(0, Math.floor(position.top / rowHeight) - 10), Math.max(0, rows.length - 1)) : 0;
  const end = virtual ? Math.min(rows.length, start + Math.ceil(position.height / rowHeight) + 20) : rows.length;
  const summary = result
    ? result.changes ? translate(locale, "text-diff.addedRemoved", { added: (result.added), removed: (result.removed) })
      : result.eof.changed ? translate(locale, "text-diff.sameLineContentEofNewlineDiffers")
        : result.endings.old !== result.endings.new && result.oldCount && result.newCount
          ? translate(locale, "text-diff.sameLineContentLineEndingsDiffer")
          : translate(locale, "text-diff.noDifferences")
    : busy ? translate(locale, "text-diff.comparing") : '';
  const eof = (value: boolean) => (value ? translate(locale, "text-diff.yes") : translate(locale, "text-diff.no"));
  return (
    <section className={s.viewer} aria-label={translate(locale, "text-diff.differences")} aria-busy={busy} data-diff-viewer>
      <header className={s.header}>
        <h2>{translate(locale, "text-diff.differences")}</h2>
        <div className={s.actions}>{actions}</div>
      </header>
      <div className={s.toolbar}>
        <div className={form.segmented} role="group" aria-label={translate(locale, "text-diff.differenceView")}>
          {[false, true].map(value => <Button key={String(value)} variant="ghost" className={[form.segment, changesOnly === value && form.segmentSelected].filter(Boolean).join(' ')} aria-pressed={changesOnly === value} onClick={() => setChangesOnly(value)}>
            {value ? translate(locale, "text-diff.changesOnly") : translate(locale, "text-diff.all")}
          </Button>)}
        </div>
        <CheckboxField label={translate(locale, "text-diff.ignoreTrailingWhitespace")} checked={ignore} onCheckedChange={setIgnore} />
        <span className={s.summary} role="status">{summary}</span>
      </div>
      {error && <p role="alert" className={s.error}>{error}</p>}
      {rows.length > 0 ? <div role="table" aria-label={translate(locale, "text-diff.lineDifferences")} aria-rowcount={rows.length + 1} aria-colcount={4} className={s.table}>
        <div role="row" className={s.columns}>
          <span role="columnheader">{translate(locale, "text-diff.old")}</span>
          <span role="columnheader">{translate(locale, "text-diff.new")}</span>
          <span role="columnheader" aria-label={translate(locale, "text-diff.change")} />
          <span role="columnheader">{translate(locale, "text-diff.text")}</span>
        </div>
        <div ref={scroll} className={s.scroll} role="rowgroup" tabIndex={0} aria-label={translate(locale, "text-diff.scrollDifferenceLines")} onScroll={event => setPosition({ top: event.currentTarget.scrollTop, height: event.currentTarget.clientHeight })}>
          <div className={s.rows}>
            {virtual && <div aria-hidden="true" style={{ height: start * rowHeight }} />}
            {rows.slice(start, end).map((row, offset) => row.kind === 'gap'
              ? <div key={start + offset} role="row" aria-rowindex={start + offset + 2} className={s.gap}><span role="cell" aria-colspan={4}>… {translate(locale, "text-diff.unchangedLinesHidden", { count: (row.count) })} …</span></div>
              : <div key={start + offset} role="row" aria-rowindex={start + offset + 2} className={[s.row, s[row.line.type], !row.text.trim() && s.blank].filter(Boolean).join(' ')} data-diff-type={row.line.type} data-old-line={row.oldNumber} data-new-line={row.newNumber}>
                <span role="cell" className={s.number}>{row.oldNumber}</span>
                <span role="cell" className={s.number}>{row.newNumber}</span>
                <span role="cell" className={s.sign} aria-label={row.line.type === 'added' ? translate(locale, "text-diff.added") : row.line.type === 'removed' ? translate(locale, "text-diff.removed") : undefined}>{row.line.type === 'added' ? '+' : row.line.type === 'removed' ? '−' : ''}</span>
                <span role="cell" className={s.text} title={row.text}>{row.text}</span>
              </div>)}
            {virtual && <div aria-hidden="true" style={{ height: (rows.length - end) * rowHeight }} />}
          </div>
        </div>
      </div> : !error && !busy && <p className={s.empty}>{result?.oldCount || result?.newCount ? translate(locale, "text-diff.noChangedLinesInThisView") : translate(locale, "text-diff.enterTextToSeeTheDifferencesHere")}</p>}
      {result?.eof.changed && <p className={s.meta} data-eof-change>{translate(locale, "text-diff.eofNewlineOriginalRevised")}: {eof(result.eof.old)} → {eof(result.eof.new)}</p>}
      {result && result.oldCount > 0 && result.newCount > 0 && result.endings.old !== 'none' && result.endings.new !== 'none' && result.endings.old !== result.endings.new && <p className={s.meta}>{translate(locale, "text-diff.lineEndings")}: {endingLabel(result.endings.old, locale)} → {endingLabel(result.endings.new, locale)}</p>}
      {message && <p role="status" className={s.meta}>{message}</p>}
    </section>
  );
}
