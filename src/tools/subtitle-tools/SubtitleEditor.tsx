import { translator } from '../../i18n/runtime';
import { Dialog } from '@base-ui/react/dialog';
import { XIcon } from '@phosphor-icons/react';
import type { Locale } from '../../i18n/locale';
import { Button, IconButton } from '../../ui/Button';
import { TextAreaField, TextField } from '../../ui/TextField';
import { TextEditor } from '../../ui/text-editor/TextEditor';
import { ErrorText } from '../general/ui';
import dialog from '../../ui/ConfirmDialog.module.scss';
import controls from '../../ui/controls.module.scss';
import motion from '../../styles/motion.module.scss';
import s from './subtitle.module.scss';

type EditState = { dirty: boolean; error?: string };
export type SubtitleDraft = EditState & (
  | { kind: 'paste' | 'source'; value: string }
  | { kind: 'cue'; index: number; start: string; end: string; text: string }
);

export default function SubtitleEditor({ draft, open, locale, change, hide, cancel, apply }: {
  draft: SubtitleDraft;
  open: boolean;
  locale: Locale;
  change: (draft: SubtitleDraft) => void;
  hide: () => void;
  cancel: () => void;
  apply: () => void;
}) {
  const t = translator(locale);
  const title = draft.kind === 'cue'
    ? t("subtitle-tools.editCue", { value: ((draft.index + 1)) })
    : draft.kind === 'source' ? t("subtitle-tools.viewEditSource") : t("subtitle-tools.pasteSubtitleText");
  const update = (next: SubtitleDraft) => change({ ...next, dirty: true, error: undefined });

  return (
    <Dialog.Root open={open} onOpenChange={next => { if (!next) hide(); }}>
      <Dialog.Portal>
        <Dialog.Backdrop className={dialog.backdrop + ' ' + motion.backdrop} />
        <Dialog.Popup className={[dialog.popup, s.dialog, motion.dialog].join(' ')}>
          <header className={s.sectionHeading}>
            <Dialog.Title className={s.dialogTitle}>{title}</Dialog.Title>
            <Dialog.Close render={<IconButton variant="ghost" label={t("subtitle-tools.close")} className={controls.dialogClose}>
              <XIcon size={20} aria-hidden />
            </IconButton>} />
          </header>
          <Dialog.Description className={s.muted}>
            {draft.kind === 'cue'
              ? t("subtitle-tools.editTheOriginalTimesHereTheOverall")
              : draft.kind === 'source'
                ? t("subtitle-tools.theSourceUsesTheOriginalFormatAnd")
                : t("subtitle-tools.pasteSrtOrWebvttTextToDetect")}
          </Dialog.Description>
          {draft.kind === 'cue'
            ? <>
              <div className={s.cueFields}>
                <TextField label={t("subtitle-tools.startTime")} placeholder="00:00:00.000" spellCheck={false} value={draft.start}
                  onChange={start => update({ ...draft, start })} />
                <TextField label={t("subtitle-tools.endTime")} placeholder="00:00:00.000" spellCheck={false} value={draft.end}
                  onChange={end => update({ ...draft, end })} />
              </div>
              <TextAreaField label={t("subtitle-tools.cueText")} rows={4} value={draft.text} onChange={text => update({ ...draft, text })} />
            </>
            : <TextEditor ariaLabel={t("subtitle-tools.subtitleSource")} value={draft.value} onChange={value => update({ ...draft, value })} className={s.sourceEditor} />}
          <ErrorText error={draft.error} />
          <div className={dialog.actions}>
            <Button variant="ghost" onClick={cancel}>{t("subtitle-tools.cancel")}</Button>
            <Button variant="primary" onClick={apply}>{draft.kind === 'cue' ? t("subtitle-tools.saveCue") : t("subtitle-tools.apply")}</Button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
