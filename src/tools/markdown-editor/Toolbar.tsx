import { type Translate as MessageTranslator } from '../../i18n/runtime';
import type { ReactNode } from 'react';
import { Menu } from '@base-ui/react/menu';
import {
  ArrowUUpLeftIcon, ArrowUUpRightIcon, CaretDownIcon, CodeBlockIcon, CodeIcon, ColumnsIcon, CornersInIcon,
  CornersOutIcon, DotsThreeIcon, DownloadSimpleIcon, EyeIcon, FolderOpenIcon, ImageIcon, LinkSimpleIcon,
  ListBulletsIcon, ListChecksIcon, ListNumbersIcon, NotePencilIcon, QuotesIcon, TableIcon, TextBIcon,
  TextHIcon, TextItalicIcon, TextStrikethroughIcon,
} from '@phosphor-icons/react';
import { IconButton } from '../../ui/Button';
import { Tooltip } from '../../ui/Tooltip';
import menu from '../../styles/menu.module.scss';
import type { Format } from './commands';
import s from './markdown.module.scss';

export type ViewMode = 'editor' | 'split' | 'preview';
type Translate = MessageTranslator;

function Icon({ label, children, onClick, pressed, disabled, className }: {
  label: string; children: ReactNode; onClick: () => void; pressed?: boolean; disabled?: boolean; className?: string;
}) {
  return <Tooltip content={label} borderless popupClassName={s.floatingMotion}><IconButton
    label={label} variant="ghost" size="sm" className={[s.iconButton, className].filter(Boolean).join(' ')}
    aria-pressed={pressed} disabled={disabled} onClick={onClick}
  >{children}</IconButton></Tooltip>;
}

function Dropdown({ label, icon, children, primary = false, className = '' }: {
  label: string; icon: ReactNode; children: ReactNode; primary?: boolean; className?: string;
}) {
  return <Menu.Root modal={false}>
    <Tooltip content={label} borderless popupClassName={s.floatingMotion}>
      <Menu.Trigger
        aria-label={label}
        className={[s.iconButton, primary && s.exportButton, className].filter(Boolean).join(' ')}
      >{icon}</Menu.Trigger>
    </Tooltip>
    <Menu.Portal>
      <Menu.Positioner align="end" sideOffset={6} collisionPadding={12} className={menu.positioner}>
        <Menu.Popup aria-label={label} className={[menu.popup, s.menu, s.floatingMotion].join(' ')}>{children}</Menu.Popup>
      </Menu.Positioner>
    </Menu.Portal>
  </Menu.Root>;
}

