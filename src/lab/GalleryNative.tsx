import { useState } from 'react';
import { CheckCircleIcon, FileArrowDownIcon, MagnifyingGlassIcon, WarningIcon } from '@phosphor-icons/react';
import { TextAreaField, TextField } from '../ui/TextField';
import { GalleryExample, type GalleryContext } from './GalleryExample';
import s from './UILab.module.scss';

export function GalleryNative(props: GalleryContext) {
  const { t, locale } = props;
  const zh = locale === 'zh';
  const [name, setName] = useState('');
  const [query, setQuery] = useState('');
  const [notes, setNotes] = useState('Soft Slate · Lavender\nUnicode: 中文, 日本語, 한글');
  const disclosure = zh ? '展开原生控件' : 'Show native controls';
  return (
    <>
      <GalleryExample {...props} wide title={zh ? '文本与字段' : 'Text and fields'}
        source={['src/styles/_native-elements.scss', 'src/ui/TextField.tsx', 'src/ui/text-editor/TextEditor.tsx']}
        consumers={[[t.galleryImageConverter, 'image-converter'], [t.galleryRegexTester, 'regex-tester']]}
        snippet={'<TextField autoComplete="given-name" value={name} onChange={setName} />\n<TextAreaField value={notes} onChange={setNotes} />'}>
        <p className={s.description}>{zh ? '选中这段文字，或在下方字段检查高亮、光标和调整手柄。' : 'Select this text or use the fields to inspect highlighting, the caret, and the resize handle.'}</p>
        <form className={s.fieldGrid} data-gallery-native onSubmit={event => event.preventDefault()}>
          <TextField label={zh ? '名字' : 'First name'} name="given-name" placeholder={zh ? '输入名字' : 'Enter a first name'}
            value={name} onChange={setName} autoComplete="given-name" />
          <TextField label={zh ? '原生搜索' : 'Native search'} type="search" name="query" placeholder={zh ? '搜索' : 'Search'}
            value={query} onChange={setQuery} />
          <div className={s.wide}>
            <TextAreaField label={t.notes} value={notes} onChange={setNotes} rows={3} />
          </div>
        </form>
      </GalleryExample>
      <GalleryExample {...props} wide title={zh ? '浏览器控件' : 'Browser controls'}
        source={['src/styles/_native-elements.scss']}
        consumers={[[t.galleryZipManager, 'zip-manager']]}
        snippet={'<details>\n  <summary>Options</summary>\n  <label>Allow preview <input type="checkbox" /></label>\n</details>'}>
        <details className={s.nativeDetails}>
          <summary>{disclosure}</summary>
          <label><input type="checkbox" defaultChecked /> {zh ? '自动预览' : 'Automatic preview'}</label>
          <label>{zh ? '数量' : 'Quantity'} <input type="number" min="1" max="8" defaultValue={2} /></label>
          <label>{zh ? '文件' : 'File'} <input type="file" /></label>
          <label>{zh ? '原生进度' : 'Native progress'} <progress max={100} value={60}>60%</progress></label>
          <label>{zh ? '原生用量' : 'Native usage'} <meter min={0} max={100} low={60} high={90} optimum={0} value={82}>82%</meter></label>
        </details>
      </GalleryExample>
    </>
  );
}

export function GalleryIconography(props: GalleryContext) {
  const { t, locale } = props;
  const zh = locale === 'zh';
  return (
    <GalleryExample {...props} wide title="Phosphor Icons" source={['src/ui/Button.tsx', 'src/ui/Toast.tsx']}
      consumers={[[t.galleryImageConverter, 'image-converter'], [t.galleryQrGenerator, 'qr-code-generator']]}
      snippet={'<IconButton label="Download">\n  <FileArrowDownIcon size={20} aria-hidden="true" />\n</IconButton>'}>
      <ul className={s.iconography}>
        <li><FileArrowDownIcon size={22} aria-hidden="true" />{zh ? '下载' : 'Download'}</li>
        <li><MagnifyingGlassIcon size={22} aria-hidden="true" />{zh ? '搜索' : 'Search'}</li>
        <li><CheckCircleIcon size={22} aria-hidden="true" className={s.positiveIcon} />{zh ? '成功' : 'Success'}</li>
        <li><WarningIcon size={22} aria-hidden="true" className={s.warningIcon} />{zh ? '警告' : 'Warning'}</li>
      </ul>
    </GalleryExample>
  );
}
