import { lazy, Suspense, useEffect, useId, useRef, useState } from 'react';
import { translate } from '../i18n/runtime';
import { Button } from '../ui/Button';
import { FileDropzone } from '../ui/FileDropzone';
import { FilePreviewDialog } from '../ui/FilePreviewDialog';
import { FileTaskList, type FileTaskItem } from '../ui/FileTaskList';
import { GalleryExample, type GalleryContext } from './GalleryExample';
import type { LabMessages } from './messages';
import s from './UILab.module.scss';

const CreativeAssetPicker = lazy(() => import('../ui/creative-assets/CreativeAssetPicker'));

function CreativeIntake(props: GalleryContext) {
  const { t, locale } = props;
  const [open, setOpen] = useState<boolean>();
  const [name, setName] = useState('');
  const [currentId, setCurrentId] = useState<string>();
  const trigger = useRef<HTMLButtonElement>(null);
  const importFile = (file: File) => {
    setCurrentId(undefined);
    setName(file.name);
  };
  return <GalleryExample {...props} title="CreativeAssetPicker"
    source={['src/ui/creative-assets/CreativeAssetPicker.tsx', 'src/ui/FileDropzone.tsx', 'src/assets/creative/catalog.json']}
    consumers={[[t.galleryBackgroundRemover, 'background-remover'], [t.galleryQrGenerator, 'qr-code-generator'], [t.galleryCodeImage, 'code-image-generator']]}
    snippet={'<FileDropzone appearance="condensed" accept="image/*" onFilesSelected={addFiles} />\n<CreativeAssetPicker locale={locale} target="canvas" open={open} onOpenChange={setOpen}\n  onSelect={selectAsset} onImport={importFile} finalFocus={() => trigger.current} />'}>
    <FileDropzone label={translate(locale, 'ui-creative-assets.importLocalImage')} appearance="condensed" accept="image/*"
      issueMessages={{ type: t.galleryFileType, size: t.galleryFileSize, count: t.fileCountIssue }}
      onFilesSelected={([file]) => importFile(file)} />
    <div><Button ref={trigger} aria-haspopup="dialog" onClick={() => setOpen(true)}>
      {translate(locale, 'ui-creative-assets.builtInAssets')}
    </Button></div>
    {name && <p className={s.sampleLabel} role="status">{name}</p>}
    {open !== undefined && <Suspense fallback={null}>
      <CreativeAssetPicker open={open} onOpenChange={setOpen} locale={locale} target="canvas" accept="image/*"
        finalFocus={() => trigger.current} currentId={currentId} onImport={importFile}
        onSelect={asset => {
          setCurrentId(asset.id);
          setName(translate(locale, `ui-creative-assets.title.${asset.id}`));
        }} />
    </Suspense>}
  </GalleryExample>;
}

type DemoTask = {
  id: string;
  file: File;
  status: 'queued' | 'processing' | 'ready' | 'error';
  progress?: number;
  href?: string;
};

function FileContents({ file, t }: { file: File; t: LabMessages }) {
  const [contents, setContents] = useState<string | null>(null);
  const [readError, setReadError] = useState(false);
  useEffect(() => {
    let current = true;
    void file.text().then(
      value => { if (current) setContents(value); },
      () => { if (current) setReadError(true); },
    );
    return () => { current = false; };
  }, [file]);
  if (readError) return <p role="alert">{t.galleryReadError}</p>;
  if (contents === null) return <p role="status">{t.running}</p>;
  return <pre className={s.fileContents}>{contents || t.galleryEmptyFile}</pre>;
}

