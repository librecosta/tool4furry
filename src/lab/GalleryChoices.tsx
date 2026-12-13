import { useState } from 'react';
import { getLocalized } from '../i18n/localized';
import { avatarCropperDefinition } from '../tools/avatar-cropper/definition';
import { ComboboxField } from '../ui/ComboboxField';
import { RadioGroupField } from '../ui/RadioGroupField';
import { SwitchField } from '../ui/SwitchField';
import { GalleryExample, type GalleryContext } from './GalleryExample';
import styles from './UILab.module.scss';

const messages = {
  en: {
    livePreview: 'Live preview',
    livePreviewHint: 'Update the preview automatically.',
    metadata: 'Preserve metadata',
    metadataHint: 'Keep metadata in exported files.',
    highQuality: 'High quality',
    disabled: 'Currently unavailable.',
    previewSpeed: 'Preview frequency',
    auto: 'Automatic',
    manual: 'On demand',
    quality: 'Export quality',
    fast: 'Fast',
    fastHint: 'Smaller files and quicker processing.',
    balanced: 'Balanced',
    balancedHint: 'Recommended for everyday use.',
    maximum: 'Maximum',
    maximumHint: 'Preserve as much detail as possible.',
    fontFamily: 'Font family',
    fontHint: 'Choose a font from the list. Search also matches names in Chinese.',
    searchFonts: 'Search fonts',
    clear: 'Clear search',
    empty: 'No matching fonts.',
    proofFont: 'Proofing font',
    chooseFont: 'Choose a font',
    fontError: 'Choose an available font before exporting.',
  },
  zh: {
    livePreview: '实时预览',
    livePreviewHint: '自动更新预览。',
    metadata: '保留元数据',
    metadataHint: '在导出文件中保留元数据。',
    highQuality: '高质量模式',
    disabled: '暂不可用。',
    previewSpeed: '预览频率',
    auto: '自动更新',
    manual: '按需更新',
    quality: '导出质量',
    fast: '快速',
    fastHint: '缩小文件体积，缩短处理时间。',
    balanced: '均衡',
    balancedHint: '适合日常使用。',
    maximum: '最高质量',
    maximumHint: '尽可能保留细节。',
    fontFamily: '字体系列',
    fontHint: '从列表中选择字体，也可以搜索中文字体名称。',
    searchFonts: '搜索字体',
    clear: '清空搜索',
    empty: '没有匹配的字体。',
    proofFont: '校样字体',
    chooseFont: '选择字体',
    fontError: '请先选择可用的字体再导出。',
  },
} as const;

function copy(locale: GalleryContext['locale']) {
  return messages[locale === 'zh' ? 'zh' : 'en'];
}

export function SwitchDemo(props: GalleryContext) {
  const t = copy(props.locale);
  const [preview, setPreview] = useState(true);
  const [metadata, setMetadata] = useState(false);
  return (
    <GalleryExample {...props} title="Switch"
      source={['src/ui/SwitchField.tsx', 'src/ui/SwitchField.module.scss']} consumers={[]}
      snippet={'<SwitchField label="Live preview" checked={preview}\n  onCheckedChange={setPreview} hint="Update the preview automatically." />'}>
      <SwitchField label={t.livePreview} hint={t.livePreviewHint} checked={preview} onCheckedChange={setPreview} />
      <SwitchField label={t.metadata} hint={t.metadataHint} checked={metadata} onCheckedChange={setMetadata} />
      <SwitchField label={t.highQuality} hint={t.disabled} checked disabled onCheckedChange={() => {}} />
    </GalleryExample>
  );
}

export function RadioDemo(props: GalleryContext) {
  const t = copy(props.locale);
  const [quality, setQuality] = useState('balanced');
  const [preview, setPreview] = useState('auto');
  const options = [
    { value: 'fast', label: t.fast, hint: t.fastHint },
    { value: 'balanced', label: t.balanced, hint: t.balancedHint },
    { value: 'maximum', label: t.maximum, hint: t.maximumHint },
  ];
  const frequencies = [
    { value: 'auto', label: t.auto },
    { value: 'manual', label: t.manual, disabled: true },
  ];
  return (
    <GalleryExample {...props} title="Radio Group"
      source={['src/ui/RadioGroupField.tsx', 'src/ui/RadioGroupField.module.scss']} consumers={[]}
      snippet={'<RadioGroupField label="Export quality" value={quality}\n  onValueChange={setQuality} options={options} />'}>
      <div className={styles.fieldGrid}>
        <RadioGroupField label={t.quality} value={quality} onValueChange={setQuality} options={options} />
        <RadioGroupField label={t.previewSpeed} value={preview} onValueChange={setPreview} options={frequencies}
          orientation="horizontal" />
      </div>
    </GalleryExample>
  );
}

const fonts = [
  { value: 'dm-sans', label: 'DM Sans' },
  { value: 'inter', label: 'Inter' },
  { value: 'jetbrains-mono', label: 'JetBrains Mono' },
  { value: 'fira-code', label: 'Fira Code' },
  { value: 'noto-sans', label: 'Noto Sans' },
  { value: 'ibm-plex-mono', label: 'IBM Plex Mono' },
  { value: 'noto-sans-sc', label: '思源黑体 Noto Sans SC' },
  { value: 'noto-serif-tc', label: '思源宋體 Noto Serif TC' },
  { value: 'system-monospace', label: 'System monospace' },
  { value: 'archived-font', label: 'Archived font', disabled: true },
];

export function ComboboxDemo(props: GalleryContext) {
  const t = copy(props.locale);
  const [font, setFont] = useState('inter');
  const [proofFont, setProofFont] = useState('');
  const search = { options: fonts, searchLabel: t.searchFonts, clearLabel: t.clear, emptyLabel: t.empty };
  return (
    <GalleryExample {...props} title="Combobox" wide
      source={['src/ui/ComboboxField.tsx', 'src/ui/ComboboxField.module.scss', 'src/ui/SelectField.module.scss']}
      consumers={[[getLocalized(avatarCropperDefinition.copy, props.locale).title, avatarCropperDefinition.slug]]}
      snippet={'<ComboboxField label="Font family" value={font} onValueChange={setFont}\n  options={fonts} searchLabel="Search fonts"\n  clearLabel="Clear search" emptyLabel="No matching fonts." />'}>
      <div className={styles.fieldGrid}>
        <ComboboxField {...search} label={t.fontFamily} value={font} onValueChange={setFont} hint={t.fontHint} />
        <ComboboxField {...search} label={t.proofFont} value={proofFont} onValueChange={setProofFont}
          error={proofFont ? undefined : t.fontError} placeholder={t.chooseFont} />
      </div>
    </GalleryExample>
  );
}
