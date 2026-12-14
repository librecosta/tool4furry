import { useEffect, useRef, useState } from 'react';
import { Tabs } from '@base-ui/react/tabs';
import { CheckIcon, EyeIcon, InfoIcon, LightningIcon, QuestionIcon, SparkleIcon } from '@phosphor-icons/react';
import { useReducedMotion } from 'motion/react';
import { HexColorInput } from 'react-colorful';
import { Button, IconButton } from '../ui/Button';
import { CheckboxControl, CheckboxField } from '../ui/CheckboxField';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { FilePreviewDialog } from '../ui/FilePreviewDialog';
import { FileTaskList } from '../ui/FileTaskList';
import { NumberStepper } from '../ui/NumberStepper';
import { SegmentedControl } from '../ui/SegmentedControl';
import { SelectField } from '../ui/SelectField';
import { SliderField } from '../ui/SliderField';
import { TextAreaField, TextField } from '../ui/TextField';
import { useToast, type ToastType } from '../ui/Toast';
import { HelpPopover, Tooltip } from '../ui/Tooltip';
import { DatePickerField } from '../ui/date-time/DatePickerField';
import { TimePickerField } from '../ui/date-time/TimePickerField';
import controlStyles from '../ui/controls.module.scss';
import selectionStyles from '../ui/selection.module.scss';
import { HexColorPicker } from '../ui/color-picker/HexColorPicker';
import { GalleryExample, type GalleryContext } from './GalleryExample';
import { RadioDemo, SwitchDemo } from './GalleryChoices';
import s from './UILab.module.scss';

