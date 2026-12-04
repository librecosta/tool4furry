import { InfoIcon } from '@phosphor-icons/react';
import { useId, useState } from 'react';
import type { PlainMessageKey, Translate } from '../../i18n/runtime';
import { IconButton } from '../../ui/Button';
import { Tooltip } from '../../ui/Tooltip';
import { compareShortcut, editingTools } from './editing-tools';
import s from './BackgroundRemover.module.scss';

const commands: readonly (readonly [PlainMessageKey, string])[] = [
  ...editingTools.flatMap(({ label, shortcut }) => shortcut ? [[label, shortcut] as const] : []),
  ['background-remover.compare', compareShortcut],
  ['background-remover.shortcut.pan', 'Space'],
  ['background-remover.brushSize', '[ / ]'],
  ['background-remover.hardness', 'Shift+[ / Shift+]'],
  ['background-remover.shortcut.apply', 'Enter'],
  ['background-remover.shortcut.cancel', 'Esc'],
  ['background-remover.undo', 'Ctrl/⌘+Z'],
  ['background-remover.redo', 'Ctrl/⌘+Shift+Z / Ctrl+Y'],
  ['background-remover.shortcut.zoom', '+ / − / 0 / 1'],
];

export function KeyboardShortcuts({ t }: { t: Translate }) {
  const label = t('background-remover.shortcuts');
  const description = useId();
  const [open, setOpen] = useState(false);
  return <Tooltip open={open} onOpenChange={setOpen} popupClassName={s.shortcuts} content={<div id={description} role="tooltip">
    <strong>{label}</strong>
    <dl>
      {commands.map(([key, combination]) => <div key={key}>
        <dt>{t(key)}</dt><dd><kbd>{combination}</kbd></dd>
      </div>)}
    </dl>
  </div>}>
    <IconButton label={label} size="sm" variant="ghost" className={s.shortcutsTrigger}
      aria-describedby={open ? description : undefined}
      onClick={event => {
        if ('pointerType' in event.nativeEvent && event.nativeEvent.pointerType === 'touch') setOpen(true);
      }}>
      <InfoIcon size={20} aria-hidden />
    </IconButton>
  </Tooltip>;
}
