import { useImagePaste } from '../image/use-image-paste';
import { FirstFrame } from '../image/IntakeNotice';
import { imageAccept as accept } from '../image/formats';
import { useEffect, useRef, useState } from 'react';
import { ArrowsLeftRightIcon, TrashIcon } from '@phosphor-icons/react';
import { translator } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { FileDropzone } from '../../ui/FileDropzone';
import { InlineAlert } from '../../ui/InlineAlert';
import { SegmentedControl } from '../../ui/SegmentedControl';
import type { ToolProps } from '../types';
import { LocalError } from '../general/bounds';
import { saveBlob } from '../general/ui';
import { useJob } from '../general/use-job';
import { validFilenameLabel } from '../file-naming';
import { CanvasToolButton } from '../image/CanvasToolButton';
import { decodeChecked, readImageSource } from '../image/browser-codec';
import { ImageResources } from '../image/resources';
import { extension, failureCode, type ImageSource } from '../image/types';
import { parseDimension } from '../image-resize-crop/geometry';
import { AvatarCanvas } from './AvatarCanvas';
import { AvatarPack } from './AvatarPack';
import { AvatarSettings, formatNames } from './AvatarSettings';
import type { AvatarPlatform } from './platform-sizes';
import {
  avatarFilename, avatarLimits, constrainFraming, orientFraming, encodeAvatar, exportAvatarPack, initialFraming, initialStyle, maxAvatarSize,
  type AvatarShape, type Framing,
} from './avatar';
import s from './AvatarCropper.module.scss';

type Loaded = ImageSource & { bitmap: ImageBitmap };
const errors = { heif: 'image.heif', readError: 'avatar-cropper.readError', singleSource: 'avatar-cropper.singleSource',
  animated: 'avatar-cropper.animated', sourceLimit: 'avatar-cropper.sourceLimit' } as const;

