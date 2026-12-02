import type { Locale } from '../../i18n/locale';
import { translator } from '../../i18n/runtime';
import type { ComparisonLabels } from './ImageComparisonDialog';

export function getImagePreviewMessages(locale: Locale): ComparisonLabels {
  const t = translator(locale);
  return {
    preview: t('image.preview'),
    original: t('image.original'),
    output: t('image.output'),
    compare: t('image.compare'),
    closePreview: t('image.closePreview'),
    maximizePreview: t('image.maximizePreview'),
    restorePreview: t('image.restorePreview'),
    previewToggle: t('image.previewToggle'),
    outputUnavailable: t('image.outputUnavailable'),
    viewer: {
      fit: t('image.viewer.fit'),
      actual: t('image.viewer.actual'),
      zoomIn: t('image.viewer.zoomIn'),
      zoomOut: t('image.viewer.zoomOut'),
      reset: t('image.viewer.reset'),
      viewport: t('image.viewer.viewport'),
      instructions: t('image.viewer.instructions'),
      loading: t('image.viewer.loading'),
      error: t('image.viewer.error'),
    },
  };
}
