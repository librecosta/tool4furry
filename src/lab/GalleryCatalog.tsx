import { localizedPath } from '../i18n/locale';
import type { GalleryContext } from './GalleryExample';
import type { LabMessages } from './messages';
import styles from './GalleryCatalog.module.scss';

const available = [
  ['native', 'Native elements'],
  ['buttons', 'Button / IconButton'],
  ['menus', 'Dropdown Menu / Context Menu'],
  ['selection', 'SegmentedControl / Tabs / Checkbox / RadioGroup / Switch'],
  ['inputs', 'TextField / TextArea / NumberStepper / SelectField / Slider / Date & Time'],
  ['combobox', 'Combobox'],
  ['color', 'Color controls'],
  ['disclosure', 'Accordion / Collapsible'],
  ['overlays', 'Tooltip / Popover / Dialog / File Preview'],
  ['feedback', 'Toast / Inline Alert / Progress / Meter / Skeleton / Spinner / Empty State'],
  ['files', 'FileDropzone / FileTaskList / CreativeAssetPicker'],
  ['workbench', 'Form / Batch / Text / Canvas Workbench / Quick & Advanced / Comparison Divider / Canvas Preview Controls / Player (SeekBar) / MediaRangeTimeline'],
] as const;

type PlannedBasis = string | readonly [label: keyof LabMessages, tool: string];
type PlannedEntry = readonly [name: string, zhUse: string, enUse: string, basis?: PlannedBasis];
const backgroundRemover = ['galleryBackgroundRemover', 'background-remover'] as const;
const planned = [
  { group: 'Inputs', zh: '输入', entries: [
    ['Color Swatches', '从色块中选择预览或输出颜色。', 'Choose a preview or output color from swatches.', backgroundRemover],
    ['Multi Select', '从一个列表选择多个值。', 'Select several values from one list.', 'SelectField'],
    ['Tag Input / Chip', '输入、编辑并移除多个标签。', 'Enter, edit, and remove tags.'],
    ['Password Field', '为凭据输入提供明确的可见性开关。', 'Enter a credential with an explicit visibility control.', 'TextField'],
    ['OTP Input', '输入一次性验证码。', 'Enter a one-time verification code.'],
    ['Date Range Picker', '选择开始与结束日期。', 'Choose start and end dates.', 'DatePickerField'],
    ['Range Slider', '在一个轨道上调节两个边界。', 'Adjust two bounds on a single track.', 'SliderField'],
    ['Autocomplete', '提交自由文本或从异步建议中选择。', 'Submit free text or choose an asynchronous suggestion.', 'ComboboxField'],
  ] },
  { group: 'Actions', zh: '操作', entries: [
    ['Command Palette', '从工具集里搜索并执行操作。', 'Find and run a command from a set of tools.', 'ComboboxField'],
    ['Advanced Submenu', '按层级组织大量菜单操作。', 'Group menu actions in nested levels.', 'Dropdown Menu'],
    ['Shortcut Help', '展示页面可用快捷键和按键组合。', 'Discover keyboard commands available on a page.', backgroundRemover],
  ] },
  { group: 'Data display', zh: '数据展示', entries: [
    ['Table / Data Grid', '按列展示、浏览和操作结构化数据。', 'Browse and work with structured data in columns.', 'CSV/JSON Converter'],
    ['Tree View', '展开层级数据并移动选择。', 'Expand hierarchical data and navigate its nodes.', 'ZIP Manager / JSON Formatter'],
    ['Avatar', '展示人员或实体的简短身份。', 'Give a person or entity a compact visual identity.'],
    ['Status Badge', '紧凑显示状态标记。', 'Show a compact status label.'],
    ['Carousel', '逐项浏览横向作品或预设。', 'Browse work or presets in a horizontal sequence.', 'QR Code Generator'],
    ['Metric / Stat', '呈现具有上下文的关键数值。', 'Present a key number with context.', 'Color Contrast'],
    ['Chart', '比较数值及时间序列。', 'Compare values or time series.'],
  ] },
  { group: 'Navigation', zh: '导航', entries: [
    ['Breadcrumb', '定位当前层级并返回上级。', 'Locate the current level and return to a parent.'],
    ['Pagination', '在大结果集的各页之间移动。', 'Move between pages of a large result set.', 'Tool catalog / CSV/JSON Converter'],
    ['Stepper', '展示线性步骤及当前进度。', 'Show the current stage in a linear process.'],
  ] },
  { group: 'Overlays', zh: '浮层', entries: [
    ['Drawer / Sheet', '从边缘打开独立的辅助面板。', 'Open a supporting panel from a viewport edge.', 'Canvas Workbench'],
    ['Advanced Non-modal Overlay', '在保留背景操作时提供辅助浮层。', 'Show supporting controls while keeping the background usable.', 'HelpPopover'],
  ] },
  { group: 'Patterns', zh: '布局范式', entries: [
    ['Account Menu', '集中展示账户相关入口。', 'Bring account-related actions into one menu.', 'Dropdown Menu'],
    ['Resizable Panel', '调整并列工作区域的宽度。', 'Resize adjacent working regions.', 'SVG Converter'],
    ['Form Group', '组织有关联的字段与说明。', 'Group related fields and their instructions.', 'FieldFrame'],
    ['Multi-step Workflow', '在多个步骤之间保留任务进度。', 'Preserve task progress across multiple steps.'],
  ] },
] as const satisfies readonly { group: string; zh: string; entries: readonly PlannedEntry[] }[];

export default function GalleryCatalog({ locale, region, t }: GalleryContext) {
  const zh = locale === 'zh';
  return (
    <div className={styles.catalog} data-gallery-catalog>
      <section aria-labelledby="catalog-available">
        <h2 id="catalog-available">{zh ? '可用' : 'Available'}</h2>
        <ul className={styles.available}>
          {available.map(([id, name]) => <li key={id}><a href={`#${id}`}>{name}</a></li>)}
        </ul>
      </section>
      <section aria-labelledby="catalog-planned">
        <h2 id="catalog-planned">{zh ? '规划中' : 'Planned'}</h2>
        {planned.map(({ group, zh: category, entries }) => (
          <section className={styles.group} key={group}>
            <h3>{zh ? category : group}</h3>
            <dl className={styles.entries}>
              {(entries as readonly PlannedEntry[]).map(([name, zhUse, enUse, basis]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{zh ? zhUse : enUse}</dd>
                  {basis && <dd className={styles.basis}>{zh ? '可参考' : 'Existing basis'} · {typeof basis === 'string'
                    ? basis
                    : <a href={localizedPath(`/tools/${basis[1]}/`, region, locale)}>{t[basis[0]]}</a>}</dd>}
                </div>
              ))}
            </dl>
          </section>
        ))}
      </section>
    </div>
  );
}
