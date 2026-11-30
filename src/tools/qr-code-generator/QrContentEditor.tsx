import { Dialog } from '@base-ui/react/dialog';
import { Menu } from '@base-ui/react/menu';
import { Popover } from '@base-ui/react/popover';
import { CaretDownIcon, CheckIcon, CodeIcon, CopyIcon, EyeIcon, EyeSlashIcon, LockSimpleIcon, XIcon } from '@phosphor-icons/react';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import type { Locale } from '../../i18n/locale';
import motion from '../../styles/motion.module.scss';
import { Button, IconButton } from '../../ui/Button';
import { CheckboxField } from '../../ui/CheckboxField';
import { DatePickerField } from '../../ui/date-time/DatePickerField';
import { TimePickerField } from '../../ui/date-time/TimePickerField';
import { TextAreaField, TextField, type TextFieldProps } from '../../ui/TextField';
import { tr } from '../general/ui';
import { qrContentFields, qrContentKinds, qrContentRegistry, type QrContentKind } from './content/registry';
import type { QrContent } from './content/types';
import { displayMultilineQrText, editMultilineQrText, replaceQrText } from './qr-input';
import { QrOptionRow } from './QrOptionRow';
import s from './qr-content-editor.module.scss';

type Container = RefObject<HTMLDivElement | null>;

export function QrContentTypePicker({ locale, kind, onSelect, container }: {
  locale: Locale;
  kind: QrContentKind;
  onSelect: (kind: QrContentKind) => void;
  container?: Container;
}) {
  const currentType = qrContentRegistry[kind];
  const SelectedIcon = currentType.icon;
  const label = tr(locale, '内容类型', 'Content type');
  return <Menu.Root>
    <Menu.Trigger render={<IconButton label={label} title={label} aria-description={currentType[locale]}
      className={s.typeTrigger} variant="ghost" size="sm">
      <SelectedIcon size={19} aria-hidden />
      <CaretDownIcon size={11} aria-hidden />
    </IconButton>} />
    <Menu.Portal container={container}>
      <Menu.Positioner className={s.positioner} side="bottom" align="start" sideOffset={8} collisionPadding={12}>
        <Menu.Popup className={s.typeMenu} aria-label={label}>
          <Menu.RadioGroup value={kind} onValueChange={onSelect}>
            {qrContentKinds.map(type => {
              const { icon: Icon } = qrContentRegistry[type];
              return <Menu.RadioItem key={type} value={type} closeOnClick className={s.menuItem}>
                <Icon size={18} aria-hidden />
                <span>{qrContentRegistry[type][locale]}</span>
                <Menu.RadioItemIndicator><CheckIcon size={16} aria-hidden /></Menu.RadioItemIndicator>
              </Menu.RadioItem>;
            })}
          </Menu.RadioGroup>
        </Menu.Popup>
      </Menu.Positioner>
    </Menu.Portal>
  </Menu.Root>;
}

const vcardFields = [
  'familyName', 'givenName', 'displayName', 'organization', 'jobTitle', 'phone', 'mobile', 'email', 'website',
  'street', 'city', 'region', 'postalCode', 'country',
] as const;
const calendarFields = ['startDate', 'startTime', 'endDate', 'endTime'] as const;
type CalendarField = typeof calendarFields[number];
type FieldOptions = Pick<TextFieldProps, 'required' | 'type' | 'inputMode' | 'placeholder' | 'hint'>;

