import type { Translate } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { InlineAlert } from '../../ui/InlineAlert';
import { Progress } from '../../ui/Progress';
import { SegmentedControl } from '../../ui/SegmentedControl';
import type { BadgeSide } from './badge-document';
import type { BadgeCutoutControls } from './use-badge-cutout';

const phases = {
  'preparing-resources': 'fursona-badge-workshop.cutoutResources',
  'initializing-model': 'fursona-badge-workshop.cutoutInitializing',
  'removing-background': 'fursona-badge-workshop.cutoutRunning',
  'preparing-result': 'fursona-badge-workshop.cutoutApplying',
} as const;

export function BadgeCutoutSettings({ cutout, side, t, locale }: {
  cutout: BadgeCutoutControls; side: BadgeSide; t: Translate; locale: string;
}) {
  const { status } = cutout;
  return <>
    <SegmentedControl label={t('fursona-badge-workshop.cutoutModel')} value={cutout.model} layout="fill" disabled={!!status}
      items={[
        { value: 'u2netp', label: t('fursona-badge-workshop.cutoutFast') },
        { value: 'birefnet', label: t('fursona-badge-workshop.cutoutFine') },
      ]} onValueChange={cutout.setModel} />
    {status ? <>
      <Progress label={t(phases[status.phase])} segments={status.progress?.segments} density="compact" locale={locale} />
      <Button size="compact" onClick={cutout.cancel}>{t('fursona-badge-workshop.cancelCutout')}</Button>
    </> : <Button size="compact" onClick={() => void cutout.run(side)}>{t('fursona-badge-workshop.cutout')}</Button>}
    {cutout.failed === side && <InlineAlert tone="danger" announce="polite">{t('fursona-badge-workshop.cutoutError')}</InlineAlert>}
  </>;
}
