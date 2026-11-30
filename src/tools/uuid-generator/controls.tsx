import { type Translate as MessageTranslator } from '../../i18n/runtime';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { CaretLeftIcon, CaretRightIcon, CopyIcon } from '@phosphor-icons/react';
import { Button, IconButton } from '../../ui/Button';
import { Tooltip } from '../../ui/Tooltip';
import { representations, type GenerationVersion, type Representation } from './core';
import s from './workbench.module.scss';

export type Translate = MessageTranslator;

export const versionLabel = (version: GenerationVersion) => version === 'nil' ? 'Nil' : version === 'max' ? 'Max' : 'UUID ' + version;
export function versionPurpose(version: GenerationVersion, t: Translate) {
  return {
    v1: t("uuid-generator.usesGregorianTimeAndARandomNode"),
    v3: t("uuid-generator.derivesAStableIdentifierFromANamespace"),
    v4: t("uuid-generator.randomIdentifiersForMostUseCases"),
    v5: t("uuid-generator.derivesAStableIdentifierFromANamespace2"),
    v6: t("uuid-generator.gregorianTimeIdentifiersArrangedForChronologicalSorting"),
    v7: t("uuid-generator.identifiersSuitedToChronologicalSorting"),
    nil: t("uuid-generator.all128BitsAreZero"),
    max: t("uuid-generator.all128BitsAreOne"),
  }[version];
}

export function formatOptions(t: Translate): { value: Representation; label: string }[] {
  const labels = [t("uuid-generator.standard"), t("uuid-generator.uppercase"), t("uuid-generator.compact"), 'GUID', 'URN', 'Base64', 'Base64URL'];
  return representations.map((value, index) => ({ value, label: labels[index] }));
}

export function Choices<V extends string | number>({ label, value, items, onChange }: {
  label: string; value: V; items: readonly { value: V; label: ReactNode }[]; onChange: (value: V) => void;
}) {
  return <div className={s.choices} role="group" aria-label={label}>
    {items.map(item => <button type="button" key={item.value} aria-pressed={item.value === value}
      onClick={() => onChange(item.value)}>{item.label}</button>)}
  </div>;
}

export function UuidCopy({ value, label, t, icon = false, disabled, onError }: {
  value?: string | (() => string); label: string; t: Translate; icon?: boolean; disabled?: boolean;
  onError?: (error: unknown) => void;
}) {
  const [status, setStatus] = useState('');
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    if (value === undefined) return;
    let text: string;
    try {
      text = typeof value === 'function' ? value() : value;
    } catch (error) {
      onError?.(error);
      return;
    }
    let message: string;
    try {
      await navigator.clipboard.writeText(text);
      message = t("uuid-generator.copied");
    } catch {
      message = t("uuid-generator.clipboardAccessFailedSelectAndCopyThe");
    }
    clearTimeout(timer.current);
    setStatus(message);
    setOpen(true);
    timer.current = setTimeout(() => {
      setStatus('');
      setOpen(false);
    }, 1700);
  }
  const glyph = <CopyIcon size={icon ? 16 : 18} aria-hidden="true" />;
  return <Tooltip borderless content={status ? <span role="status">{status}</span> : label}
    open={open} onOpenChange={setOpen}>
    {icon ? <IconButton label={label} variant="ghost" size="sm" className={s.copyIcon} disabled={value === undefined || disabled}
      onClick={() => void copy()}>{glyph}</IconButton>
      : <Button variant="primary" disabled={value === undefined || disabled} onClick={() => void copy()}>{glyph}{label}</Button>}
  </Tooltip>;
}

export const visibleRows = 50;

export function PageControls({ total, page, setPage, t }: {
  total: number; page: number; setPage: (value: number) => void; t: Translate;
}) {
  if (total <= visibleRows) return null;
  const pageCount = Math.ceil(total / visibleRows);
  return <div className={s.pagination} aria-label={t("uuid-generator.resultPages")}>
    <IconButton label={t("uuid-generator.previousPage")} variant="ghost" size="sm" disabled={page === 0}
      onClick={() => setPage(page - 1)}><CaretLeftIcon aria-hidden="true" /></IconButton>
    <span aria-live="polite">{page + 1} / {pageCount}</span>
    <IconButton label={t("uuid-generator.nextPage")} variant="ghost" size="sm" disabled={page + 1 >= pageCount}
      onClick={() => setPage(page + 1)}><CaretRightIcon aria-hidden="true" /></IconButton>
  </div>;
}

export function UuidRows({ values, offset = 0, t }: { values: readonly string[]; offset?: number; t: Translate }) {
  return <ol className={s.rows} aria-label={t("uuid-generator.generatedResults")} start={offset + 1}>
    {values.map((value, index) => <li key={offset + index} data-uuid-row>
      <span aria-hidden="true">{String(offset + index + 1).padStart(2, '0')}</span>
      <code>{value}</code>
      <UuidCopy icon value={value} label={t("uuid-generator.copyUuid2", { value: ((offset + index + 1)) })} t={t} />
    </li>)}
  </ol>;
}
