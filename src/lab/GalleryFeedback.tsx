import { useRef, useState } from 'react';
import { FolderOpenIcon } from '@phosphor-icons/react';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/EmptyState';
import { InlineAlert } from '../ui/InlineAlert';
import { Meter } from '../ui/Meter';
import { Progress } from '../ui/Progress';
import { Skeleton } from '../ui/Skeleton';
import { SliderField } from '../ui/SliderField';
import { Spinner } from '../ui/Spinner';
import { GalleryExample, type GalleryContext } from './GalleryExample';
import s from './GalleryFeedback.module.scss';

const copy = {
  en: {
    measured: 'Export progress',
    adjust: 'Adjust export progress',
    indeterminate: 'Preparing the file',
    storage: 'Storage usage',
    adjustStorage: 'Adjust storage usage',
    pause: 'Pause animation',
    resume: 'Resume animation',
    loading: 'Preparing preview…',
    empty: 'No files yet',
    emptyDescription: 'Choose a file to preview its name.',
    choose: 'Choose a file',
    clear: 'Clear selection',
    info: 'Your files are processed in this browser.',
    positive: 'Your changes are saved.',
    warning: 'Some files were skipped.',
    danger: 'Unsupported file format.',
    toggleWarning: 'Toggle warning',
  },
  zh: {
    measured: '导出进度',
    adjust: '调整导出进度',
    indeterminate: '正在准备文件',
    storage: '存储用量',
    adjustStorage: '调整存储用量',
    pause: '暂停动画',
    resume: '恢复动画',
    loading: '正在准备预览…',
    empty: '尚未选择文件',
    emptyDescription: '选择一个文件以预览文件名。',
    choose: '选择文件',
    clear: '清除选择',
    info: '文件在当前浏览器内处理。',
    positive: '更改已保存。',
    warning: '部分文件已跳过。',
    danger: '不支持此文件格式。',
    toggleWarning: '切换警告提示',
  },
} as const;

function ProcessingExample(props: GalleryContext) {
  const { locale, t } = props;
  const zh = locale === 'zh';
  const [stage, setStage] = useState<'reading' | 'processing' | 'complete' | 'cancelled'>('reading');
  const measured = stage === 'reading';
  const active = measured || stage === 'processing';
  const reading = zh ? '正在读取资源' : 'Reading resources';
  const cancelled = zh ? '已取消' : 'Cancelled';
  const [progress, setProgress] = useState(60);
  return <GalleryExample {...props} title={zh ? '阶段式处理反馈' : 'Staged Processing Feedback'}
    source={['src/ui/Progress.tsx', 'src/tools/background-remover/RemovalControls.tsx']}
    consumers={[[t.galleryBackgroundRemover, 'background-remover']]}
    snippet={'<Progress label={stageLabel} value={measured ? percent : undefined} />\n<Button onClick={cancel}>Cancel</Button>'}>
    {active ? <Progress label={measured ? reading : t.running} value={measured ? progress : undefined} locale={locale} />
      : <p role="status">{stage === 'complete' ? t.done : cancelled}</p>}
    {measured && <SliderField label={zh ? '示例读取进度' : 'Sample read progress'} value={progress} unit="%" onValueChange={setProgress} />}
    <div className={s.processingActions}>
      <Button onClick={() => setStage(measured ? 'processing' : active ? 'complete' : 'reading')}>
        {active ? t.advance : (zh ? '重新开始' : 'Restart')}
      </Button>
      {active && <Button variant="ghost" onClick={() => setStage('cancelled')}>{t.cancel}</Button>}
    </div>
  </GalleryExample>;
}

