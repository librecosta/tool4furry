import { useMemo, useState, type CSSProperties } from 'react';
import { Popover } from '@base-ui/react/popover';
import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
import { Button, IconButton } from '../../ui/Button';
import { TextField } from '../../ui/TextField';
import { captureColor, nodeKey } from './editor';
import { describeNode, flagHelp, reference, summarizeExpression, type Translate } from './reference';
import { limits, type Analysis, type ExpressionNode, type Range } from './protocol';
import { Railroad } from './Railroad';
import s from './workbench.module.scss';

export function Pager({ page, size, count, onChange, t }: {
  page: number; size: number; count: number; onChange: (page: number) => void; t: Translate;
}) {
  const pages = Math.ceil(count / size);
  if (pages < 2) return null;
  return <div className={s.pager}>
    <IconButton size="sm" variant="ghost" disabled={page <= 0}
      label={t("regex-tester.previousPage")} onClick={() => onChange(page - 1)}><CaretLeftIcon /></IconButton>
    <span>{page + 1} / {pages}</span>
    <IconButton size="sm" variant="ghost" disabled={page + 1 >= pages}
      label={t("regex-tester.nextPage")} onClick={() => onChange(page + 1)}><CaretRightIcon /></IconButton>
  </div>;
}

export function valueLabel(value: string | null, t: Translate, max = 512) {
  if (value === null) return t("regex-tester.didNotParticipate");
  if (value === '') return t("regex-tester.emptyString");
  return value.length <= max ? value : value.slice(0, max) + '…';
}
export const rangeLabel = (range?: Range | null) => range && '[' + range[0] + ', ' + range[1] + ')';

export function Explanation({ analysis, pattern, flags, current, onNode, t }: {
  analysis?: Analysis; pattern: string; flags: string; current?: string;
  onNode: (node: ExpressionNode) => void; t: Translate;
}) {
  const [diagram, setDiagram] = useState(false), [page, setPage] = useState(0);
  const entries = useMemo(() => {
    const rows: { node: ExpressionNode; depth: number }[] = [];
    const visit = (node: ExpressionNode, depth: number) => {
      const show = node.kind !== 'pattern' && (node.kind !== 'sequence' || node.children.length === 0 || depth > 0);
      if (show) rows.push({ node, depth });
      node.children.forEach(child => visit(child, depth + Number(show)));
    };
    if (analysis?.root) visit(analysis.root, 0);
    return rows;
  }, [analysis?.root]);
  const selected = entries.findIndex(entry => nodeKey(entry.node) === current);
  const size = 32;
  const visiblePage = Math.min(page, Math.max(0, Math.ceil(entries.length / size) - 1));
  const selectedPage = Math.floor(selected / size);
  const revealSelection = selected >= 0 && selectedPage !== visiblePage;
  const cannotDiagram = !analysis?.nodes || analysis.nodes > limits.diagramNodes;
  if (!analysis?.root) return <p className={s.empty}>{analysis?.limited
    ? (analysis.limited === 'budget'
      ? t("regex-tester.expressionStructureExceedsTheExplanationBudgetNative")
      : t("regex-tester.theExplanationParserDoesNotSupportThis"))
    : t("regex-tester.enterAValidExpressionToInspectIts")}</p>;
  return <>
    <div className={s.explanationHeader}>
      <p>{summarizeExpression(analysis.root, t)}</p>
      <div className={s.explanationViews} role="group" aria-label={t("regex-tester.explanationView")}>
        <Button size="sm" variant="ghost" className={s.compactButton} aria-pressed={!diagram}
          onClick={() => setDiagram(false)}>{t("regex-tester.explanation")}</Button>
        <Button size="sm" variant="ghost" className={s.compactButton} aria-pressed={diagram} disabled={cannotDiagram}
          onClick={() => setDiagram(true)}>{t("regex-tester.railroadDiagram")}</Button>
      </div>
    </div>
    {cannotDiagram ? <p className={s.note}>{t("regex-tester.theDiagramExceedsItsComplexityBudgetThe")}</p> : null}
    {diagram && !cannotDiagram
      ? <Railroad root={analysis.root} pattern={pattern} active={current} onPick={onNode} t={t} />
      : <ul className={s.astList}>
          {entries.slice(visiblePage * size, (visiblePage + 1) * size).map(({ node, depth }) =>
            <li key={nodeKey(node)}>
              <button type="button" className={s.astRow} aria-current={nodeKey(node) === current || undefined} onClick={() => onNode(node)}>
                <span className={s.astToken} data-nested={depth > 0 || undefined}
                  style={{ '--rx-depth': Math.min(depth, 5) } as CSSProperties}>
                  <code className={node.group ? captureColor(node.group) : undefined}>{valueLabel(pattern.slice(node.from, node.to), t, 36)}</code>
                </span>
                <span>{describeNode(node, t)}</span>
              </button>
            </li>)}
        </ul>}
    {(revealSelection || (!diagram && entries.length > size)) && <div className={s.explanationNav}>
      {revealSelection && <Button size="sm" variant="ghost" className={s.compactButton} onClick={() => {
        setDiagram(false);
        setPage(selectedPage);
      }}>{t("regex-tester.showSelectedNode")}</Button>}
      {!diagram && <Pager t={t} page={visiblePage} size={size} count={entries.length} onChange={setPage} />}
    </div>}
    {!!flags.length && <div className={s.flagSummary}>
      {[...flags].map(flag => <span key={flag}><code>{flag}</code> {flagHelp[flag] && t(flagHelp[flag]!)}</span>)}
    </div>}
  </>;
}

export function QuickReference({ t, insert, initial = 'all' }: {
  t: Translate; insert: (value: string, replacement: boolean) => void; initial?: string;
}) {
  const [category, setCategory] = useState(initial), [query, setQuery] = useState('');
  const normalized = query.trim().toLowerCase();
  const groups = reference.filter(group => category === 'all' || group.id === category)
    .map(group => ({ ...group, entries: group.entries.filter(([value, key]) =>
      [value, t(key)].some(part => part.toLowerCase().includes(normalized))) }));
  return <div className={s.reference}>
    <TextField label={t("regex-tester.searchSyntax")} className={s.referenceSearch} value={query} onChange={setQuery} />
    <div className={s.actions}>
      <Button size="sm" variant="ghost" aria-pressed={category === 'all'} onClick={() => setCategory('all')}>{t("regex-tester.all")}</Button>
      {reference.map(group => <Button key={group.id} size="sm" variant="ghost" aria-pressed={category === group.id}
        onClick={() => setCategory(group.id)}>{t(group.title)}</Button>)}
    </div>
    {groups.map(group => group.entries.length > 0 && <section key={group.id}>
      <h3>{t(group.title)}</h3>
      {group.entries.map(([value, label]) => <Popover.Close key={value} className={s.referenceRow}
        onClick={() => requestAnimationFrame(() => insert(value, group.id === 'replacement'))} aria-label={t("regex-tester.insert") + value}>
        <code>{value}</code><span>{t(label)}</span>
      </Popover.Close>)}
    </section>)}
    {groups.every(group => !group.entries.length) && <p className={s.empty}>{t("regex-tester.noSyntaxMatchesYourSearch")}</p>}
  </div>;
}
