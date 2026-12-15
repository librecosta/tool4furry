import { useState } from 'react';
import { Popover } from '@base-ui/react/popover';
import { CaretDownIcon, FunnelSimpleIcon } from '@phosphor-icons/react';
import type { Locale } from '../../i18n/locale';
import { translator } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { TextField } from '../../ui/TextField';
import { Tooltip } from '../../ui/Tooltip';
import { errorText } from '../general/ui';
import { formatPages, pageRange } from '../pdf/selection';
import type { ToolMode } from '../processing-state';
import s from './images.module.scss';

export function SelectionBar({ locale, count, pages, select, selectedOnly, onFilter, mode, onMode, busy }: {
  locale: Locale; count: number; pages: readonly number[]; select: (pages: number[]) => void;
  selectedOnly: boolean; onFilter: (value: boolean) => void;
  mode: ToolMode; onMode: (mode: ToolMode) => void; busy: boolean;
}) {
  const t = translator(locale);
  const [draft, setDraft] = useState<string>();
  const [error, setError] = useState<string>();
  const filterLabel = t(selectedOnly ? 'pdf-to-images.showAll' : 'pdf-to-images.showSelected');

  return <div className={s.toolbar}>
    <div className={s.choices}>
      <Button size="compact" disabled={busy || pages.length === count}
        onClick={() => select(Array.from({ length: count }, (_, index) => index))}>
        {t('pdf-pages.selectAll')}
      </Button>
      <Button size="compact" disabled={busy || !pages.length} onClick={() => select([])}>
        {t('pdf-pages.clearSelection')}
      </Button>
      <Popover.Root open={draft !== undefined} onOpenChange={open => {
        setDraft(open ? formatPages(pages) : undefined);
        setError(undefined);
      }}>
        <Popover.Trigger disabled={busy} render={<Button size="compact">
          {t('pdf-pages.pageRange')} <CaretDownIcon size={14} aria-hidden />
        </Button>} />
        <Popover.Portal>
          <Popover.Positioner className={s.positioner} align="start" collisionPadding={12} sideOffset={8}>
            <Popover.Popup aria-label={t('pdf-pages.pageRange')} className={s.popup}>
              <form className={s.range} onSubmit={event => {
                event.preventDefault();
                try {
                  select(pageRange(draft ?? '', count, 'document'));
                  setDraft(undefined);
                } catch (e) { setError(errorText(e, locale)); }
              }}>
                <TextField label={t('pdf-pages.pageRange')} onFocus={event => event.target.select()}
                  hint={t('pdf-to-images.order')} value={draft ?? ''} disabled={busy} error={error}
                  onChange={value => { setDraft(value); setError(undefined); }} />
                <Button type="submit" disabled={busy}>{t('pdf-to-images.apply')}</Button>
              </form>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </div>
    <div className={s.modes}>
      <Tooltip content={filterLabel}>
        <Button variant="ghost" size="compact" className={s.filter} aria-pressed={selectedOnly}
          disabled={!pages.length} onClick={() => onFilter(!selectedOnly)}>
          <FunnelSimpleIcon size={16} aria-hidden />
          {t('pdf-pages.selectedPages', { value: pages.length, count })}
        </Button>
      </Tooltip>
      <SegmentedControl<ToolMode> label={t('pdf-to-images.mode')} density="compact" value={mode} onValueChange={onMode}
        items={[{ value: 'quick', label: t('pdf-to-images.quick') }, { value: 'advanced', label: t('pdf-to-images.advanced') }]} />
    </div>
  </div>;
}
