import { useEffect, useRef, useState, type DragEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowCounterClockwiseIcon, ArrowDownIcon, ArrowSquareOutIcon, ArrowUDownLeftIcon, ArrowUDownRightIcon,
  FolderOpenIcon, TrashIcon } from '@phosphor-icons/react';
import { Button, IconButton } from '../../ui/Button';
import { FileDropzone } from '../../ui/FileDropzone';
import { InlineAlert } from '../../ui/InlineAlert';
import { Progress } from '../../ui/Progress';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { SelectField } from '../../ui/SelectField';
import { Tooltip } from '../../ui/Tooltip';
import { saveBlob } from '../general/ui';
import type { ToolProps } from '../types';
import type { StickerTarget, StickerWorkflow } from './spec';
import { StickerSession, stickerFilename, type StickerView } from './session';
import { StickerCanvas } from './StickerCanvas';
import { StickerInspector } from './StickerInspector';
import { translator, type Translate } from '../../i18n/runtime';
import s from './TelegramStickerMaker.module.scss';

const targets = { sticker: 'telegram-sticker-maker.sticker', emoji: 'telegram-sticker-maker.emoji', icon: 'telegram-sticker-maker.icon' } as const;
const workflows = { photo: 'telegram-sticker-maker.photo', artwork: 'telegram-sticker-maker.artwork' } as const;
const uploadInstructions = { sticker: 'telegram-sticker-maker.uploadSticker', emoji: 'telegram-sticker-maker.uploadEmoji', icon: 'telegram-sticker-maker.uploadIcon' } as const;
const accept = 'image/*,.apng,.avif';

function usePreviewUrl(blob?: Blob) {
  const [entry, setEntry] = useState<{ blob: Blob; url: string }>();
  useEffect(() => {
    if (!blob) {
      setEntry(undefined);
      return;
    }
    const url = URL.createObjectURL(blob);
    setEntry({ blob, url });
    return () => URL.revokeObjectURL(url);
  }, [blob]);
  return entry?.blob === blob ? entry?.url : undefined;
}

const workLabels = {
  decoding: 'telegram-sticker-maker.decoding', composing: 'telegram-sticker-maker.composing', encoding: 'telegram-sticker-maker.encodingStatus', validating: 'telegram-sticker-maker.validating',
} as const;
const issueLabels = {
  animated: 'telegram-sticker-maker.animated',
  unsupported: 'telegram-sticker-maker.unsupported',
  tooLarge: 'telegram-sticker-maker.tooLarge',
  decodeError: 'telegram-sticker-maker.decodeError',
  foreground: 'telegram-sticker-maker.foreground',
  compositionError: 'telegram-sticker-maker.compositionError',
  inferenceError: 'telegram-sticker-maker.inferenceError',
  encodeError: 'telegram-sticker-maker.encodeError',
  cancelled: 'telegram-sticker-maker.cancelled',
} as const;
const formatBytes = (bytes: number, locale: string) => new Intl.NumberFormat(locale, {
  style: 'unit', unit: bytes >= 1_000_000 ? 'megabyte' : 'kilobyte', maximumFractionDigits: 1,
}).format(bytes / (bytes >= 1_000_000 ? 1_000_000 : 1_000));

function Status({ view, session, t, locale }: {
  view: StickerView; session: StickerSession; t: Translate; locale: string;
}) {
  const reduceMotion = useReducedMotion();
  const progress = view.progress;
  if (view.issue) {
    const retry = view.issue === 'cancelled' || view.issue === 'inferenceError' || view.issue === 'encodeError';
    return <div className={s.status} data-sticker-status={view.issue}>
      <InlineAlert tone={view.issue === 'cancelled' ? 'info' : 'warning'} announce="polite">{t(issueLabels[view.issue])}</InlineAlert>
      {(retry || view.wasmRetry) && <div className={s.actionRow}>
        {retry && <Button size="sm" onClick={() => session.retry()}>{t('telegram-sticker-maker.retry')}</Button>}
        {view.wasmRetry && <Button size="sm" onClick={() => session.rerun(true)}>{t('telegram-sticker-maker.wasm')}</Button>}
      </div>}
    </div>;
  }
  if (!progress) return null;
  const infer = progress.phase === 'segmenting' ? progress.inference : undefined;
  const resource = infer?.progress;
  const labelKey = progress.phase === 'segmenting'
    ? infer?.phase === 'preparing-resources' ? 'telegram-sticker-maker.resources' : infer?.phase === 'initializing-model' ? 'telegram-sticker-maker.initializing' : 'telegram-sticker-maker.segmenting'
    : workLabels[progress.phase];
  const label = t(labelKey);
  return <motion.div className={s.status} data-sticker-status={labelKey.split('.')[1]}
    initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }}>
    <Progress label={label} locale={locale} density="compact" value={resource?.totalBytesRead} max={resource?.totalBytes}
      segments={resource && resource.segments.length > 1 ? resource.segments : undefined}
      description={resource && `${formatBytes(resource.totalBytesRead, locale)} / ${formatBytes(resource.totalBytes, locale)}`} />
    <Button size="sm" onClick={() => session.cancel()}>{t('telegram-sticker-maker.cancel')}</Button>
  </motion.div>;
}

