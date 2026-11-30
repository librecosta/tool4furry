import { translate } from '../../i18n/runtime';
import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { ArrowClockwiseIcon, CheckCircleIcon, CopyIcon, FileIcon, TrashIcon, XCircleIcon, XIcon } from '@phosphor-icons/react';
import type { ToolProps } from '../types';
import { Button, IconButton } from '../../ui/Button';
import { FileDropzone } from '../../ui/FileDropzone';
import { FileTaskList } from '../../ui/FileTaskList';
import { FieldFrame, useField } from '../../ui/Field';
import { Tooltip } from '../../ui/Tooltip';
import { Frame, saveBlob } from '../general/ui';
import { algorithms, comparison, checksumText, checksumDownloadName, type HashAlgorithm } from './core';
import { HashQueue, type HashTask } from './queue';
import notice from './hash-wasm.NOTICE.txt?url';
import form from '../../workbench/form-tool-layout.module.scss';
import row from '../../ui/FileTaskList.module.scss';
import controls from '../../ui/controls.module.scss';
import s from './hash.module.scss';

const size = (bytes: number) => bytes < 1024 ? `${bytes} B` : bytes < 1024 ** 2 ? `${(bytes / 1024).toFixed(1)} KiB` : bytes < 1024 ** 3 ? `${(bytes / 1024 ** 2).toFixed(1)} MiB` : `${(bytes / 1024 ** 3).toFixed(1)} GiB`;
const failures = {
  unsupported: "file-hash.thisBrowserDoesNotSupportWorkersOr" as const,
  initialization: "file-hash.theHashModuleCouldNotInitializeTry" as const,
  read: "file-hash.theFileCouldNotBeReadAdd" as const,
  resource: "file-hash.hashingFailedTheDeviceMayNotHave" as const,
  worker: "file-hash.theHashingWorkerCouldNotStartOr" as const,
};
function status(task: HashTask, locale: ToolProps['locale']) {
  return task.status === 'processing' ? `${Math.floor(task.progress * 100)}%` : {
    queued: translate(locale, "file-hash.waiting"), ready: translate(locale, "file-hash.completed"),
    error: translate(locale, "file-hash.failed"), cancelled: translate(locale, "file-hash.cancelled"),
  }[task.status];
}
/** Tool-specific selection/copy adapter, using the existing list and row visual assets. */
function HashTaskRow({ task, selected, locale, queue, copy }: { task: HashTask; selected: boolean; locale: ToolProps['locale']; queue: HashQueue; copy: (text: string) => void }) {
  const copyLabel = translate(locale, "file-hash.copyHash", { name: (task.file.name) });
  const removeLabel = translate(locale, "file-hash.remove", { name: (task.file.name) });
  return <li data-task-id={task.id} data-task-status={task.status} data-selected={selected || undefined} className={`${row.item} ${s.hashRow}`} onClick={event => {
    if (!(event.target as Element).closest('button, a, input')) queue.select(task.id);
  }}>
    <div className={row.media} aria-hidden="true"><FileIcon size={22} /></div>
    <div className={row.heading}><button className={s.select} type="button" title={task.file.name} aria-pressed={selected} onClick={() => queue.select(task.id)}>{task.file.name}</button><span className={`${row.status} ${task.status === 'error' ? row.error : ''}`} role="status">{status(task, locale)}</span></div>
    <div className={`${row.metadataRow} ${s.metadata}`}>
      <span className={s.note}>{size(task.file.size)} · {algorithms[task.algorithm].label}</span>
      {task.digest && <code className={s.rowDigest} title={task.digest}>{task.digest}</code>}
      {task.error && <span role="alert" className={s.error}>{translate(locale, failures[task.error])}</span>}
      {task.status === 'processing' && <div className={row.progress} role="progressbar" aria-label={task.file.name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.floor(task.progress * 100)}><span className={row.bar} style={{width: `${task.progress * 100}%`}} /></div>}
    </div>
    <div className={row.actions}>
      <Tooltip content={translate(locale, "file-hash.copyHash2")}><IconButton variant="ghost" size="sm" className={row.action} label={copyLabel} disabled={!task.digest || task.status !== 'ready'} onClick={() => { if (task.digest) copy(task.digest); }}><CopyIcon size={18} aria-hidden="true" /></IconButton></Tooltip>
      {['error','cancelled'].includes(task.status) && <Tooltip content={translate(locale, "file-hash.retry")}><IconButton variant="ghost" size="sm" className={row.action} label={translate(locale, "file-hash.retry2", { name: (task.file.name) })} onClick={() => queue.retry(task.id)}><ArrowClockwiseIcon size={18} aria-hidden="true" /></IconButton></Tooltip>}
      <Tooltip content={translate(locale, "file-hash.remove2")}><IconButton variant="ghost" size="sm" className={row.action} label={removeLabel} onClick={() => queue.remove(task.id)}><TrashIcon size={18} aria-hidden="true" /></IconButton></Tooltip>
    </div>
  </li>;
}
function HashComparison({ task, locale, onChange }: { task: HashTask; locale: ToolProps['locale']; onChange: (value: string) => void }) {
  const label = translate(locale, "file-hash.compareHashOptional");
  const ids = useField({ label });
  const state = comparison(task.digest, task.expected, task.algorithm);
  const invalid = state === 'invalid';
  const result = state === 'match' ? translate(locale, "file-hash.match")
    : state === 'mismatch' ? translate(locale, "file-hash.mismatch")
    : invalid ? translate(locale, "file-hash.invalidHashFormat") : '';
  return <FieldFrame label={label} ids={ids}>
    <div className={s.compareControl}>
      <input id={ids.id} className={[controls.input, s.compareInput, invalid && controls.invalid].filter(Boolean).join(' ')}
        value={task.expected} onChange={event => onChange(event.target.value)} spellCheck={false} autoComplete="off"
        aria-invalid={invalid || undefined} aria-describedby={result ? ids.hintId : undefined} />
      {state === 'match' && <CheckCircleIcon data-hash-indicator="match" className={`${s.indicator} ${s.match}`} size={20} aria-hidden="true" />}
      {state === 'mismatch' && <XCircleIcon data-hash-indicator="mismatch" className={`${s.indicator} ${s.error}`} size={20} aria-hidden="true" />}
    </div>
    <span id={ids.hintId} role="status" aria-live="polite" aria-atomic="true" className={s.srOnly} data-hash-comparison>{result}</span>
  </FieldFrame>;
}
export default function FileHash({ locale }: ToolProps) {
  const [queue] = useState(() => new HashQueue());
  const state = useSyncExternalStore(queue.subscribe, queue.getSnapshot, queue.getSnapshot);
  const [message, setMessage] = useState('');
  const feedback = useRef(0);
  const algorithmGroup = useId();
  useEffect(() => { queue.activate(); return () => { feedback.current++; queue.dispose(); }; }, [queue]);
  const resetFeedback = () => { feedback.current++; setMessage(''); };
  const copy = async (text: string, count?: number) => {
    const token = ++feedback.current;
    try {
      await navigator.clipboard.writeText(text);
      if (token === feedback.current) setMessage(count === undefined ? translate(locale, "file-hash.copied") : translate(locale, "file-hash.copiedCompletedResults", { count }));
    } catch { if (token === feedback.current) setMessage(translate(locale, "file-hash.copyFailedSelectAndCopyTheText")); }
  };
  const { items, algorithm } = state;
  const selected = items.find(item => item.id === state.selectedId);
  const completed = items.filter(item => item.status === 'ready' && item.algorithm === algorithm && item.digest);
  const checklist = () => checksumText(algorithm, completed.map(item => ({ name: item.file.name, digest: item.digest! })));
  const busy = items.some(item => ['queued','processing'].includes(item.status));
  const retry = items.some(item => ['error','cancelled'].includes(item.status));
  return <Frame locale={locale}>
    <span hidden data-hash-license={notice} />
    <div data-file-hash data-form-layout={items.length ? 'split' : 'stack'} className={[form.container, form.fileForm, !!items.length && form.columns, !!items.length && form.expanded].filter(Boolean).join(' ')}>
      <section data-file-workspace className={form.fileWorkspace} aria-label={translate(locale, "file-hash.fileWorkspace")}>
        <FileDropzone multiple label={items.length ? translate(locale, "file-hash.addFiles") : translate(locale, "file-hash.chooseFilesOrDropThemHere")} appearance={items.length ? 'compact' : 'expanded'} issueMessages={{type: translate(locale, "file-hash.unableToReadFile"), size: translate(locale, "file-hash.unableToReadFile"), count: translate(locale, "file-hash.unableToAddFiles")}} onFilesReceived={files => { resetFeedback(); queue.add(files); }} />
        {!!items.length && <>
          <div className={s.summary}><p className={s.note}>{items.length} {translate(locale, "file-hash.files")} · {size(items.reduce((total, item) => total + item.file.size, 0))}</p>
            <div className={s.taskActions}>
              {busy && <Tooltip content={translate(locale, "file-hash.cancelHashing")}><IconButton variant="ghost" size="sm" label={translate(locale, "file-hash.cancelHashing")} onClick={() => queue.cancel()}><XIcon size={18} aria-hidden="true" /></IconButton></Tooltip>}
              {retry && <Tooltip content={translate(locale, "file-hash.retryUnfinished")}><IconButton variant="ghost" size="sm" label={translate(locale, "file-hash.retryUnfinished")} onClick={() => queue.retry()}><ArrowClockwiseIcon size={18} aria-hidden="true" /></IconButton></Tooltip>}
            </div>
          </div>
          <div className={s.listScroll}><FileTaskList label={translate(locale, "file-hash.fileHashResults")}>{items.map(task => <HashTaskRow key={task.id} task={task} selected={task.id === state.selectedId} locale={locale} queue={queue} copy={text => void copy(text)} />)}</FileTaskList></div>
        </>}
      </section>
      <aside data-form-settings className={form.settingsPanel} aria-label={translate(locale, "file-hash.settingsAndActions")}>
        <header className={form.settingsHeader}><h2 className={form.settingsTitle}>{translate(locale, "file-hash.hashSettings")}</h2></header>
        <fieldset className={s.algorithmGroup}>
          <legend className={s.algorithmLegend}>{translate(locale, "file-hash.algorithm")}</legend>
          <div className={s.algorithms}>
            {(Object.keys(algorithms) as HashAlgorithm[]).map(value => <label key={value} className={s.algorithmOption}>
              <input type="radio" name={algorithmGroup} value={value} checked={algorithm === value} onChange={() => { resetFeedback(); queue.setAlgorithm(value); }} />
              <span>{algorithms[value].label}</span>
            </label>)}
          </div>
        </fieldset>
        {selected && <section className={s.details} aria-label={translate(locale, "file-hash.verificationDetails")}>
          <strong className={s.filename} title={selected.file.name}>{selected.file.name}</strong>
          <div className={s.digestRow} data-hash-value>
            <code className={s.fullDigest} data-hash-digest>{selected.digest}</code>
            <Tooltip content={translate(locale, "file-hash.copyHash2")}><IconButton variant="ghost" size="sm" className={s.copyDigest} label={translate(locale, "file-hash.copyHash2")} disabled={!selected.digest} onClick={() => { if (selected.digest) void copy(selected.digest); }}><CopyIcon size={18} aria-hidden="true" /></IconButton></Tooltip>
          </div>
          <HashComparison task={selected} locale={locale} onChange={value => queue.setExpected(selected.id, value)} />
        </section>}
        <div className={form.actions} data-hash-actions>
          <Button className={`${form.action} ${s.action}`} variant="primary" disabled={!completed.length} onClick={() => void copy(checklist(), completed.length)}>{translate(locale, "file-hash.copyResults")}</Button>
          <Button className={`${form.action} ${s.action} ${s.secondary}`} disabled={!completed.length} onClick={() => {
            saveBlob(new Blob([checklist()], {type:'text/plain;charset=utf-8'}), checksumDownloadName(algorithm));
            feedback.current++;
            setMessage(translate(locale, "file-hash.exportedCompletedResults", { length: (completed.length) }));
          }}>{translate(locale, "file-hash.downloadTxt")}</Button>
          <Button className={`${form.action} ${s.action} ${s.secondary}`} disabled={!items.length} onClick={() => { resetFeedback(); queue.clear(); }}>{translate(locale, "file-hash.clear")}</Button>
        </div>
        {!!message && <span role="status">{message}</span>}
      </aside>
    </div>
  </Frame>;
}
