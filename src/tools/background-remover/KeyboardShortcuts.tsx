import { KeyboardIcon } from '@phosphor-icons/react';
import { Popover } from '@base-ui/react/popover';
import type { PlainMessageKey, Translate } from '../../i18n/runtime';
import motion from '../../styles/motion.module.scss';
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
  return <Popover.Root>
    <Tooltip content={label}>
      <Popover.Trigger render={<IconButton label={label} size="sm" variant="ghost">
        <KeyboardIcon size={20} aria-hidden />
      </IconButton>} />
    </Tooltip>
    <Popover.Portal>
      <Popover.Positioner align="end" sideOffset={8} collisionPadding={12} className={s.shortcutsPositioner}>
        <Popover.Popup className={`${s.shortcuts} ${motion.dialog}`}>
          <Popover.Title>{label}</Popover.Title>
          <dl>
            {commands.map(([key, combination]) => <div key={key}>
              <dt>{t(key)}</dt><dd><kbd>{combination}</kbd></dd>
            </div>)}
          </dl>
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>;
}