export function Selection(props: GalleryContext) {
  const { t, locale } = props;
  const filledLabel = locale === 'zh' ? '等宽填充' : 'Equal-width segments';
  const iconLabel = locale === 'zh' ? '图标与文字' : 'Icons and text';
  const itemLabel = locale === 'zh' ? '选择图片' : 'Select image';
  const [selected, setSelected] = useState(false);
  const [mode, setMode] = useState('quick');
  const [model, setModel] = useState('quick');
  const [quantity, setQuantity] = useState('single');
  const [checked, setChecked] = useState(true);
  const modes = [
    { value: 'quick', label: t.galleryQuick },
    { value: 'advanced', label: t.galleryAdvanced },
    { value: 'unavailable', label: t.optionDisabled, disabled: true },
  ];
  const quantities = [{ value: 'single', label: t.gallerySingle }, { value: 'batch', label: t.batch }];
  const models = [
    { value: 'quick', label: <><LightningIcon size={16} aria-hidden />{t.galleryQuick}</> },
    { value: 'advanced', label: <><SparkleIcon size={16} aria-hidden />{t.galleryAdvanced}</> },
    { value: 'unavailable', label: t.optionDisabled, disabled: true },
  ];
  return (
    <>
      <GalleryExample {...props} wide title="Segmented Control"
        source={['src/ui/SegmentedControl.tsx', 'src/ui/selection.module.scss']}
        consumers={[[t.galleryZipManager, 'zip-manager'], [t.galleryCsvJsonConverter, 'csv-json-converter'],
          [t.galleryVideoToAudio, 'video-to-audio']]}
        snippet={'<SegmentedControl label="Mode" items={items} value={mode}\n  onValueChange={setMode} density="compact" buttonFeedback />'}>
        <div className={s.segmentSamples}>
          <div className={s.sample}>
            <p className={s.sampleLabel}>{t.galleryRegular}</p>
            <SegmentedControl label={t.galleryRegular} items={modes} value={mode} onValueChange={setMode} className={s.segmentGroup} />
          </div>
          <div className={s.sample}>
            <p className={s.sampleLabel}>{t.galleryCompact}</p>
            <SegmentedControl label={t.galleryCompact} items={quantities} value={quantity} onValueChange={setQuantity} density="compact" buttonFeedback />
          </div>
        </div>
      </GalleryExample>
      <GalleryExample {...props} wide title={filledLabel}
        source={['src/ui/SegmentedControl.tsx', 'src/ui/selection.module.scss']}
        consumers={[[t.galleryBackgroundRemover, 'background-remover'], [t.galleryAudioVideoToText, 'audio-video-to-text']]}
        snippet={'<SegmentedControl label="Mode" layout="fill" density="compact"\n  items={items} value={mode} onValueChange={setMode} />'}>
        <SegmentedControl label={filledLabel} layout="fill" items={modes} value={mode} onValueChange={setMode} />
        <SegmentedControl label={iconLabel} layout="fill" density="compact" items={models} value={model} onValueChange={setModel} />
      </GalleryExample>
      <GalleryExample {...props} title="Tabs"
        source={['src/ui/selection.module.scss', 'src/tools/qr-code-generator/QrStudio.tsx']}
        consumers={[[t.galleryQrGenerator, 'qr-code-generator'], [t.galleryUuidGenerator, 'uuid-generator']]}
        snippet={'<Tabs.Root defaultValue="preview">\n  <Tabs.List className={selection.group} aria-label="Workspace">\n    <Tabs.Tab className={selection.item} value="preview">Preview</Tabs.Tab>\n    <Tabs.Tab className={selection.item} value="settings">Settings</Tabs.Tab>\n  </Tabs.List>\n  <Tabs.Panel value="preview">Preview content</Tabs.Panel>\n  <Tabs.Panel value="settings">Settings content</Tabs.Panel>\n</Tabs.Root>'}>
        <p className={s.sampleLabel}>{t.galleryTabPurpose}</p>
        <Tabs.Root defaultValue="preview">
          <Tabs.List className={`${selectionStyles.group} ${s.tabList}`} data-density="compact" aria-label={t.galleryTabPurpose}>
            <Tabs.Tab className={selectionStyles.item} value="preview">{t.galleryPreview}</Tabs.Tab>
            <Tabs.Tab className={selectionStyles.item} value="settings">{t.gallerySettings}</Tabs.Tab>
          </Tabs.List>
          <Tabs.Panel className={s.tabPanel} value="preview">
            <p className={s.sampleLabel}>{t.galleryActivePanel}</p>
            <p>{t.galleryPreviewContent}</p>
          </Tabs.Panel>
          <Tabs.Panel className={s.tabPanel} value="settings">
            <p className={s.sampleLabel}>{t.galleryActivePanel}</p>
            <p>{t.gallerySettingsContent}</p>
          </Tabs.Panel>
        </Tabs.Root>
      </GalleryExample>
      <RadioDemo {...props} />
      <SwitchDemo {...props} />
      <GalleryExample {...props} title="Checkbox"
        source={['src/ui/CheckboxField.tsx', 'src/ui/CheckboxField.module.scss']}
        consumers={[[t.galleryImageConverter, 'image-converter'],
          [locale === 'zh' ? 'Telegram 贴纸制作' : 'Telegram Sticker Maker', 'telegram-sticker-maker']]}
        snippet={'<CheckboxField label="Include metadata" checked={checked} onCheckedChange={setChecked} />\n<CheckboxControl aria-label="Select image" checked={selected} onCheckedChange={setSelected} />'}>
        <CheckboxField label={t.enabled} checked={checked} onCheckedChange={setChecked} />
        <CheckboxField label={t.optionDisabled} checked={checked} onCheckedChange={setChecked} disabled />
        <label className={s.row}>
          <CheckboxControl checked={selected} onCheckedChange={setSelected} />
          {itemLabel}
        </label>
      </GalleryExample>
    </>
  );
}

function useLoadingDemo() {
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return {
    loading,
    start(onComplete: () => void) {
      if (loading) return;
      setLoading(true);
      timer.current = setTimeout(() => {
        setLoading(false);
        onComplete();
      }, 1200);
    },
  };
}