function Download({ view, session, t, locale, advanced, edit }: {
  view: StickerView; session: StickerSession; t: Translate; locale: string; advanced: boolean; edit: () => void;
}) {
  const { file, output, settings } = view;
  return <div className={s.output}>
    <Status view={view} session={session} t={t} locale={locale} />
    {output && file && <>
      <strong className={s.filename} aria-label={t('telegram-sticker-maker.filename')} title={stickerFilename(file, output)}>{stickerFilename(file, output)}</strong>
      <dl className={s.details}>
        <div><dt>{t('telegram-sticker-maker.dimensions')}</dt><dd data-output-dimensions>{output.width} × {output.height} px</dd></div>
        <div><dt>{t('telegram-sticker-maker.format')}</dt><dd data-output-format>{output.format === 'png' ? 'PNG' : 'WebP'}</dd></div>
        <div><dt>{t('telegram-sticker-maker.size')}</dt><dd data-output-bytes={output.bytes} title={`${output.bytes} B / ${output.byteBudget} B`}>
          {formatBytes(output.bytes, locale)} / {formatBytes(output.byteBudget, locale)}</dd></div>
      </dl>
      <Progress label={t('telegram-sticker-maker.size')} density="compact" value={Math.min(output.bytes, output.byteBudget)} max={output.byteBudget}
        showValue={false} showLabel={false} />
      <InlineAlert tone={output.status === 'ready' ? 'positive' : 'warning'} announce="polite">
        <span data-sticker-status={output.status}>
          {t(output.status === 'ready' ? 'telegram-sticker-maker.ready' : output.status === 'over-budget' ? 'telegram-sticker-maker.overBudget' : 'telegram-sticker-maker.transparent')}
        </span>
      </InlineAlert>
    </>}
    {view.source && !view.progress && !view.issue && !output && <p className={s.hint} role="status">{t('telegram-sticker-maker.pending')}</p>}
    <Button variant="primary" disabled={output?.status !== 'ready'} onClick={() => {
      const { output: current, file: activeFile } = session.view;
      if (current?.status === 'ready' && activeFile) saveBlob(current.blob, stickerFilename(activeFile, current));
    }}><ArrowDownIcon size={18} aria-hidden />{t('telegram-sticker-maker.download')}</Button>
    {!advanced && <Button onClick={edit} disabled={!view.source}>{t('telegram-sticker-maker.edit')}</Button>}
    {output?.status === 'ready' && <div className={s.telegram}>
      <a href="https://t.me/Stickers" target="_blank" rel="noopener noreferrer">{t('telegram-sticker-maker.bot')} <ArrowSquareOutIcon size={14} aria-hidden /></a>
      <p>{t(uploadInstructions[settings.target])}</p>
    </div>}
  </div>;
}

