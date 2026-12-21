import { useImagePaste } from '../image/use-image-paste';
import { FirstFrame } from '../image/IntakeNotice';
import { imageHint } from '../image/formats';
import { useEffect, useId, useRef, useState } from 'react';
import type { ToolProps } from '../types';
import WorkbenchShell from '../../workbench/WorkbenchShell';
import form from '../../workbench/form-tool-layout.module.scss';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { FileDropzone } from '../../ui/FileDropzone';
import { Button } from '../../ui/Button';
import { TextField } from '../../ui/TextField';
import { CheckboxField } from '../../ui/CheckboxField';
import { FieldFrame, useField } from '../../ui/Field';
import { SliderField } from '../../ui/SliderField';
import c from '../../ui/controls.module.scss';
import { FileTaskList } from '../../ui/FileTaskList';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { ConverterTaskRow } from './ConverterTaskRow';
import { BatchDownload } from './BatchDownload';
import { converterAccept, sortedFolderFiles } from './intake';
import { mobileImageLimits, resolveImageLimits } from '../image/limits';
import { IconSettings } from './IconControls';
import { conversionFormats as formats, outputs, outputAvailable } from '../image/output';
import { type ImageResult } from '../image/types';
import { createProcessingState, isCustomSettings } from '../processing-state';
import { needsBackground, recommendations, sameSettings, type EncodeSettings } from './presets';
import { ConverterSession, type ConverterView } from './session';
import { getConverterMessages } from './messages';
import imageStyles from '../image/image-workbench.module.scss';
import s from './converter.styles.module.scss';

