import { useCallback, useEffect, useId, useRef, useState, type DragEvent } from 'react';
import { DownloadSimpleIcon, FolderOpenIcon, LockSimpleIcon } from '@phosphor-icons/react';
import { translator } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { FileDropzone } from '../../ui/FileDropzone';
import { InlineAlert } from '../../ui/InlineAlert';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { saveBlob, useBlobUrl } from '../general/ui';
import type { ToolProps } from '../types';
import { detectRemovalDevice } from './device';
import { BackgroundRemoval, type InferenceState } from './inference-client';
import { defaultSelection, preferredBackend, type Backend, type DeviceCapabilities, type Dimensions, type Model } from './protocol';
import { RemovalCanvas, type PreviewMode } from './RemovalCanvas';
import { phaseLabels, ProcessingNotice, RemovalControls } from './RemovalControls';
import s from './BackgroundRemover.module.scss';

type Source = Dimensions & { file: File; id: number; url: string };
const accept = 'image/*';
const isFileDrag = (event: DragEvent) => event.dataTransfer.types.includes('Files') || event.dataTransfer.files.length > 0;

async function sourcePng(file: File) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const canvas = document.createElement('canvas');
  try {
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Cannot create the PNG surface.');
    context.drawImage(bitmap, 0, 0);
    return await new Promise<Blob>((resolve, reject) => canvas.toBlob(
      blob => blob ? resolve(blob) : reject(new Error('PNG encoding failed.')), 'image/png',
    ));
  } finally {
    bitmap.close();
    canvas.width = 0;
  }
}