export default function TelegramStickerMaker({ locale }: ToolProps) {
  const t = translator(locale);
  const [updated, setUpdated] = useState<StickerView>();
  const [session] = useState(() => new StickerSession(setUpdated));
  const view = updated ?? session.view;
  const [mode, setMode] = useState<'quick' | 'advanced'>('quick');
  const [notice, setNotice] = useState<'single'>();
  const [cropOpen, setCropOpen] = useState(false);
  const replaceInput = useRef<HTMLInputElement>(null);
  const original = usePreviewUrl(view.source?.blob);
  const encoded = usePreviewUrl(view.output?.blob);
  const advanced = mode === 'advanced';
  const cropping = advanced && cropOpen;
  const setFile = (file?: File) => {
    setNotice(undefined);
    setCropOpen(false);
    session.setFile(file);
  };
  const receive = (files: File[]) => {
    if (files.length === 1) setFile(files[0]);
    else if (files.length > 1) setNotice('single');
  };
  useEffect(() => () => session.dispose(), [session]);
  useEffect(() => {
    const paste = (event: ClipboardEvent) => {
      if (event.target instanceof HTMLElement && event.target.closest('input, textarea, [contenteditable]')) return;
      const files = Array.from(event.clipboardData?.files ?? []).filter(file => file.type.startsWith('image/'));
      if (!files.length) return;
      event.preventDefault();
      receive(files);
    };
    window.addEventListener('paste', paste);
    return () => window.removeEventListener('paste', paste);
  }, [session]);
  const toggleCrop = () => {
    session.commitGesture();
    setCropOpen(value => !value);
  };
  const drop = (event: DragEvent<HTMLElement>) => {
    if (!event.dataTransfer.files.length) return;
    event.preventDefault();
    receive(Array.from(event.dataTransfer.files));
  };

  return <section data-telegram-sticker-maker data-mode={mode} aria-labelledby="tool-heading" className={s.shell}
    onDragOver={event => { if (event.dataTransfer.types.includes('Files')) event.preventDefault(); }} onDrop={drop}>
    <header className={s.toolbar}>
      <div className={s.choices}>
        <SelectField label={t('telegram-sticker-maker.workflow')} value={view.workflow} options={Object.entries(workflows).map(([value, key]) => ({ value, label: t(key) }))}
          onValueChange={value => {
            if (!value || value === view.workflow) return;
            setCropOpen(false);
            session.setWorkflow(value as StickerWorkflow);
          }} />
        <SelectField label={t('telegram-sticker-maker.target')} value={view.settings.target} options={Object.entries(targets).map(([value, key]) => ({ value, label: t(key) }))}
          onValueChange={value => {
            if (value && value !== view.settings.target) session.update({ ...view.settings, target: value as StickerTarget });
          }} />
      </div>
      <SegmentedControl label={t('telegram-sticker-maker.mode')} value={mode} items={[
        { value: 'quick', label: t('telegram-sticker-maker.quick') }, { value: 'advanced', label: t('telegram-sticker-maker.advanced') },
      ]} onValueChange={next => { session.commitGesture(); setMode(next); }} />
    </header>
    {notice && <InlineAlert tone="warning" announce="polite">{t('telegram-sticker-maker.single')}</InlineAlert>}
    {view.source && original ? <>
      <div className={s.workspace}>
        <StickerCanvas source={view.source} original={original} encoded={encoded} pixels={view.composition}
          crop={view.settings.composition.crop} cropping={cropping} onToggleCrop={toggleCrop} t={t} advanced={advanced}
          onCrop={crop => {
            const { settings } = session.view;
            const last = settings.composition.crop;
            if (last && last.x === crop.x && last.y === crop.y && last.width === crop.width && last.height === crop.height) return;
            session.update({ ...settings, composition: { ...settings.composition, crop } }, true);
          }} onEndCrop={() => session.commitGesture()} />
        <aside aria-label={t('telegram-sticker-maker.settings')} className={s.inspector}>
          {advanced && <div className={s.inspectorScroll} data-sticker-inspector>
            <StickerInspector key={view.workflow} view={view} t={t} session={session} cropping={cropping} toggleCrop={toggleCrop} />
          </div>}
          <div className={s.outputArea}>
            <Download view={view} session={session} t={t} locale={locale} advanced={advanced} edit={() => setMode('advanced')} />
          </div>
        </aside>
      </div>
      <footer className={s.actions}>
        <Button size="sm" variant="ghost" onClick={() => replaceInput.current?.click()}><FolderOpenIcon size={17} aria-hidden />{t('telegram-sticker-maker.replace')}</Button>
        <Button size="sm" variant="ghost" onClick={() => setFile()}><TrashIcon size={17} aria-hidden />{t('telegram-sticker-maker.clear')}</Button>
        {advanced && <div className={s.history}>
          <Tooltip content={t('telegram-sticker-maker.undo')}><IconButton size="compact" label={t('telegram-sticker-maker.undo')} variant="ghost" disabled={!view.canUndo}
            onClick={() => session.undo()}><ArrowUDownLeftIcon size={18} aria-hidden /></IconButton></Tooltip>
          <Tooltip content={t('telegram-sticker-maker.redo')}><IconButton size="compact" label={t('telegram-sticker-maker.redo')} variant="ghost" disabled={!view.canRedo}
            onClick={() => session.redo()}><ArrowUDownRightIcon size={18} aria-hidden /></IconButton></Tooltip>
          <Button size="sm" variant="ghost" onClick={() => { setCropOpen(false); session.reset(); }}>
            <ArrowCounterClockwiseIcon size={17} aria-hidden />{t('telegram-sticker-maker.reset')}</Button>
        </div>}
      </footer>
      <input hidden type="file" ref={replaceInput} accept={accept} aria-label={t('telegram-sticker-maker.replace')} onChange={event => {
        receive(Array.from(event.currentTarget.files ?? []));
        event.currentTarget.value = '';
      }} />
    </> : <div className={s.intake}>
      <FileDropzone label={t('telegram-sticker-maker.intake')} hint={t('telegram-sticker-maker.paste')} accent="lavender" accept={accept}
        onFilesReceived={receive} issueMessages={{ type: t('telegram-sticker-maker.unsupported'), size: t('telegram-sticker-maker.tooLarge'), count: t('telegram-sticker-maker.single') }} />
      <Status view={view} session={session} t={t} locale={locale} />
      {view.file && <Button size="sm" variant="ghost" onClick={() => setFile()}>{t('telegram-sticker-maker.clear')}</Button>}
    </div>}
  </section>;
}
