import { ArrowsInIcon, ArrowsOutIcon, ArrowCounterClockwiseIcon, FileImageIcon, FileJpgIcon, FilePngIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import type { Translate } from '../../i18n/runtime';
import { IconButton } from '../../ui/Button';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { Tooltip } from '../../ui/Tooltip';
import type { ExportSettings } from './removal-image';
import s from './BackgroundRemover.module.scss';

const formats = [
  ['jpeg', 'JPG', FileJpgIcon],
  ['png', 'PNG', FilePngIcon],
  ['webp', 'WebP', FileImageIcon],
] as const;

export function WorkspaceActions({ t, canReset, canExport, fullscreen, onReset, onFullscreen, onExport }: {
  t: Translate; canReset: boolean; canExport: boolean; fullscreen: boolean;
  onReset: () => void; onFullscreen: () => void; onExport: (format: ExportSettings['format']) => void;
}) {
  const [confirmReset, setConfirmReset] = useState(false);
  const reset = t('background-remover.resetEdits');
  const screen = t(fullscreen ? 'background-remover.exitFullscreen' : 'background-remover.fullscreen');
  const ScreenIcon = fullscreen ? ArrowsInIcon : ArrowsOutIcon;

  return <div className={s.quickActions} role="group" aria-label={t('background-remover.workspaceActions')}>
    <ConfirmDialog open={confirmReset} onOpenChange={setConfirmReset} title={reset}
      description={t('background-remover.resetEditsHint')} confirmLabel={reset} cancelLabel={t('background-remover.cancel')}
      onConfirm={onReset} trigger={<IconButton size="compact" label={reset} title={reset} variant="ghost" disabled={!canReset}>
        <ArrowCounterClockwiseIcon size={18} aria-hidden />
      </IconButton>} />
    <Tooltip content={screen}>
      <IconButton size="compact" label={screen} variant="ghost" aria-pressed={fullscreen} onClick={onFullscreen}><ScreenIcon size={18} aria-hidden /></IconButton>
    </Tooltip>
    <span className={s.quickDivider} aria-hidden />
    {formats.map(([format, name, Icon]) => {
      const label = t('background-remover.quickExport', { format: name });
      return <Tooltip key={format} content={label}>
        <IconButton size="compact" label={label} variant="ghost" disabled={!canExport} onClick={() => onExport(format)}><Icon size={18} aria-hidden /></IconButton>
      </Tooltip>;
    })}
  </div>;
}