export function Toolbar({ t, mode, onMode, fullscreen, onFullscreen, onOpen, undo, redo, canUndo, canRedo,
  onFormat, onFind, onClear, onSample, onDeliver, busy, allowImages, onImages,
}: {
  t: Translate; mode: ViewMode; onMode: (mode: ViewMode) => void; fullscreen: boolean;
  onFullscreen: () => void; onOpen: () => void; undo: () => void; redo: () => void;
  canUndo: boolean; canRedo: boolean; onFormat: (format: Format) => void; onFind: () => void;
  onClear: () => void; onSample: () => void; onDeliver: (format: 'md' | 'html', download: boolean) => void;
  busy: boolean; allowImages: boolean; onImages: (allow: boolean) => void;
}) {
  const emphasis = [
    { id: 'bold', label: t("markdown-editor.bold"), icon: TextBIcon },
    { id: 'italic', label: t("markdown-editor.italic"), icon: TextItalicIcon },
    { id: 'strike', label: t("markdown-editor.strikethrough"), icon: TextStrikethroughIcon },
  ] as const;
  const structure = [
    { id: 'bullet', label: t("markdown-editor.bulletedList"), icon: ListBulletsIcon },
    { id: 'ordered', label: t("markdown-editor.numberedList"), icon: ListNumbersIcon },
    { id: 'task', label: t("markdown-editor.taskList"), icon: ListChecksIcon },
    { id: 'quote', label: t("markdown-editor.blockquote"), icon: QuotesIcon },
    { id: 'link', label: t("markdown-editor.link"), icon: LinkSimpleIcon },
    { id: 'image', label: t("markdown-editor.image"), icon: ImageIcon },
    { id: 'inlineCode', label: t("markdown-editor.inlineCode"), icon: CodeIcon },
    { id: 'codeBlock', label: t("markdown-editor.codeBlock"), icon: CodeBlockIcon },
    { id: 'table', label: t("markdown-editor.table"), icon: TableIcon },
  ] as const;
  const views = [
    { id: 'editor', label: t("markdown-editor.editor"), icon: NotePencilIcon },
    { id: 'split', label: t("markdown-editor.split"), icon: ColumnsIcon },
    { id: 'preview', label: t("markdown-editor.preview"), icon: EyeIcon },
  ] as const;
  const menuAction = (label: string, action: () => void, className?: string) =>
    <Menu.Item key={label} className={[menu.item, className].filter(Boolean).join(' ')} onClick={action}>{label}</Menu.Item>;
  const formatIcon = ({ id, label, icon: Glyph }: typeof structure[number] | typeof emphasis[number], className?: string) =>
    <Icon key={id} label={label} onClick={() => onFormat(id)} className={className}><Glyph size={18} /></Icon>;
  const levels = () => ([1, 2, 3, 4, 5, 6] as const).map(level =>
    menuAction(t("markdown-editor.heading", { level }), () => onFormat(level)));
  return <div className={s.toolbar} role="group" aria-label={t("markdown-editor.markdownToolbar")}>
    <div className={s.cluster}>
      <Icon label={t("markdown-editor.openFile")} onClick={onOpen}><FolderOpenIcon size={19} /></Icon>
      <Icon label={t("markdown-editor.undo")} onClick={undo} disabled={!canUndo}><ArrowUUpLeftIcon size={18} /></Icon>
      <Icon label={t("markdown-editor.redo")} onClick={redo} disabled={!canRedo}><ArrowUUpRightIcon size={18} /></Icon>
    </div>
    <div className={s.cluster}>
      <Dropdown label={t("markdown-editor.headingLevel")} icon={<><TextHIcon size={17} /><CaretDownIcon size={10} /></>} className={s.smallHide}>
        {menuAction(t("markdown-editor.bodyText"), () => onFormat('body'))}
        {levels()}
      </Dropdown>
      {emphasis.map(item => formatIcon(item, item.id === 'bold' ? undefined : s.smallHide))}
    </div>
    <div className={`${s.cluster} ${s.structure}`}>
      {structure.slice(0, 4).map(item => formatIcon(item))}
    </div>
    <div className={`${s.cluster} ${s.structure}`}>
      {structure.filter(item => item.id !== 'image' && item.id !== 'codeBlock').slice(4).map(item => formatIcon(item))}
    </div>
    <Dropdown label={t("markdown-editor.moreActions")} icon={<DotsThreeIcon size={21} weight="bold" />}>
      {menuAction(t("markdown-editor.findAndReplace"), onFind)}
      {menuAction(t("markdown-editor.image"), () => onFormat('image'))}
      {menuAction(t("markdown-editor.codeBlock"), () => onFormat('codeBlock'))}
      {menuAction(t("markdown-editor.horizontalRule"), () => onFormat('rule'))}
      <Menu.Group className={s.smallShow}>
        <Menu.GroupLabel className={menu.label}>{t("markdown-editor.textFormatting")}</Menu.GroupLabel>
        {menuAction(t("markdown-editor.bodyText"), () => onFormat('body'))}
        {levels()}
        {emphasis.slice(1).map(item => menuAction(item.label, () => onFormat(item.id)))}
      </Menu.Group>
      <Menu.Group className={s.structureMenu}>
        <Menu.GroupLabel className={menu.label}>{t("markdown-editor.structureAndInsertion")}</Menu.GroupLabel>
        {structure.filter(item => item.id !== 'image' && item.id !== 'codeBlock')
          .map(item => menuAction(item.label, () => onFormat(item.id)))}
      </Menu.Group>
      <Menu.Separator className={s.menuLine} />
      {menuAction(t("markdown-editor.clearDocument"), onClear)}
      {menuAction(t("markdown-editor.loadExample"), onSample)}
      <Menu.CheckboxItem className={menu.item} checked={allowImages} onCheckedChange={onImages}>
        <Menu.CheckboxItemIndicator className={s.check} aria-hidden="true">✓</Menu.CheckboxItemIndicator>
        {t("markdown-editor.allowRemoteImages")}
      </Menu.CheckboxItem>
    </Dropdown>
    <div className={s.viewCluster} role="group" aria-label={t("markdown-editor.documentViews")}>
      {views.map(({ id, label, icon: Glyph }) => <Icon key={id} label={label} pressed={mode === id} onClick={() => onMode(id)}><Glyph size={17} /></Icon>)}
    </div>
    <Icon label={fullscreen ? t("markdown-editor.exitFullscreen") : t("markdown-editor.fullscreen")} onClick={onFullscreen} pressed={fullscreen}>
      {fullscreen ? <CornersInIcon size={18} /> : <CornersOutIcon size={18} />}
    </Icon>
    <Dropdown label={t("markdown-editor.copyAndDownload")} icon={<DownloadSimpleIcon size={19} />} primary>
      <Menu.Item className={menu.item} onClick={() => onDeliver('md', false)}>{t("markdown-editor.copyMarkdown")}</Menu.Item>
      <Menu.Item className={menu.item} onClick={() => onDeliver('md', true)}>{t("markdown-editor.downloadMarkdown")}</Menu.Item>
      <Menu.Separator className={s.menuLine} />
      <Menu.Item className={menu.item} disabled={busy} onClick={() => onDeliver('html', false)}>{t("markdown-editor.copyHtml")}</Menu.Item>
      <Menu.Item className={menu.item} disabled={busy} onClick={() => onDeliver('html', true)}>{t("markdown-editor.downloadHtml")}</Menu.Item>
    </Dropdown>
  </div>;
}