export function Buttons(props: GalleryContext) {
  const { t } = props;
  const toast = useToast();
  const [clicks, setClicks] = useState(0);
  const [fieldPressed, setFieldPressed] = useState(false);
  const demo = useLoadingDemo();
  const variants = [
    ['primary', t.primary], ['secondary', t.secondary], ['ghost', t.ghost],
    ['danger', t.galleryDanger], ['field', t.galleryFieldAction],
  ] as const;
  const onClick = (title: string) => {
    setClicks(count => count + 1);
    toast.notify({ id: 'gallery-button-feedback', title });
  };
  return (
    <>
      <GalleryExample {...props} wide title="Button" source={['src/ui/Button.tsx', 'src/ui/controls.module.scss']}
        consumers={[[t.gallerySvgConverter, 'svg-converter'], [t.galleryImageConverter, 'image-converter'], [t.galleryBackgroundRemover, 'background-remover']]}
        snippet={'<Button variant="primary" onClick={submit}>Apply</Button>\n<Button size="compact"><EyeIcon aria-hidden />Preview</Button>'}>
        <div className={s.row}>
          {variants.map(([variant, label]) => (
            <Button
              key={variant}
              variant={variant}
              aria-pressed={variant === 'field' ? fieldPressed : undefined}
              onClick={() => {
                if (variant === 'field') setFieldPressed(value => !value);
                onClick(label);
              }}
            >
              {label}
            </Button>
          ))}
        </div>
        <div className={s.row}>
          <Button size="compact" variant="secondary" onClick={() => onClick(t.galleryPreview)}>
            <EyeIcon size={18} aria-hidden />{t.galleryPreview}
          </Button>
          <Button size="compact" disabled>{t.disabled}</Button>
          <Button loading={demo.loading} onClick={() => demo.start(() => onClick(t.successToast))}>{t.loadingDemo}</Button>
        </div>
        <p role="status" className={s.sampleLabel}>{t.clicks}: {clicks}</p>
      </GalleryExample>
      <GalleryExample {...props} wide title="IconButton" source={['src/ui/Button.tsx', 'src/ui/Tooltip.tsx']}
        consumers={[[t.galleryCodeImage, 'code-image-generator'], [t.galleryQrGenerator, 'qr-code-generator'], [t.galleryBackgroundRemover, 'background-remover']]}
        snippet={'<Tooltip content="Preview">\n  <IconButton label="Preview" size="compact" variant="field">\n    <EyeIcon aria-hidden="true" />\n  </IconButton>\n</Tooltip>'}>
        <div className={s.row}>
          <Tooltip content={t.galleryPreview}>
            <IconButton label={t.galleryPreview} onClick={() => onClick(t.galleryPreview)}>
              <EyeIcon size={20} aria-hidden="true" />
            </IconButton>
          </Tooltip>
          <Tooltip content={t.helpDetail}>
            <IconButton label={t.help} size="compact" variant="field" onClick={() => onClick(t.helpOpened)}>
              <QuestionIcon size={18} aria-hidden="true" />
            </IconButton>
          </Tooltip>
          <IconButton label={t.disabled} size="compact" variant="ghost" disabled>
            <InfoIcon size={18} aria-hidden="true" />
          </IconButton>
        </div>
      </GalleryExample>
    </>
  );
}