export default function GalleryFiles(props: GalleryContext) {
  const { t } = props;
  const regionId = useId();
  const sequence = useRef(0);
  const urls = useRef(new Map<string, string>());
  const [tasks, setTasks] = useState<DemoTask[]>([]);
  const [preview, setPreview] = useState<DemoTask | null>(null);
  const previousTrigger = useRef<{ id: string; title: string } | null>(null);
  useEffect(() => {
    const active = urls.current;
    return () => {
      for (const href of active.values()) URL.revokeObjectURL(href);
      active.clear();
    };
  }, []);

  function add(files: File[]) {
    const added = files.map<DemoTask>(file => ({ id: String(++sequence.current), file, status: 'queued' }));
    setTasks(current => [...current, ...added]);
  }

  function remove(task: DemoTask) {
    if (task.href) {
      URL.revokeObjectURL(task.href);
      urls.current.delete(task.id);
    }
    setTasks(current => current.filter(entry => entry.id !== task.id));
  }

  function advance() {
    setTasks(tasks.map(task => {
      if (task.status === 'queued') return { ...task, status: 'processing' };
      if (task.status !== 'processing') return task;
      if (task.progress === undefined) return { ...task, progress: 0.5 };
      const href = URL.createObjectURL(task.file);
      urls.current.set(task.id, href);
      return { ...task, status: 'ready', href };
    }));
  }

  const statusLabels = { queued: t.waiting, processing: t.running, ready: t.done, error: t.errorToast };
  const hasPending = tasks.some(task => task.status === 'queued' || task.status === 'processing');
  const items: FileTaskItem[] = tasks.map(task => {
    const actionId = `${regionId}-preview-${task.id}`;
    return {
      id: task.id,
      name: task.file.name,
      status: task.status,
      statusLabel: statusLabels[task.status],
      progress: task.progress,
      metadata: `${task.file.size} B`,
      error: task.status === 'error' ? t.galleryDemoError : undefined,
      actions: [
        ...(task.status === 'ready' ? [
          {
            kind: 'preview' as const, id: actionId, label: `${t.galleryOpenPreview} · ${task.file.name}`,
            onClick: () => { previousTrigger.current = { id: actionId, title: task.file.name }; setPreview(task); },
          },
          { kind: 'download' as const, label: `${t.galleryDownload} · ${task.file.name}`, href: task.href, download: task.file.name },
        ] : []),
        ...(task.status === 'error' ? [{
          kind: 'retry' as const, label: `${t.galleryRetry} · ${task.file.name}`,
          onClick: () => setTasks(current => current.map(entry => entry.id === task.id
            ? { ...entry, status: 'queued', progress: undefined }
            : entry)),
        }] : []),
        { kind: 'remove', label: `${t.remove} · ${task.file.name}`, onClick: () => remove(task) },
      ],
    };
  });

  return (
    <>
      <GalleryExample {...props} wide title="FileDropzone" source={['src/ui/FileDropzone.tsx']}
        consumers={[[t.galleryImageConverter, 'image-converter'], [t.galleryPdfMerge, 'pdf-merge'],
          [t.galleryVideoToAudio, 'video-to-audio'], [t.galleryAudioVideoToText, 'audio-video-to-text']]}
        snippet={'<FileDropzone label="Choose files" accept=".txt" multiple\n  issueMessages={messages} onFilesSelected={addFiles} />'}>
        <FileDropzone label={t.fileChoose} hint={t.galleryFileHint} accept=".txt,text/plain"
          multiple maxFiles={3} maxSizeBytes={64 * 1024}
          issueMessages={{ type: t.galleryFileType, size: t.galleryFileSize, count: t.fileCountIssue }} onFilesSelected={add} />
      </GalleryExample>
      <CreativeIntake {...props} />
      <GalleryExample {...props} wide title="FileTaskList / FilePreviewDialog"
        source={['src/ui/FileTaskList.tsx', 'src/ui/FilePreviewDialog.tsx']}
        consumers={[[t.galleryImageConverter, 'image-converter'], [t.galleryResizeCrop, 'image-resize-crop'],
          [props.locale === 'zh' ? '图片压缩' : 'Image Compressor', 'image-compressor'],
          [props.locale === 'zh' ? '图片元数据' : 'EXIF Metadata', 'exif-metadata'],
          [props.locale === 'zh' ? '文件哈希' : 'File Hash', 'file-hash'], [t.galleryVideoToAudio, 'video-to-audio']]}
        snippet={'<FileTaskList label="Files" items={items} />\n<FilePreviewDialog open={!!file} onOpenChange={close} title={name} labels={labels}>\n  {preview}\n</FilePreviewDialog>'}>
        <p className={s.description}>{t.galleryTaskHint}</p>
        <div className={s.row}>
          <Button variant="field" onClick={() => add([new File([t.sampleText, '\n'], 'gallery-sample.txt', { type: 'text/plain' })])}>
            {t.add}
          </Button>
          <Button disabled={!hasPending} onClick={advance}>{t.advance}</Button>
          <Button disabled={!hasPending} variant="ghost" onClick={() => setTasks(current => {
            const pending = current.find(task => task.status === 'queued' || task.status === 'processing');
            return current.map(task => task === pending ? { ...task, status: 'error', progress: undefined } : task);
          })}>{t.gallerySimulateError}</Button>
        </div>
        {items.length ? <FileTaskList label={t.fileList} items={items} /> : <p className={s.description}>{t.fileEmpty}</p>}
        <FilePreviewDialog open={preview !== null} onOpenChange={open => { if (!open) setPreview(null); }}
          title={previousTrigger.current?.title ?? t.galleryPreview}
          labels={{ close: t.galleryClosePreview, maximize: t.galleryMaximize, restore: t.galleryRestore }}
          finalFocus={() => previousTrigger.current ? document.getElementById(previousTrigger.current.id) : null}>
          {preview && <FileContents key={preview.id} file={preview.file} t={t} />}
        </FilePreviewDialog>
      </GalleryExample>
    </>
  );
}
