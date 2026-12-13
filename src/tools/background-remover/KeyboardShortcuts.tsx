import { InfoIcon } from '@phosphor-icons/react';
import { useId, useState } from 'react';
import type { PlainMessageKey, Translate } from '../../i18n/runtime';
import { IconButton } from '../../ui/Button';
import { Tooltip } from '../../ui/Tooltip';
import { editKeys, historyKeys } from '../image/preview-shortcuts';
import { editingTools } from './editing-tools';
import s from './BackgroundRemover.module.scss';

const commands: readonly (readonly [PlainMessageKey, string])[] = [
  ...editingTools.flatMap(({ label, shortcut }) => shortcut ? [[label, shortcut] as const] : []),
  ['background-remover.compare', editKeys.compare],
  ['background-remover.undo', historyKeys.undo.label],
  ['background-remover.redo', historyKeys.redo.label],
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
    <IconButton label={label} size="compact" variant="ghost" className={s.shortcutsTrigger}
      aria-describedby={open ? description : undefined}
      onClick={event => {
        if ('pointerType' in event.nativeEvent && event.nativeEvent.pointerType === 'touch') setOpen(true);
      }}>
      <InfoIcon size={20} aria-hidden />
    </IconButton>
  </Tooltip>;
}