export function GalleryFeedback(props: GalleryContext) {
  const { locale, t } = props;
  const c = copy[locale === 'zh' ? 'zh' : 'en'];
  const [progress, setProgress] = useState(60);
  const [storage, setStorage] = useState(82);
  const [paused, setPaused] = useState(false);
  const [name, setName] = useState('');
  const [warning, setWarning] = useState(true);
  const picker = useRef<HTMLInputElement>(null);
  const tone = storage < 50 ? 'positive' : storage < 75 ? 'normal' : storage < 90 ? 'warning' : 'danger';

  return (
    <>
      <GalleryExample {...props} title="Progress" source={['src/ui/Progress.tsx', 'src/ui/FileTaskList.tsx']}
        consumers={[[t.galleryImageConverter, 'image-converter']]}
        snippet={'<Progress label="Export progress" value={measuredPercent} />\n<Progress label="Preparing the file" />'}>
        <Progress label={c.measured} value={progress} locale={locale} />
        <SliderField label={c.adjust} value={progress} onValueChange={setProgress} />
        <Progress label={c.indeterminate} locale={locale} />
      </GalleryExample>
      <ProcessingExample {...props} />
      <GalleryExample {...props} title="Meter" source={['src/ui/Meter.tsx']}
        consumers={[]} snippet={'<Meter label="Storage usage" value={usedPercent} tone="warning" />'}>
        <Meter label={c.storage} value={storage} tone={tone} locale={locale} />
        <SliderField label={c.adjustStorage} value={storage} onValueChange={setStorage} />
      </GalleryExample>
      <GalleryExample {...props} title="Skeleton" source={['src/ui/Skeleton.tsx']} consumers={[]}
        snippet={'<div aria-busy={loading}>\n  <Skeleton className={styles.title} />\n  <Skeleton shape="rect" className={styles.preview} />\n</div>'}>
        <div className={s.preview} aria-busy="true" aria-label={c.loading}>
          <div className={s.previewHeader}>
            <Skeleton shape="circle" className={s.avatar} paused={paused} />
            <div className={s.previewText}>
              <Skeleton className={s.title} paused={paused} />
              <Skeleton className={s.shortLine} paused={paused} />
            </div>
          </div>
          <Skeleton shape="rect" className={s.previewSurface} paused={paused} />
          <Skeleton className={s.longLine} paused={paused} />
        </div>
      </GalleryExample>
      <GalleryExample {...props} title="Spinner" source={['src/ui/Spinner.tsx', 'src/ui/Button.tsx']}
        consumers={[[t.galleryImageConverter, 'image-converter'], [t.galleryZipManager, 'zip-manager']]}
        snippet={'<Spinner label="Preparing preview" />\n<Spinner size="compact" />'}>
        <div className={s.spinnerStage}>
          <Spinner label={c.loading} paused={paused} />
          <p aria-hidden="true">{c.loading}</p>
        </div>
        <Button size="sm" onClick={() => setPaused(value => !value)}>
          {paused ? c.resume : c.pause}
        </Button>
      </GalleryExample>
      <GalleryExample {...props} title="Empty State" source={['src/ui/EmptyState.tsx']} consumers={[]}
        snippet={'<EmptyState title="No files yet" icon={<FolderOpenIcon />} action={chooseButton} />'}>
        <input ref={picker} type="file" hidden onChange={event => {
          setName(event.currentTarget.files?.item(0)?.name ?? '');
          event.currentTarget.value = '';
        }} />
        {name ? (
          <EmptyState title={<span role="status">{name}</span>} density="compact"
            action={<Button size="sm" onClick={() => setName('')}>{c.clear}</Button>} />
        ) : (
          <EmptyState title={c.empty} description={c.emptyDescription} icon={<FolderOpenIcon size={30} />}
            action={<Button size="sm" onClick={() => picker.current?.click()}>{c.choose}</Button>} />
        )}
      </GalleryExample>
      <GalleryExample {...props} title="Inline Alert" source={['src/ui/InlineAlert.tsx']} consumers={[]}
        snippet={'<InlineAlert tone="warning">Some files were skipped.</InlineAlert>'}>
        <InlineAlert tone="info">{c.info}</InlineAlert>
        <InlineAlert tone="positive">{c.positive}</InlineAlert>
        {warning && <InlineAlert tone="warning" announce="polite">{c.warning}</InlineAlert>}
        <InlineAlert tone="danger">{c.danger}</InlineAlert>
        <Button size="sm" onClick={() => setWarning(value => !value)} aria-pressed={warning}>{c.toggleWarning}</Button>
      </GalleryExample>
    </>
  );
}