export function QrContentEditor({ locale, initial, onApply, onClose, container }: {
  locale: Locale;
  initial: QrContent;
  onApply: (content: QrContent) => string | undefined;
  onClose: () => void;
  container?: Container;
}) {
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState<string>();
  const [showPassword, setShowPassword] = useState(false);
  const [rawTextVisible, setRawTextVisible] = useState(false);
  const [dateDrafts, setDateDrafts] = useState<Partial<Record<CalendarField, string>>>({});
  const pasted = useRef<{ input: HTMLTextAreaElement; position: number }>(null);
  const t = (zh: string, en: string) => tr(locale, zh, en);
  const contentType = qrContentRegistry[draft.kind];
  const TypeIcon = contentType.icon;
  const title = contentType[locale];
  const label = (name: string) => t(...qrContentFields[name]);
  const protectedText = initial.kind === 'text' && /^\s*wifi:/i.test(initial.value);
  const close = t('关闭', 'Close');
  const wifiHint = t('任何获得该二维码的人都可能读取其中的网络密码。',
    'Anyone with this QR code may be able to read the network password.');
  const phoneHint = t('请输入含国家或地区区号的国际号码。部分地区的本地号码需补充区号。',
    'Include the international country code. Local numbers may need a country code.');

  useLayoutEffect(() => {
    const caret = pasted.current;
    if (caret) {
      caret.input.setSelectionRange(caret.position, caret.position);
      pasted.current = null;
    }
  }, [draft]);

  function write(name: string, value: string | boolean) {
    setError(undefined);
    setDraft(previous => ({ ...previous, [name]: value }));
  }

  function field(name: string, value: string, options?: FieldOptions) {
    return <TextField key={name} className={s.entry} label={label(name)} value={value} autoComplete="off" {...options}
      onChange={next => write(name, next)} />;
  }

  function area(name: string, value: string, rows = 4, required?: boolean) {
    return <div className={s.wide}>
      <TextAreaField className={s.entry} label={label(name)} value={displayMultilineQrText(value)} rows={rows}
        autoComplete="off" spellCheck={false} required={required} onChange={next => write(name, editMultilineQrText(value, next))}
        onPaste={event => {
          const input = event.currentTarget;
          const text = event.clipboardData.getData('text/plain');
          if (!text.includes('\r')) return;
          event.preventDefault();
          const start = input.selectionStart;
          pasted.current = { input, position: start + displayMultilineQrText(text).length };
          write(name, replaceQrText(value, start, input.selectionEnd, text));
        }} />
    </div>;
  }

  function calendarField(name: CalendarField, value: string, hint?: string) {
    const props = {
      locale, className: s.entry, label: label(name), value, hint, required: true,
      draft: dateDrafts[name] ?? null,
      onDraftChange(raw: string | null) {
        setError(undefined);
        setDateDrafts(previous => {
          const next = { ...previous };
          if (raw === null) delete next[name];
          else next[name] = raw;
          return next;
        });
      },
      onChange: (next: string) => write(name, next),
    };
    return name === 'startDate' || name === 'endDate' ? <DatePickerField {...props} />
      : <TimePickerField {...props} precision="second" />;
  }

  let fields: ReactNode;
  switch (draft.kind) {
    case 'url':
      fields = <div className={s.wide}>
        <TextField className={s.entry} label={title} type="url" value={draft.value} autoComplete="off" required
          onChange={value => write('value', value)} />
      </div>;
      break;
    case 'text':
      fields = protectedText && !rawTextVisible ? <div className={s.wide}>
        <p className={s.note}>{wifiHint}</p>
        <Button variant="ghost" onClick={() => setRawTextVisible(true)}>{t('显示待编辑内容', 'Reveal content to edit')}</Button>
      </div> : area('value', draft.value, 7, true);
      break;
    case 'wifi':
      fields = <>
        <div className={s.wide}>{field('ssid', draft.ssid, { required: true })}</div>
        <QrOptionRow label={t('加密方式', 'Security')} value={draft.encryption} options={[
          { value: 'WPA', label: 'WPA / WPA2 Personal' },
          { value: 'WEP', label: t('WEP（旧式）', 'WEP (legacy)') },
          { value: 'nopass', label: t('无密码', 'No password') },
        ]} onValueChange={value => { setShowPassword(false); write('encryption', value); }} />
        {draft.encryption !== 'nopass' && <>
          <div className={s.password}>
            {field('password', draft.password, { type: showPassword ? 'text' : 'password', required: true })}
            <IconButton label={showPassword ? t('隐藏密码', 'Hide password') : t('显示密码', 'Show password')}
              type="button" variant="ghost" size="sm" className={s.passwordToggle}
              onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? <EyeSlashIcon size={18} aria-hidden /> : <EyeIcon size={18} aria-hidden />}
            </IconButton>
          </div>
          <p className={`${s.note} ${s.wifiWarning}`}>{wifiHint}</p>
        </>}
        <div className={s.toggle}><CheckboxField label={t('隐藏网络', 'Hidden network')} checked={draft.hidden}
          onCheckedChange={value => write('hidden', value)} /></div>
      </>;
      break;
    case 'vcard':
      fields = <>
        {vcardFields.map(name => field(name, draft[name], {
          inputMode: name === 'phone' || name === 'mobile' ? 'tel' : name === 'email' ? 'email' : name === 'website' ? 'url' : undefined,
          hint: name === 'displayName' ? t('留空时按名字和姓氏组合。', 'Leave blank to combine the given and family names.') : undefined,
        }))}
        {area('note', draft.note)}
      </>;
      break;
    case 'email':
      fields = <>
        <div className={s.mailHeader}>
          {field('recipient', draft.recipient, { type: 'email', required: true })}
          {field('subject', draft.subject)}
        </div>
        {area('body', draft.body, 5)}
      </>;
      break;
    case 'phone':
      fields = <div className={s.wide}>{field('number', draft.number, { type: 'tel', required: true, hint: phoneHint })}</div>;
      break;
    case 'sms':
      fields = <>
        <div className={s.wide}>{field('number', draft.number, { type: 'tel', required: true, hint: phoneHint })}</div>
        {area('body', draft.body)}
      </>;
      break;
    case 'location':
      fields = <>
        {field('latitude', draft.latitude, { inputMode: 'decimal', required: true })}
        {field('longitude', draft.longitude, { inputMode: 'decimal', required: true })}
      </>;
      break;
    case 'event':
      fields = <>
        <div className={s.wide}>{field('title', draft.title, { required: true })}</div>
        <div className={s.toggle}><CheckboxField label={t('全天活动', 'All-day event')} checked={draft.allDay}
          onCheckedChange={value => write('allDay', value)} /></div>
        <div className={s.timeline}>
          {calendarField('startDate', draft.startDate)}
          {!draft.allDay && calendarField('startTime', draft.startTime)}
          {calendarField('endDate', draft.endDate, draft.allDay
            ? t('填写活动结束后的第一天。', 'Enter the first day after the event.') : undefined)}
          {!draft.allDay && calendarField('endTime', draft.endTime)}
        </div>
        {!draft.allDay && <div className={s.wide}>
          {field('timeZone', draft.timeZone, { required: true,
            hint: t('填写 UTC、local（浏览器时区）或 IANA 时区，例如 Asia/Shanghai。',
              'Enter UTC, local for the browser time zone, or an IANA zone such as Asia/Shanghai.'),
          })}
        </div>}
        <div className={s.wide}>{field('location', draft.location)}</div>
        {area('description', draft.description, 3)}
      </>;
      break;
  }

  return <Dialog.Root open onOpenChange={open => { if (!open) onClose(); }}>
    <Dialog.Portal container={container}>
      <Dialog.Backdrop className={`${s.backdrop} ${motion.backdrop}`} />
      <Dialog.Popup className={`${s.dialog} ${motion.dialog}`} data-qr-content-editor={draft.kind}>
        <header className={s.dialogHeader}>
          <Dialog.Title className={s.dialogTitle}><TypeIcon size={21} aria-hidden />{title}</Dialog.Title>
          <Dialog.Close render={<IconButton label={close} title={close} variant="ghost" size="sm" className={s.close}>
            <XIcon size={19} aria-hidden />
          </IconButton>} />
        </header>
        <form className={s.form} noValidate onSubmit={event => {
          event.preventDefault();
          event.stopPropagation();
          setError(onApply(draft.kind === 'event' ? { ...draft, ...dateDrafts } : draft));
        }}>
          <div className={s.fieldGrid}>{fields}</div>
          <footer className={s.dialogFooter}>
            {error && <p className={s.error} role="alert">{error}</p>}
            <div className={s.actions}>
              <Dialog.Close render={<Button variant="ghost" />}>{t('取消', 'Cancel')}</Dialog.Close>
              <Button type="submit" variant="primary">{t('应用', 'Apply')}</Button>
            </div>
          </footer>
        </form>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>;
}