const bytes = (value: number) => {
  const unit =
    Math.abs(value) >= 1024 ** 2
      ? 'MiB'
      : Math.abs(value) >= 1024
        ? 'KiB'
        : 'B';
  const divisor = unit === 'MiB' ? 1024 ** 2 : unit === 'KiB' ? 1024 : 1;
  return `${(value / divisor).toLocaleString('en-US', { maximumFractionDigits: 1 })} ${unit}`;
};
export default function ImageConverter({ locale }: ToolProps) {
  const [session, setSession] = useState<ConverterSession>();
  const limits = session?.limits ?? mobileImageLimits;
  const t = getConverterMessages(locale, limits);
  const [view, setView] = useState<ConverterView>(() => {
    const processing = createProcessingState<EncodeSettings, ImageResult>(
      recommendations.webp,
    );
    return {
      processing,
      controls: processing,
      checkingCapabilities: true,
      batch: { id: '', time: '' },
      tasks: [],
      label: '',
    };
  });
  const [previewId, setPreviewId] = useState<string>();
  const [confirmClear, setConfirmClear] = useState(false);
  const folderInput = useRef<HTMLInputElement>(null);
  const [folderSupported, setFolderSupported] = useState<boolean>();
  const previousTasks = useRef(false);
  const [qualityDraft, setQualityDraft] = useState<string>();
  const [lastValidBackground, setLastValidBackground] = useState('#FFFFFF');
  const [debug, setDebug] = useState(false);
  const qualityId = useId();
  const formatGroup = useId();
  useEffect(() => {
    if (import.meta.env.DEV)
      setDebug(
        new URLSearchParams(window.location.search).get('debug') === '1',
      );
    const limits = resolveImageLimits({
      mobile: (
        navigator as Navigator & { userAgentData?: { mobile?: boolean } }
      ).userAgentData?.mobile,
      userAgent: navigator.userAgent,
      coarsePointer: window.matchMedia('(pointer: coarse)').matches,
    });
    const current = new ConverterSession(setView, undefined, limits);
    setSession(current);
    current.start();
    return () => current.dispose();
  }, []);
  const state = view.controls,
    settings = state.settings;
  const windows = settings.format === 'bmp' || settings.format === 'ico';
  const matte = needsBackground(settings);
  const update = (patch: Partial<EncodeSettings>) => session?.settings({ ...settings, ...patch });
  const hasTasks = view.tasks.length > 0;
  const name = session?.filename() ?? { name: '', error: false };
  useEffect(() => {
    setFolderSupported('webkitdirectory' in document.createElement('input'));
  }, []);
  useEffect(() => {
    if (
      (previewId && !view.tasks.some((task) => task.id === previewId)) ||
      (previousTasks.current && !hasTasks)
    ) {
      setPreviewId(undefined);
      document.getElementById('converter-source-button')?.focus();
    }
    previousTasks.current = hasTasks;
  }, [view.tasks, previewId, hasTasks]);
  const qualityText = qualityDraft ?? String(settings.quality ?? '');
  const qualityInvalid =
    outputs[settings.format].quality &&
    (!/^\d+$/.test(qualityText) ||
      !Number.isInteger(Number(qualityText)) ||
      Number(qualityText) < 1 ||
      Number(qualityText) > 100);
  const backgroundInvalid =
    matte &&
    !/^#[0-9a-f]{6}$/i.test(settings.jpegBackground);
  useEffect(() => {
    if (
      matte &&
      /^#[0-9a-f]{6}$/i.test(settings.jpegBackground)
    )
      setLastValidBackground(settings.jpegBackground);
  }, [matte, settings.jpegBackground]);
  const backgroundField = {
    label: windows ? t.matte : t.background,
    error: backgroundInvalid ? t.backgroundError : undefined,
  };
  const backgroundIds = useField(backgroundField);
  const canProcess =
    !view.checkingCapabilities &&
    outputAvailable(view.capabilities, settings.format) &&
    !qualityInvalid &&
    state.validSettings;
  const pending = view.tasks.some((task) =>
    ['validating', 'queued', 'stale'].includes(task.status),
  );
  const blocked = qualityInvalid
    ? t.qualityError
    : backgroundInvalid
      ? t.backgroundError
      : undefined;
  const rejected = view.intake
    ? Object.entries(view.intake.rejected).filter(([, count]) => count > 0)
    : [];
  const labels = {
    parameters: t.settings,
    close: '',
    showParameters: '',
    hideParameters: '',
    showTools: '',
    hideTools: '',
    main: t.settings,
    toolbar: '',
  };
  useImagePaste(session ? files => session.add(files) : undefined, converterAccept);
  return (
    <WorkbenchShell mode="form" formWidth="wide" labels={labels}>
      <div
        data-image-converter
        data-form-layout={hasTasks ? 'split' : 'stack'}
        className={[form.container, hasTasks && form.columns, hasTasks && form.split].filter(Boolean).join(' ')}
      >
        <section
          data-converter-part="file"
          aria-label={t.file}
          className={[form.fileWorkspace, hasTasks && form.leading].filter(Boolean).join(' ')}
        >
          <div className={[form.fileIntake, hasTasks && form.compactIntake].filter(Boolean).join(' ')}>
            <FirstFrame locale={locale} active={view.tasks.some(item => !!item.source?.info.firstFrame)} />
            <FileDropzone
              id="converter-source"
              appearance={hasTasks ? 'compact' : 'expanded'}
              label={hasTasks ? t.addImages : t.pick}
              hint={!hasTasks ? `${imageHint} / ICO · ${t.local}` : undefined}
              multiple
              accept={converterAccept}
              disabled={!session}
              issueMessages={{
                type: t.disabledType,
                size: t.disabledSize,
                count: t.disabledCount,
              }}
              onFilesReceived={(files) => session?.add(files)}
            />
            <input
              ref={(node) => {
                folderInput.current = node;
                node?.setAttribute('webkitdirectory', '');
              }}
              id="converter-folder"
              type="file"
              multiple
              hidden
              aria-label={t.addFolder}
              onChange={(event) => {
                const input = event.currentTarget;
                try {
                  if (input.files?.length)
                    session?.add(sortedFolderFiles(Array.from(input.files)));
                } finally {
                  input.value = '';
                }
              }}
            />
            <Button
              className={imageStyles.supportAction}
              disabled={!session || folderSupported === false}
              aria-describedby={
                folderSupported === false ? 'converter-folder-hint' : undefined
              }
              onClick={() => folderInput.current?.click()}
            >
              {t.addFolder}
            </Button>
          </div>
          {folderSupported === false && (
            <p id="converter-folder-hint" className={imageStyles.note}>
              {t.folderUnavailable}
            </p>
          )}
          <details className={imageStyles.help}>
            <summary>{t.fileDetails}</summary>
            <p className={imageStyles.note}>{t.budget}</p>
            <p className={imageStyles.note}>{t.limitations}</p>
          </details>
          {rejected.length > 0 && (
            <p role="status" className={imageStyles.note}>
              {t.intakeAccepted} {view.intake!.accepted} · {t.intakeSkipped}{' '}
              {rejected
                .map(
                  ([reason, count]) =>
                    `${t.intakeReasons[reason as keyof typeof t.intakeReasons]} × ${count}`,
                )
                .join('；')}
            </p>
          )}
          <div className={s.listActions}>
            {hasTasks && (
              <span className={imageStyles.note}>
                {view.tasks.length}/{limits.files} ·{' '}
                {bytes(
                  view.tasks.reduce((total, task) => total + task.file.size, 0),
                )}
                /{bytes(limits.totalBytes)}
              </span>
            )}
            <ConfirmDialog
              open={confirmClear}
              onOpenChange={setConfirmClear}
              title={t.clear}
              description={t.clearDescription}
              confirmLabel={t.clearConfirm}
              cancelLabel={t.cancel}
              danger
              trigger={
                <Button variant="ghost" disabled={!hasTasks}>
                  {t.clear}
                </Button>
              }
              onConfirm={() => {
                setPreviewId(undefined);
                session?.remove();
              }}
            />
          </div>
        </section>
        <section
          data-converter-part="settings"
          aria-labelledby="converter-settings"
          className={[form.settingsPanel, hasTasks && form.aside].filter(Boolean).join(' ')}
        >
          <div className={form.settingsHeader}>
            <h2 id="converter-settings" className={form.settingsTitle}>
              {t.settings}
            </h2>
            <SegmentedControl
              label={t.modes}
              value={state.mode}
              items={[
                { value: 'quick', label: t.quick },
                { value: 'advanced', label: t.advanced },
              ]}
              disabled={view.checkingCapabilities}
              onValueChange={(mode) => {
                setQualityDraft(undefined);
                session?.mode(mode);
              }}
            />
          </div>
          <fieldset className={imageStyles.group}>
            <legend className={imageStyles.legend}>{t.formats}</legend>
            <div className={imageStyles.choices}>
              {formats.map((format) => {
                const disabled =
                  view.checkingCapabilities ||
                  !outputAvailable(view.capabilities, format);
                return (
                  <label
                    key={format}
                    title={
                      disabled && !view.checkingCapabilities
                        ? format === 'avif' ? t.errors.avifDevice : t.unavailable
                        : undefined
                    }
                    className={[
                      imageStyles.choice,
                      settings.format === format && !disabled && imageStyles.chosen,
                      disabled && imageStyles.disabled,
                    ].filter(Boolean).join(' ')}
                  >
                    <input
                      type="radio"
                      name={formatGroup}
                      value={format}
                      checked={settings.format === format}
                      disabled={disabled}
                      onChange={() => {
                        setQualityDraft(undefined);
                        session?.format(format);
                      }}
                      aria-description={
                        disabled && !view.checkingCapabilities
                          ? format === 'avif' ? t.errors.avifDevice : t.unavailable
                          : undefined
                      }
                      className={imageStyles.radio}
                    />
                    <span className={imageStyles.choiceLabel}>
                      {format.toUpperCase()}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
          {!view.checkingCapabilities &&
            (view.capabilityError ||
              !formats.some(
                (format) => outputAvailable(view.capabilities, format),
              )) && (
              <>
                <p role="alert" className={imageStyles.error}>
                  {view.capabilityError
                    ? t.errors[view.capabilityError]
                    : t.none}
                </p>
                <Button onClick={() => session?.retryCapabilities()}>
                  {t.retryCapability}
                </Button>
              </>
            )}
          {state.mode === 'advanced' && (
            <>
              {outputs[settings.format].quality && (
                <div>
                  <SliderField
                    id={qualityId}
                    accent="lavender"
                    label={t.quality}
                    value={
                      Number.isFinite(settings.quality)
                        ? Math.max(1, Math.min(100, settings.quality!))
                        : 85
                    }
                    min={1}
                    max={100}
                    step={1}
                    disabled={view.checkingCapabilities}
                    error={qualityInvalid ? t.qualityError : undefined}
                    onValueChange={(quality) => {
                      setQualityDraft(undefined);
                      session?.settings({ ...settings, quality });
                    }}
                    valueControl={
                      <input
                        aria-label={t.precise}
                        aria-invalid={qualityInvalid || undefined}
                        aria-describedby={`${qualityId}-scale${qualityInvalid ? ` ${qualityId}-error` : ''}`}
                        inputMode="numeric"
                        disabled={view.checkingCapabilities}
                        value={qualityText}
                        className={`${c.input} ${s.qualityInput}`}
                        onChange={(event) => {
                          const text = event.target.value;
                          setQualityDraft(text);
                          const quality = Number(text);
                          if (
                            /^\d+$/.test(text) &&
                            Number.isInteger(quality) &&
                            quality >= 1 &&
                            quality <= 100
                          )
                            session?.settings({ ...settings, quality });
                        }}
                      />
                    }
                  />
                  <div
                    id={`${qualityId}-scale`}
                    className={s.qualityScale}
                  >
                    <span>{t.smallerFile}</span>
                    <span>{t.higherQuality}</span>
                  </div>
                </div>
              )}
              {settings.format === 'avif' && (
                <CheckboxField
                  label={t.avif444}
                  hint={t.avif444Hint}
                  checked={!!settings.avif444}
                  disabled={view.checkingCapabilities}
                  onCheckedChange={(avif444) => session?.settings({ ...settings, avif444 })}
                />
              )}
              {settings.format === 'ico' && <IconSettings settings={settings} t={t} update={update} />}
              {windows && <CheckboxField
                label={settings.format === 'ico' ? t.transparent : '32-bit BGRA · ' + t.transparent}
                checked={!!settings.transparent}
                onCheckedChange={transparent => update({ transparent })}
              />}
              {windows && matte && <div className={s.options}>
                <Button size="sm" onClick={() => update({ jpegBackground: '#FFFFFF' })}>{t.white}</Button>
                <Button size="sm" onClick={() => update({ jpegBackground: '#000000' })}>{t.black}</Button>
              </div>}
              {matte && (
                <FieldFrame {...backgroundField} ids={backgroundIds}>
                  <div className={imageStyles.backgroundControl}>
                    <input
                      id={backgroundIds.id}
                      disabled={view.checkingCapabilities}
                      value={settings.jpegBackground}
                      maxLength={7}
                      aria-invalid={backgroundInvalid || undefined}
                      aria-describedby={backgroundIds.describedBy}
                      className={c.input}
                      onChange={(event) =>
                        session?.settings({
                          ...settings,
                          jpegBackground: event.target.value,
                        })
                      }
                    />
                    <input
                      type="color"
                      disabled={view.checkingCapabilities}
                      aria-label={windows ? t.matte : t.pickBackground}
                      value={
                        backgroundInvalid
                          ? lastValidBackground
                          : settings.jpegBackground
                      }
                      className={`${c.input} ${s.colorPicker}`}
                      onChange={(event) =>
                        session?.settings({
                          ...settings,
                          jpegBackground: event.target.value,
                        })
                      }
                    />
                  </div>
                </FieldFrame>
              )}
              {!windows && <CheckboxField
                label={t.preserveAuthorship}
                hint={settings.format === 'avif' ? t.authorshipUnavailable : t.authorshipHint}
                checked={!!settings.preserveAuthorship}
                disabled={view.checkingCapabilities || settings.format === 'avif'}
                onCheckedChange={(preserveAuthorship) => session?.settings({ ...settings, preserveAuthorship })}
              />}
              <TextField
                label={t.filename}
                value={view.label}
                maxLength={80}
                hint={
                  !name.error ? `${t.filenameExample} ${name.name}` : undefined
                }
                error={name.error ? t.filenameError : undefined}
                onChange={(value) => session?.label(value)}
              />
            </>
          )}
          {(state.mode === 'advanced' ||
            isCustomSettings(state, sameSettings)) && (
            <Button
              onClick={() => {
                setQualityDraft(undefined);
                session?.restore();
              }}
              disabled={view.checkingCapabilities}
            >
              {t.restore}
            </Button>
          )}
          {hasTasks && (state.mode === 'advanced' || pending) && (
            <Button
              variant="primary"
              className={imageStyles.supportAction}
              disabled={!canProcess || !pending}
              onClick={() => session?.generateAll()}
            >
              {t.generateAll}
            </Button>
          )}
          {session && (
            <BatchDownload
              session={session}
              view={view}
              blocked={!!blocked || !!name.error || view.checkingCapabilities}
              t={t}
            />
          )}
        </section>
        <section
          hidden={!hasTasks}
          data-converter-part="tasks"
          aria-label={t.tasks}
          className={[hasTasks && form.main].filter(Boolean).join(' ')}
        >
          {session && (
            <FileTaskList label={t.tasks}>
              {view.tasks.map((task) => (
                <ConverterTaskRow
                  key={task.id}
                  task={task}
                  session={session}
                  t={t}
                  previewOpen={previewId === task.id}
                  onPreviewChange={(open) =>
                    setPreviewId((current) =>
                      open
                        ? task.id
                        : current === task.id
                          ? undefined
                          : current,
                    )
                  }
                  blocked={blocked}
                  canProcess={canProcess}
                  formatBytes={bytes}
                />
              ))}
            </FileTaskList>
          )}
        </section>
        {import.meta.env.DEV && debug && (
          <details className={s.details}>
            <summary>DEV · ownership diagnostics</summary>
            <pre data-converter-diagnostics>
              {JSON.stringify(
                {
                  batch: view.batch,
                  tasks: view.tasks.map((task) => ({
                    id: task.id,
                    sequence: task.sequence,
                    status: task.status,
                    sourceRevision: task.processing.sourceRevision,
                    settingsRevision: task.processing.settingsRevision,
                    requestId: task.processing.requestId,
                    kind: task.processing.result?.value.kind,
                  })),
                  ...session?.resources,
                  maxActive: session?.jobs.maxActive,
                },
                null,
                2,
              )}
            </pre>
          </details>
        )}
      </div>
    </WorkbenchShell>
  );
}