export function Inputs(props: GalleryContext) {
  const { t, locale } = props;
  const toast = useToast();
  const [name, setName] = useState(t.sampleLabel);
  const [notes, setNotes] = useState('');
  const scrollRows = [t.galleryPreviewContent, t.gallerySettingsContent, t.nameHint,
    t.galleryTypeBody, t.galleryTypeSecondary, t.galleryTypeTertiary];
  const [scrollText, setScrollText] = useState(() => [...scrollRows, ...scrollRows].join('\n'));
  const [choice, setChoice] = useState('');
  const [checked, setChecked] = useState(false);
  const [intensity, setIntensity] = useState(40);
  const [balance, setBalance] = useState(25);
  const [balanceDisabled, setBalanceDisabled] = useState(false);
  const balanceLabel = locale === 'zh' ? '双向滑块' : 'Bipolar Slider';
  const compactLabel = locale === 'zh' ? '笔刷大小（紧凑）' : 'Brush size (compact)';
  const [brushSize, setBrushSize] = useState(38);
  const [amount, setAmount] = useState(3);
  const [error, setError] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [date, setDate] = useState('2026-12-01');
  const [time, setTime] = useState('12:30');
  const options = [
    { value: 'green', label: t.green }, { value: 'orange', label: t.orange },
    { value: 'blue', label: t.blue }, { value: 'unavailable', label: t.optionDisabled, disabled: true },
  ];
  return (
    <>
      <GalleryExample {...props} wide title={t.fields}
        source={['src/ui/TextField.tsx', 'src/ui/SelectField.tsx', 'src/ui/CheckboxField.tsx', 'src/ui/SliderField.tsx', 'src/ui/NumberStepper.tsx']}
        consumers={[[t.galleryImageConverter, 'image-converter'], [t.galleryQrGenerator, 'qr-code-generator']]}
        snippet={'<TextField label="Name" value={value} onChange={setValue} error={error} />\n<SelectField label="Palette" value={choice} options={options} onValueChange={setChoice} />'}>
        <form noValidate aria-label={t.fields} className={s.fieldGrid} onSubmit={event => {
          event.preventDefault();
          const invalid = name.trim().length < 2;
          setError(invalid);
          if (!invalid) toast.notify({ type: 'success', title: t.valid });
        }}>
          <TextField label={t.demoName} hint={t.nameHint} value={name} error={error ? t.nameError : undefined}
            disabled={disabled} required onChange={value => { setName(value); setError(false); }} />
          <SelectField label={t.choice} placeholder={t.choose} value={choice} onValueChange={setChoice}
            options={options} disabled={disabled} />
          <div className={s.wide}>
            <TextAreaField label={t.notes} value={notes} onChange={setNotes} placeholder={t.notesPlaceholder}
              rows={3} disabled={disabled} />
          </div>
          <SliderField label={t.intensity} value={intensity} onValueChange={setIntensity} step={5} unit="%" disabled={disabled} />
          <NumberStepper label={t.galleryAmount} decreaseLabel={t.galleryDecrease} increaseLabel={t.galleryIncrease}
            value={amount} min={0} max={10} onValueChange={setAmount} disabled={disabled} />
          <div className={s.row}>
            <CheckboxField label={t.enabled} checked={checked} onCheckedChange={setChecked} disabled={disabled} />
            <CheckboxField label={t.galleryDisableFields} checked={disabled} onCheckedChange={setDisabled} />
          </div>
          <div><Button type="submit" variant="primary" disabled={disabled}>{t.validate}</Button></div>
        </form>
      </GalleryExample>
      <GalleryExample {...props} title="SliderField"
        source={['src/ui/SliderField.tsx', 'src/ui/SliderField.module.scss']}
        consumers={[[t.galleryBackgroundRemover, 'background-remover'],
          [locale === 'zh' ? 'Telegram 贴纸制作' : 'Telegram Sticker Maker', 'telegram-sticker-maker']]}
        snippet={'<SliderField label="Balance" min={-100} max={100} unit="%" zeroOrigin\n  value={balance} onValueChange={setBalance} disabled={disabled} />\n<SliderField label="Brush size" density="compact" min={1} max={500}\n  unit=" px" value={brushSize} onValueChange={setBrushSize} />'}>
        <SliderField label={balanceLabel} min={-100} max={100} step={5} unit="%" zeroOrigin accent="lavender"
          value={balance} onValueChange={setBalance} disabled={balanceDisabled} />
        <CheckboxField label={t.disabled} checked={balanceDisabled} onCheckedChange={setBalanceDisabled} />
        <SliderField label={compactLabel} density="compact" min={1} max={500} unit=" px"
          value={brushSize} onValueChange={setBrushSize} />
      </GalleryExample>
      <GalleryExample {...props} wide title={t.galleryDateTime}
        source={['src/ui/date-time/DatePickerField.tsx', 'src/ui/date-time/TimePickerField.tsx']}
        consumers={[[t.galleryTimestampConverter, 'timestamp-converter'], [t.galleryQrGenerator, 'qr-code-generator']]}
        snippet={'<DatePickerField locale={locale} label="Date" value={date} onChange={setDate} />\n<TimePickerField locale={locale} label="Time" value={time}\n  precision="second" onChange={setTime} />'}>
        <div className={s.fieldGrid}>
          <DatePickerField label={t.galleryDate} value={date} onChange={setDate} locale={locale} />
          <TimePickerField label={t.galleryTime} value={time} onChange={setTime} locale={locale} precision="second" />
        </div>
      </GalleryExample>
      <GalleryExample {...props} wide title={t.galleryScrollbars}
        source={['src/styles/global.scss', 'src/ui/TextField.tsx']}
        consumers={[[t.galleryImageConverter, 'image-converter'], [t.galleryRegexTester, 'regex-tester']]}
        snippet={'<TextAreaField rows={3} value={text} onChange={setText} />\n<div style={{ overflow: "auto" }}>…</div>'}>
        <TextAreaField label={t.galleryScrollTextarea} rows={3} value={scrollText} onChange={setScrollText} />
        <div className={s.fieldGrid}>
          <div className={s.scrollSample} role="region" tabIndex={0} aria-label={t.galleryScrollVertical}>
            <ul>{[...scrollRows, ...scrollRows].map((row, index) => <li key={index}>{row}</li>)}</ul>
          </div>
          <div className={s.scrollSample} role="region" tabIndex={0} aria-label={t.galleryScrollHorizontal}>
            <pre>{`PNG · 1920×1080 · 2.4 MiB | JPEG · 2560×1440 · 1.8 MiB | WebP · 3840×2160 · 3.1 MiB | AVIF · 4096×2160 · 1.5 MiB`}</pre>
          </div>
        </div>
      </GalleryExample>
    </>
  );
}