export default function AvatarCropper({ locale }: ToolProps) {
  const t = translator(locale);
  const [resources] = useState(() => new ImageResources());
  const [mode, setMode] = useState<'quick' | 'advanced'>('quick');
  const [{ framing }, setFrames] = useState<{framing: Framing; other?: Framing}>({ framing: initialFraming });
  const [style, setStyle] = useState(initialStyle);
  const [{ size, platform }, setSize] = useState<{ size: number; platform?: AvatarPlatform }>({ size: 512 });
  const [sizeDraft, setSizeDraft] = useState<string>();
  const [filename, setFilename] = useState('');
  const [source, setSource] = useState<Loaded>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<keyof typeof errors>();
  const replacing = useRef<HTMLInputElement>(null);
  const owner = useRef<{ request: number; image?: Loaded }>({ request: 0 });
  const job = useJob<void>(locale);

  const selectFiles = async (files: readonly File[]) => {
    if (!files.length) return;
    if (files.length !== 1) { setError('singleSource'); return; }
    const load = owner.current;
    const request = ++load.request;
    job.invalidate();
    setError(undefined);
    setLoading(true);
    try {
      const image = await readImageSource(files[0], avatarLimits);
      if (request !== load.request) return;
      const bitmap = await decodeChecked(image.blob, image.info, resources, avatarLimits);
      if (request !== load.request) { resources.close(bitmap); return; }
      if (load.image) resources.close(load.image.bitmap);
      load.image = { ...image, bitmap };
      setSource(load.image);
      setFrames(({framing}) => ({framing: { ...initialFraming, composition: framing.composition }}));
    } catch (failure) {
      if (request !== load.request) return;
      const code = failureCode(failure);
      setError(code === 'heif' ? 'heif' : code === 'animated' ? 'animated' : code === 'bytes' || code === 'dimensions' ? 'sourceLimit' : 'readError');
    } finally {
      if (request === load.request) setLoading(false);
    }
  };

  useEffect(() => {
    const load = owner.current;
    return () => {
      load.request++;
      if (load.image) resources.close(load.image.bitmap);
      load.image = undefined;
    };
  }, [resources]);

  const remove = () => {
    const load = owner.current;
    load.request++;
    if (load.image) resources.close(load.image.bitmap);
    load.image = undefined;
    job.invalidate();
    setLoading(false);
    setSource(undefined);
    setError(undefined);
  };

  const advanced = mode === 'advanced';
  const invalidSize = advanced && sizeDraft !== undefined && sizeDraft !== String(size);
  const chooseSize = (size: number, platform?: AvatarPlatform) => { setSize({ size, platform }); setSizeDraft(undefined); };
  const updateFraming = (update: (current: Framing) => Framing) => {
    if (!source) return;
    setFrames(({framing, other}) => {
      const next = update(framing);
      if (next.composition !== framing.composition) {
        const { x, y, scale } = other ?? initialFraming;
        return { framing: constrainFraming(source, orientFraming(other ?? next, { ...next, x, y, scale })), other: framing };
      }
      return { framing: constrainFraming(source, next), other };
    });
  };
  const editSize = (text: string) => {
    setSizeDraft(text);
    try {
      const value = parseDimension(text.trim());
      if (value <= maxAvatarSize) chooseSize(value);
    } catch {
      // Keep incomplete text editable. The last valid size remains available to Quick.
    }
  };
  const validName = validFilenameLabel(filename);
  const downloadName = validName && filename ? `${filename.normalize('NFC')}.${extension[style.format]}`
    : avatarFilename('avatar', style.shape, size, style.format);
  const exportOne = () => {
    if (!source || invalidSize || (advanced && !validName)) return;
    void job.run(async signal => {
      try {
        const blob = await encodeAvatar(source.bitmap, framing, style, size, resources, signal);
        if (!signal.aborted) saveBlob(blob, downloadName);
      } catch (error) {
        const code = failureCode(error);
        if (code === 'avifBudget' || code === 'avifLoad' || code === 'avifTimeout') throw new LocalError(`image.${code}`);
        throw new LocalError('avatar-cropper.exportError');
      }
    });
  };
  const exportPack = (selectedShapes: readonly AvatarShape[], sizes: readonly number[]) => {
    if (!source) return;
    void job.run(async signal => {
      try {
        const result = await exportAvatarPack({
          source: source.bitmap, sourceName: source.file.name, framing, style, selectedShapes, sizes, resources, signal,
        });
        if (!signal.aborted) saveBlob(result.blob, result.name);
      } catch (error) {
        const code = failureCode(error);
        if (code === 'avifBudget' || code === 'avifLoad' || code === 'avifTimeout') throw new LocalError(`image.${code}`);
        throw new LocalError('avatar-cropper.packError');
      }
    });
  };

  useImagePaste(job.busy ? undefined : selectFiles);
  return <section className={s.shell} data-avatar-cropper aria-labelledby="tool-heading"
    onDragOver={event => { if (event.dataTransfer.types.includes('Files')) event.preventDefault(); }}
    onDrop={event => {
      if (!event.dataTransfer.files.length) return;
      event.preventDefault();
      void selectFiles(Array.from(event.dataTransfer.files));
    }}>
    <header className={s.header}>
      <div className={s.file}>
        {source && <>
          <strong title={source.file.name}>{source.file.name}</strong>
          <small>{source.width} × {source.height} px</small>
          <CanvasToolButton label={t('avatar-cropper.replace')} icon={ArrowsLeftRightIcon} onClick={() => replacing.current?.click()} />
          <CanvasToolButton label={t('avatar-cropper.remove')} icon={TrashIcon} onClick={remove} />
          <input hidden ref={replacing} type="file" accept={accept} aria-label={t('avatar-cropper.replace')}
            onChange={event => {
              void selectFiles(Array.from(event.target.files ?? []));
              event.target.value = '';
            }} />
        </>}
      </div>
      <SegmentedControl label={t('avatar-cropper.mode')} value={mode} density="compact"
        items={[
          { value: 'quick', label: t('avatar-cropper.quick') }, { value: 'advanced', label: t('avatar-cropper.advanced') },
        ]} onValueChange={setMode} />
    </header>
    {loading && <p className={s.loading} role="status">{t('avatar-cropper.loading')}</p>}
    <FirstFrame locale={locale} active={!!source?.info.firstFrame} />
    {error && <InlineAlert tone="danger" announce="polite">{t(errors[error])}</InlineAlert>}
    {source ? <div className={s.content}>
      <AvatarCanvas source={source.bitmap} framing={framing} update={updateFraming} settings={style} t={t} />
      <div className={s.inspector}>
        <AvatarSettings advanced={advanced} style={style} changeStyle={patch => setStyle(current => ({ ...current, ...patch }))}
          framing={framing} changeFraming={patch => updateFraming(current => orientFraming(current, { ...current, ...patch }))}
          size={size} platform={platform} sizeDraft={sizeDraft} invalidSize={invalidSize} chooseSize={chooseSize} editSize={editSize}
          filename={filename} setFilename={setFilename} t={t} />
        <section className={s.section} aria-label={t('avatar-cropper.export')}>
          <p className={s.summary}>{downloadName} · {size} × {size} px · {formatNames[style.format]}</p>
          <div className={s.footer}>
            <Button className={s.primary} size="sm" variant="primary" disabled={loading || invalidSize || (advanced && !validName) || job.busy}
              onClick={exportOne}>{t('avatar-cropper.export')}</Button>
            <AvatarPack t={t} disabled={loading || job.busy} download={exportPack} />
          </div>
          {job.busy && <p className={s.loading} role="status">{t('avatar-cropper.exporting')}</p>}
          {job.error && <InlineAlert tone="danger" announce="polite">{job.error}</InlineAlert>}
        </section>
      </div>
    </div> : <FileDropzone label={t('avatar-cropper.choose')} hint={t('avatar-cropper.intake')} accept={accept}
      issueMessages={{ type: t('avatar-cropper.readError'), count: t('avatar-cropper.singleSource'),
        size: t('avatar-cropper.sourceLimit') }}
      onFilesReceived={files => void selectFiles(files)} />}
  </section>;
}