export function QrEncodedContent({ locale, payload, sensitive, container }: {
  locale: Locale;
  payload?: string;
  sensitive: boolean;
  container?: Container;
}) {
  const label = tr(locale, '查看编码内容', 'View encoded content');
  return <Popover.Root>
    <Popover.Trigger disabled={payload === undefined} render={
      <IconButton label={label} title={label} variant="ghost" size="sm" className={s.payloadTrigger}>
        <CodeIcon size={20} aria-hidden />
      </IconButton>} />
    <Popover.Portal container={container}>
      <Popover.Positioner className={s.positioner} side="bottom" align="end" sideOffset={8} collisionPadding={12}>
        <Popover.Popup className={s.payloadPanel} aria-label={label}>
          {payload !== undefined && <EncodedPayload key={payload} {...{ locale, payload, sensitive }} />}
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>;
}

function EncodedPayload({ locale, payload, sensitive }: {
  locale: Locale;
  payload: string;
  sensitive: boolean;
}) {
  const [revealed, setRevealed] = useState(false);
  const [feedback, setFeedback] = useState<{ copied: boolean }>();
  const copyButton = useRef<HTMLButtonElement>(null);
  const t = (zh: string, en: string) => tr(locale, zh, en);
  const copied = feedback?.copied;
  const copyLabel = t('复制编码内容', 'Copy encoded content');
  const copiedLabel = t('已复制', 'Copied');

  useEffect(() => {
    if (!feedback?.copied) return;
    const timer = window.setTimeout(() => setFeedback(undefined), 1500);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  useLayoutEffect(() => {
    if (sensitive && revealed) copyButton.current?.focus();
  }, [sensitive, revealed]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(payload);
      setFeedback({ copied: true });
    } catch {
      setFeedback({ copied: false });
    }
  }

  if (sensitive && !revealed) return <div className={s.payloadPrivate}>
    <LockSimpleIcon size={17} aria-hidden />
    <span>{t('可能含网络密码', 'May contain a network password')}</span>
    <Button size="sm" variant="ghost" className={s.reveal} onClick={() => setRevealed(true)}>
      {t('显示编码内容', 'Reveal encoded content')}
    </Button>
  </div>;

  return <>
    <div className={s.payloadReadout}>
      <pre className={s.payload} tabIndex={0} aria-label={t('编码内容', 'Encoded content')}>{payload}</pre>
      <IconButton ref={copyButton} label={copyLabel} title={copied ? copiedLabel : copyLabel} size="sm" variant="ghost"
        className={s.copy} data-copied={copied || undefined} onClick={() => void copy()}>
        {copied ? <CheckIcon size={18} aria-hidden /> : <CopyIcon size={18} aria-hidden />}
      </IconButton>
    </div>
    <span role="status" className={s.copyStatus}>{copied && copiedLabel}</span>
    {copied === false && <p role="alert" className={s.copyError}>{t('复制失败，请选中文本后复制。', 'Copy failed. Select the text to copy it.')}</p>}
  </>;
}