export function ColorControls(props: GalleryContext) {
  const { t } = props;
  const [color, setColor] = useState('#745f8d');
  return (
    <GalleryExample {...props} wide title="Color Picker" source={['src/ui/color-picker/HexColorPicker.tsx', 'src/ui/color-picker/color-picker.css']}
      consumers={[[t.galleryPaletteExtractor, 'palette-extractor'], [t.galleryQrGenerator, 'qr-code-generator']]}
      snippet={'<HexColorPicker color={color} onChange={setColor} label="Color" />\n<HexColorInput color={color} onChange={setColor} prefixed />'}>
      <div className={s.colorSample}>
        <HexColorPicker color={color} onChange={setColor} label={t.galleryColor} lang={props.locale} />
        <div className={s.colorValue}>
          <span aria-hidden className={s.colorSwatch} style={{ backgroundColor: color }} />
          <HexColorInput aria-label={t.galleryHex} color={color} onChange={setColor} prefixed className={controlStyles.input} />
        </div>
      </div>
    </GalleryExample>
  );
}

export function Overlays(props: GalleryContext) {
  const { t } = props;
  const toast = useToast();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmations, setConfirmations] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [scale, setScale] = useState('100');
  const previewButton = useRef<HTMLButtonElement>(null);
  return (
    <>
      <GalleryExample {...props} title="Tooltip / HelpPopover" source={['src/ui/Tooltip.tsx']}
        consumers={[[t.galleryCodeImage, 'code-image-generator'], [t.galleryRegexTester, 'regex-tester']]}
        snippet={'<HelpPopover label="Help" content="An explanation">\n  <IconButton label="Help"><QuestionIcon aria-hidden /></IconButton>\n</HelpPopover>'}>
        <div className={s.row}>
          <Tooltip content={t.helpDetail}><Button>{t.galleryTooltip}</Button></Tooltip>
          <HelpPopover label={t.help} content={t.galleryPopoverHint}>
            <Button>{t.galleryPopover}</Button>
          </HelpPopover>
        </div>
      </GalleryExample>
      <GalleryExample {...props} title="ConfirmDialog" source={['src/ui/ConfirmDialog.tsx']}
        consumers={[[t.galleryImageConverter, 'image-converter'], [t.galleryPaletteExtractor, 'palette-extractor']]}
        snippet={'<ConfirmDialog open={open} onOpenChange={setOpen}\n  title="Clear demo records?" confirmLabel="Clear" cancelLabel="Cancel"\n  trigger={<Button>Clear</Button>} onConfirm={clear} />'}>
        <ConfirmDialog open={confirmOpen} onOpenChange={setConfirmOpen} title={t.confirmTitle} description={t.confirmDescription}
          confirmLabel={t.confirm} cancelLabel={t.cancel} danger
          trigger={<Button variant="danger">{t.confirmTrigger}</Button>}
          onConfirm={() => {
            setConfirmations(value => value + 1);
            toast.notify({ type: 'success', title: t.successToast });
          }} />
        <p role="status" className={s.sampleLabel}>{t.confirmed}: {confirmations}</p>
      </GalleryExample>
      <GalleryExample {...props} wide title="FilePreviewDialog" source={['src/ui/FilePreviewDialog.tsx', 'src/ui/SelectField.tsx']}
        consumers={[[t.galleryImageConverter, 'image-converter'], [t.galleryPdfSplit, 'pdf-split']]}
        snippet={'<FilePreviewDialog open={open} onOpenChange={setOpen} title="Preview" labels={labels}>\n  <SelectField label="Zoom" value={scale} options={options} onValueChange={setScale} />\n</FilePreviewDialog>'}>
        <p className={s.description}>{t.galleryNestedHint}</p>
        <div>
          <Button ref={previewButton} variant="field" onClick={() => setPreviewOpen(true)}>
            {t.galleryOpenPreview}
          </Button>
        </div>
        <FilePreviewDialog open={previewOpen} onOpenChange={setPreviewOpen} title={t.galleryPreview}
          description={t.galleryNestedHint} finalFocus={() => previewButton.current}
          labels={{ close: t.galleryClosePreview, maximize: t.galleryMaximize, restore: t.galleryRestore }}>
          <div className={s.previewBody}>
            <SelectField label={t.galleryZoom} value={scale} onValueChange={setScale}
              options={[{ value: '75', label: '75%' }, { value: '100', label: '100%' }, { value: '125', label: '125%' }]} />
            <div className={s.previewStage}><p style={{ fontSize: `${Number(scale) / 100}em` }}>{t.sampleText}</p></div>
          </div>
        </FilePreviewDialog>
      </GalleryExample>
    </>
  );
}

