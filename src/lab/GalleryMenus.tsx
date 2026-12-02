import { useState } from 'react';
import { CopyIcon, DotsThreeIcon, DownloadSimpleIcon, PencilSimpleIcon, TrashIcon } from '@phosphor-icons/react';
import { getLocalized } from '../i18n/localized';
import { saveBlob } from '../tools/general/ui';
import { ContextMenu, DropdownMenu, MenuItem, MenuSeparator } from '../ui/ActionMenu';
import { Button, IconButton } from '../ui/Button';
import { useToast } from '../ui/Toast';
import { GalleryExample, type GalleryContext } from './GalleryExample';
import s from './GalleryMenus.module.scss';

const messages = {
  zh: {
    fileActions: '示例文件操作', copy: '复制名称', download: '下载示例文件', rename: '重命名',
    remove: '移除', restore: '恢复示例文件', removed: '已移除示例文件。', copied: '名称已复制。',
    copyFailed: '无法访问剪贴板。', area: '预览区', open: '打开操作菜单',
    contextHint: '右键点击预览区，或聚焦后按 Shift+F10。', count: '示例份数', duplicate: '再复制一份', paste: '粘贴',
    markdownEditor: 'Markdown 编辑器',
  },
  en: {
    fileActions: 'Example file actions', copy: 'Copy name', download: 'Download example file', rename: 'Rename',
    remove: 'Remove', restore: 'Restore example file', removed: 'Example file removed.', copied: 'Name copied.',
    copyFailed: 'The clipboard is unavailable.', area: 'Preview area', open: 'Open actions menu',
    contextHint: 'Right-click the preview, or focus it and press Shift+F10.', count: 'Example copies', duplicate: 'Duplicate', paste: 'Paste',
    markdownEditor: 'Markdown Editor',
  },
};

const exampleName = 'preview.txt';
const alternateName = 'preview-renamed.txt';

export function MenuExamples(props: GalleryContext) {
  const copy = getLocalized(messages, props.locale);
  const toast = useToast();
  const [name, setName] = useState(exampleName);
  const [removed, setRemoved] = useState(false);
  const [count, setCount] = useState(1);
  async function copyName(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      toast.notify({ type: 'success', title: copy.copied });
    } catch {
      toast.notify({ type: 'error', title: copy.copyFailed });
    }
  }
  const duplicate = () => setCount(value => value + 1);
  const removeCopy = () => setCount(value => Math.max(0, value - 1));
  const actions = (
    <>
      <MenuItem label={copy.duplicate} onSelect={duplicate} shortcut="D" />
      <MenuItem label={copy.copy} onSelect={() => void copyName(exampleName)} shortcut="C" />
      <MenuItem label={copy.paste} disabled />
      <MenuSeparator />
      <MenuItem label={copy.remove} intent="danger" onSelect={removeCopy} shortcut="Delete" disabled={count === 0} />
    </>
  );

  return (
    <>
      <GalleryExample {...props} title="Dropdown Menu"
        source={['src/ui/ActionMenu.tsx', 'src/styles/menu.module.scss']}
        consumers={[[copy.markdownEditor, 'markdown-editor']]}
        snippet={'<DropdownMenu trigger={<Button>File actions</Button>}>\n  <MenuItem label="Rename" onSelect={rename} />\n</DropdownMenu>'}>
        <div className={s.fileRow}>
          <span role="status">{removed ? copy.removed : name}</span>
          <DropdownMenu trigger={<IconButton label={copy.fileActions} size="sm">
            <DotsThreeIcon size={20} weight="bold" aria-hidden />
          </IconButton>}>
            <MenuItem label={copy.copy} onSelect={() => void copyName(name)} icon={<CopyIcon size={16} />} disabled={removed} />
            <MenuItem label={copy.download} icon={<DownloadSimpleIcon size={16} />} disabled={removed}
              onSelect={() => saveBlob(new Blob(['Tool4Furry example\n'], { type: 'text/plain' }), name)} />
            <MenuItem label={copy.rename} icon={<PencilSimpleIcon size={16} />} disabled={removed}
              onSelect={() => setName(current => current === exampleName ? alternateName : exampleName)} />
            <MenuSeparator />
            {removed
              ? <MenuItem label={copy.restore} onSelect={() => setRemoved(false)} />
              : <MenuItem label={copy.remove} icon={<TrashIcon size={16} />} intent="danger" onSelect={() => setRemoved(true)} />}
          </DropdownMenu>
        </div>
      </GalleryExample>
      <GalleryExample {...props} title="Context Menu" consumers={[]}
        source={['src/ui/ActionMenu.tsx', 'src/styles/menu.module.scss']}
        snippet={'<ContextMenu label="Preview actions" actions={menuItems}>\n  <Preview />\n</ContextMenu>\n<DropdownMenu trigger={<Button>Open actions menu</Button>}>\n  {menuItems}\n</DropdownMenu>'}>
        <ContextMenu label={copy.area} className={s.target} actions={actions} onKeyDown={event => {
          if (event.target !== event.currentTarget || event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
          switch (event.key.toLowerCase()) {
            case 'd': duplicate(); break;
            case 'c': void copyName(exampleName); break;
            case 'delete': removeCopy(); break;
            default: return;
          }
          event.preventDefault();
        }}>
          <span role="status">{copy.count} {count}</span>
          <p className={s.note}>{copy.contextHint}</p>
        </ContextMenu>
        <div className={s.alternative}>
          <DropdownMenu trigger={<Button size="sm">{copy.open}</Button>}>
            {actions}
          </DropdownMenu>
        </div>
      </GalleryExample>
    </>
  );
}