export default function BackgroundRemover({ locale }: ToolProps) {
  const t = translator(locale);
  const input = useId();
  const intake = useRef(0);
  const dragDepth = useRef(0);
  const [state, setState] = useState<InferenceState>({ phase: 'idle', selection: defaultSelection });
  const [removal] = useState(() => new BackgroundRemoval(setState));
  const [ready, setReady] = useState(false);
  const [device, setDevice] = useState<DeviceCapabilities>();
  const [source, setSource] = useState<Source>();
  const [opening, setOpening] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [exportError, setExportError] = useState(false);
  const [mode, setMode] = useState<PreviewMode>('original');
  const [backendChoices, setBackendChoices] = useState<Partial<Record<Model, Backend>>>({});
  const last = state.lastResult?.image === source?.file ? state.lastResult : undefined;
  const resultUrl = useBlobUrl(last?.png);
  const busy = state.startedAt !== undefined && state.finishedAt === undefined;
  const selection = state.selection;

  useEffect(() => {
    let mounted = true;
    setReady(true);
    void detectRemovalDevice().then(value => { if (mounted) setDevice(value); });
    return () => {
      mounted = false;
      intake.current += 1;
      removal.dispose();
    };
  }, [removal]);

  const receive = useCallback(async (files: readonly File[]) => {
    if (!files.length) return;
    const request = ++intake.current;
    dragDepth.current = 0;
    setDragging(false);
    setOpening(true);
    setImageError(false);
    try {
      const bitmap = await createImageBitmap(files[0], { imageOrientation: 'from-image' });
      const dimensions = { width: bitmap.width, height: bitmap.height };
      bitmap.close();
      if (request !== intake.current) return;
      removal.replaceSource();
      setSource({ ...dimensions, file: files[0], id: request, url: URL.createObjectURL(files[0]) });
      setExportError(false);
      setMode('original');
    } catch {
      if (request === intake.current) setImageError(true);
    } finally {
      if (request === intake.current) setOpening(false);
    }
  }, [removal]);

  useEffect(() => () => { if (source) URL.revokeObjectURL(source.url); }, [source]);

  useEffect(() => {
    const paste = (event: ClipboardEvent) => {
      if ((event.target as HTMLElement | null)?.closest?.('input,textarea,[contenteditable="true"]')) return;
      const file = Array.from(event.clipboardData?.files ?? []).find(item => item.type.startsWith('image/'));
      if (!file) return;
      event.preventDefault();
      void receive([file]);
    };
    document.addEventListener('paste', paste);
    return () => document.removeEventListener('paste', paste);
  }, [receive]);

  useEffect(() => { if (last) setMode('result'); }, [last]);
  useEffect(() => {
    if (!busy && device && !device.adapter && selection.backend === 'webgpu' && !backendChoices[selection.model]) {
      removal.select({ ...selection, backend: 'wasm' });
    }
  }, [busy, device, backendChoices, removal, selection]);

  const chooseModel = (model: Model) => {
    const requested = backendChoices[model] ?? preferredBackend(model);
    const backend = requested === 'webgpu' && device && !device.adapter ? 'wasm' : requested;
    removal.select({ model, backend });
  };
  const chooseBackend = (backend: Backend) => {
    setBackendChoices(previous => ({ ...previous, [selection.model]: backend }));
    removal.select({ ...selection, backend });
  };

  const exportPng = async () => {
    if (!source || saving) return;
    setSaving(true);
    setExportError(false);
    try {
      const base = source.file.name.replace(/\.[^.]+$/, '') || 'image';
      saveBlob(last?.png ?? await sourcePng(source.file), base + (last ? '-background-removed.png' : '.png'));
    } catch {
      setExportError(true);
    } finally {
      setSaving(false);
    }
  };

  const displayMode = !source || (mode === 'result' && !last) ? 'original' : mode;
  const previewModes = [
    { value: 'original', label: t('background-remover.original'), disabled: !source },
    { value: 'result', label: t('background-remover.result'), disabled: !last },
    { value: 'mask', label: t('background-remover.mask'), disabled: !source },
  ] as const;
  const preview = previewModes.find(item => item.value === displayMode)!;
  // The mask view renders the alpha of the same PNG used for export.
  const previewUrl = displayMode === 'original' || !last ? source?.url : resultUrl;

  return <section className={s.shell} aria-labelledby="tool-heading" data-background-workbench data-ready={ready || undefined}>
    <header className={s.header}>
      <Button variant="secondary" disabled={!ready} onClick={() => document.getElementById(input)?.click()}>
        <FolderOpenIcon size={19} aria-hidden /> {t(source ? 'background-remover.replace' : 'background-remover.open')}
      </Button>
      <div className={s.filename} title={source?.file.name}>
        {source && <><span>{source.file.name}</span><span className={s.headerDimensions}>{source.width} × {source.height} px</span></>}
      </div>
      <Button variant="primary" disabled={!source} loading={saving} onClick={exportPng}>
        <DownloadSimpleIcon size={19} aria-hidden /> {t('background-remover.export')}
      </Button>
    </header>
    {(imageError || exportError) && <InlineAlert tone="danger" announce="assertive" className={s.pageError}>
      {t(imageError ? 'background-remover.error.image' : 'background-remover.error.export')}
    </InlineAlert>}
    <div className={s.body} data-dragging={dragging || undefined}
      onDragEnter={event => { if (isFileDrag(event)) { event.preventDefault(); dragDepth.current += 1; setDragging(true); } }}
      onDragOver={event => { if (isFileDrag(event)) { event.preventDefault(); event.dataTransfer.dropEffect = 'copy'; } }}
      onDragLeave={() => { dragDepth.current = Math.max(0, dragDepth.current - 1); if (!dragDepth.current) setDragging(false); }}
      onDrop={event => {
        if (!isFileDrag(event)) return;
        event.preventDefault();
        dragDepth.current = 0;
        setDragging(false);
        void receive(Array.from(event.dataTransfer.files));
      }}>
      <div className={s.previewBar}>
        <SegmentedControl label={t('background-remover.preview')} value={displayMode} items={previewModes} onValueChange={setMode} />
      </div>
      <RemovalCanvas key={source?.id ?? 0} t={t} locale={locale} image={source} url={previewUrl} mode={displayMode} label={preview.label}
        intake={<FileDropzone id={input} label={t('background-remover.drop')} hint={t('background-remover.paste')} accent="lavender" accept={accept} disabled={!ready}
          issueMessages={{ type: t('general.unsupportedFileType'), size: t('general.fileIsTooLarge'), count: t('general.tooManyFiles') }}
          onFilesReceived={receive} />}
        overlay={busy && <ProcessingNotice t={t} locale={locale} state={state} retained={!!last} onCancel={() => removal.cancel()} />} />
      <RemovalControls t={t} locale={locale} state={state} device={device} busy={busy || !ready} canRun={!!source && !opening}
        retained={!!last && displayMode !== 'original'} onModel={chooseModel} onBackend={chooseBackend} onRun={() => {
          if (source) removal.run(source.file);
        }} />
      <footer className={s.status}>
        <span className={s.privacy}><LockSimpleIcon size={15} aria-hidden /> {t('background-remover.private')}</span>
        <span className={s.statusDimensions}>{source ? `${source.width} × ${source.height} px` : ''}</span>
        <span role="status" data-removal-phase={state.phase}>{opening ? t('background-remover.decoding') : t(phaseLabels[state.phase])}</span>
      </footer>
    </div>
  </section>;
}