export function Feedback(props: GalleryContext) {
  const { t } = props;
  const toast = useToast();
  const demo = useLoadingDemo();
  const [completed, setCompleted] = useState(false);
  const toastNames: Record<ToastType, string> = {
    success: t.successToast, info: t.infoToast, warning: t.warningToast, error: t.errorToast,
  };
  return (
    <>
      <GalleryExample {...props} wide title="Toast"
        source={['src/ui/Toast.tsx', 'src/ui/UiProvider.tsx']}
        consumers={[[t.galleryPaletteExtractor, 'palette-extractor'], [t.galleryColorContrast, 'color-contrast']]}
        snippet={'const toast = useToast();\ntoast.notify({ type: "success", title: "Saved" });'}>
        <p className={s.description}>{t.toastDetail}</p>
        <div className={s.row}>
          {(['success', 'info', 'warning', 'error'] as const).map(type => (
            <Button key={type} onClick={() => toast.notify({
              id: `gallery-toast-${type}`, type, title: toastNames[type], description: t.toastDetail,
            })}>{toastNames[type]}</Button>
          ))}
        </div>
      </GalleryExample>
      <GalleryExample {...props} wide title={t.galleryLoadingFollowup} source={['src/ui/Button.tsx', 'src/ui/FileTaskList.tsx']}
        consumers={[[t.galleryImageConverter, 'image-converter'], [t.galleryResizeCrop, 'image-resize-crop'],
          [t.galleryVideoToAudio, 'video-to-audio']]}
        snippet={'<Button loading={pending} onClick={run}>Convert</Button>'}>
        <div className={s.row}>
          <Button variant="primary" loading={demo.loading} onClick={() => {
            setCompleted(false);
            demo.start(() => {
              setCompleted(true);
              toast.notify({ type: 'success', title: t.done });
            });
          }}>{t.loadingDemo}</Button>
          <a className={s.link} href="#files">{t.galleryFileProgress}</a>
        </div>
        <FileTaskList label={t.tasks} items={[{
          id: 'feedback-sample', name: 'gallery-sample.txt', metadata: 'TXT',
          status: demo.loading ? 'processing' : completed ? 'ready' : 'queued',
          statusLabel: demo.loading ? t.running : completed ? t.done : t.waiting,
          actions: [],
        }]} />
      </GalleryExample>
    </>
  );
}

export function Motion(props: GalleryContext) {
  const { t } = props;
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [pressed, setPressed] = useState(true);
  return (
    <>
      <GalleryExample {...props} title={t.galleryActionMotion} source={['src/ui/controls.module.scss', 'src/styles/tokens.scss']}
        consumers={[[t.galleryImageConverter, 'image-converter']]}
        snippet={'<Button aria-pressed={selected} onClick={toggle}>Select</Button>'}>
        <p className={s.description}>{t.galleryMotionHint}</p>
        <div className={s.row}>
          <Button aria-pressed={pressed} onClick={() => setPressed(value => !value)}>
            <CheckIcon size={16} aria-hidden="true" /> {t.select}
          </Button>
          <Button variant="primary">{t.primary}</Button>
        </div>
      </GalleryExample>
      <GalleryExample {...props} title={t.galleryOverlayMotion}
        source={['src/styles/motion.module.scss', 'src/ui/ConfirmDialog.tsx']}
        consumers={[[t.galleryImageConverter, 'image-converter'], [t.galleryPaletteExtractor, 'palette-extractor']]}
        snippet={'<ConfirmDialog open={open} onOpenChange={setOpen}\n  title="Clear demo records?" confirmLabel="Clear" cancelLabel="Cancel" />'}>
        <p className={s.description}>{reduced ? t.galleryReducedOn : t.galleryReducedOff}</p>
        <div>
          <ConfirmDialog open={open} onOpenChange={setOpen} title={t.confirmTitle} description={t.confirmDescription}
            confirmLabel={t.confirm} cancelLabel={t.cancel} trigger={<Button>{t.galleryDialogMotion}</Button>}
            onConfirm={() => setOpen(false)} />
        </div>
      </GalleryExample>
    </>
  );
}
