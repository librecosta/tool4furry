import { useState } from 'react';
import { getLocalized } from '../i18n/localized';
import { CheckboxField } from '../ui/CheckboxField';
import { Accordion, Collapsible } from '../ui/Disclosure';
import { SelectField } from '../ui/SelectField';
import { TextField } from '../ui/TextField';
import { GalleryExample, type GalleryContext } from './GalleryExample';

const messages = {
  zh: {
    settings: '工作区设置', appearance: '外观', appearanceLabel: '预览标题', export: '导出设置',
    advanced: '高级选项（不可用）', advancedInfo: '此演示暂不开放高级设置。',
    multiple: '允许同时展开多个设置区', preset: '输出预设', output: '显示输出预设',
  },
  en: {
    settings: 'Workspace settings', appearance: 'Appearance', appearanceLabel: 'Preview title', export: 'Export settings',
    advanced: 'Advanced options (unavailable)', advancedInfo: 'Advanced settings are unavailable in this example.',
    multiple: 'Allow multiple sections to stay open', preset: 'Output preset', output: 'Show output preset',
  },
};

function DraftTitle({ label, initial }: { label: string; initial: string }) {
  const [title, setTitle] = useState(initial);
  return <TextField label={label} value={title} onChange={setTitle} />;
}

const formats = [
  { value: 'png', label: 'PNG' }, { value: 'jpeg', label: 'JPEG' }, { value: 'webp', label: 'WebP' },
];

export function DisclosureExamples(props: GalleryContext) {
  const copy = getLocalized(messages, props.locale);
  const [sections, setSections] = useState<string[]>(['appearance']);
  const [multiple, setMultiple] = useState(false);
  const [open, setOpen] = useState(false);
  const [format, setFormat] = useState('png');
  const [outputFormat, setOutputFormat] = useState('webp');
  return (
    <>
      <GalleryExample {...props} title="Accordion" consumers={[]}
        source={['src/ui/Disclosure.tsx', 'src/ui/Disclosure.module.scss']}
        snippet={'<Accordion label="Settings" items={sections} value={openSections}\n  onValueChange={setOpenSections} multiple={allowMultiple} />'}>
        <Accordion label={copy.settings} value={sections} onValueChange={setSections} multiple={multiple}
          items={[
            { value: 'appearance', title: copy.appearance,
              content: <DraftTitle label={copy.appearanceLabel} initial={props.t.sampleLabel} /> },
            { value: 'export', title: copy.export,
              content: <SelectField label={copy.preset} value={format} onValueChange={setFormat} options={formats} /> },
            { value: 'advanced', title: copy.advanced, content: copy.advancedInfo, disabled: true },
          ]} />
        <CheckboxField label={copy.multiple} checked={multiple} onCheckedChange={next => {
          setMultiple(next);
          if (!next) setSections(current => current.slice(-1));
        }} />
      </GalleryExample>
      <GalleryExample {...props} title="Collapsible" consumers={[]}
        source={['src/ui/Disclosure.tsx', 'src/ui/Disclosure.module.scss']}
        snippet={'<Collapsible label="Output preset" open={open} onOpenChange={setOpen}>\n  <SelectField {...formatField} />\n</Collapsible>'}>
        <Collapsible label={copy.output} open={open} onOpenChange={setOpen}>
          <SelectField label={copy.preset} value={outputFormat} onValueChange={setOutputFormat} options={formats} />
        </Collapsible>
      </GalleryExample>
    </>
  );
}
