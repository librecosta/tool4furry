import { translator } from '../../i18n/runtime';
import { Popover } from '@base-ui/react/popover';
import { SlidersHorizontalIcon } from '@phosphor-icons/react';
import { Button } from '../../ui/Button';
import { CheckboxField } from '../../ui/CheckboxField';
import { SelectField, type SelectOption } from '../../ui/SelectField';
import form from '../../workbench/form-tool-layout.module.scss';

import type { ToolProps } from '../types';
import { type CsvSettings, type Direction, type JsonSettings } from './settings';
import s from './tabular.module.scss';

type Labels = ToolProps['locale'];

export function Segments<T extends string>({ label, value, choices, onChange }: {
  label: string;
  value: T;
  choices: readonly (readonly [T, string])[];
  onChange: (next: T) => void;
}) {
  return <div className={form.segmented + ' ' + s.segments} role="group" aria-label={label}>
    {choices.map(([id, name]) => <Button key={id} size="sm" variant="ghost" aria-pressed={id === value}
      className={form.segment + (id === value ? ' ' + form.segmentSelected : '')}
      onClick={() => onChange(id)}>{name}</Button>)}
  </div>;
}

export function ConversionControls({ locale, direction, csv, json, onDirection, setCsv, setJson }: {
  locale: Labels;
  direction: Direction;
  csv: CsvSettings;
  json: JsonSettings;
  onDirection: (value: Direction) => void;
  setCsv: (values: Partial<CsvSettings>) => void;
  setJson: (values: Partial<JsonSettings>) => void;
}) {
  const t = translator(locale);
  const fromCsv = direction === 'csv-json';
  const settings = fromCsv ? csv : json;
  const options: SelectOption[] = [
    { value: ',', label: t("csv-json-converter.comma2") },
    { value: ';', label: t("csv-json-converter.semicolon2") },
    { value: '\t', label: 'Tab' },
    { value: '|', label: t("csv-json-converter.pipe2") },
  ];
  if (fromCsv) options.unshift({ value: 'auto', label: t("csv-json-converter.autoDetectDelimiter") });
  const more = t("csv-json-converter.moreSettings");
  return <div className={s.toolbar}>
    <Segments label={t("csv-json-converter.conversionDirection")} value={direction} onChange={onDirection}
      choices={[[ 'csv-json', 'CSV → JSON' ], ['json-csv', 'JSON → CSV']]} />
    <div className={s.inlineSelect}>
      <SelectField label={t("csv-json-converter.delimiter2")} appearance="quiet" value={settings.delimiter} options={options}
        onValueChange={value => fromCsv ? setCsv({ delimiter: value as CsvSettings['delimiter'] })
          : setJson({ delimiter: value as JsonSettings['delimiter'] })} />
    </div>
    <CheckboxField label={fromCsv ? t("csv-json-converter.firstRowIsHeaders") : t("csv-json-converter.includeHeaders")}
      checked={settings.header} onCheckedChange={header => fromCsv ? setCsv({ header }) : setJson({ header })} />
    {fromCsv && <div className={s.inlineSelect}>
      <SelectField label={t("csv-json-converter.dataTypes")} appearance="quiet" value={csv.infer ? 'infer' : 'string'}
        options={[{ value: 'string', label: t("csv-json-converter.keepStrings") }, { value: 'infer', label: t("csv-json-converter.inferTypes") }]}
        onValueChange={value => setCsv({ infer: value === 'infer' })} />
    </div>}
    <Popover.Root>
      <Popover.Trigger render={<Button variant="ghost" size="sm" className={s.more} />}>
        <SlidersHorizontalIcon size={17} aria-hidden="true" />{more}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner className={s.positioner} sideOffset={7} align="end" collisionPadding={12}>
          <Popover.Popup className={s.options}>
            <Popover.Title className={s.optionTitle}>{more}</Popover.Title>
            {fromCsv ? <>
              <SelectField label={t("csv-json-converter.jsonStructure")} appearance="quiet" value={csv.shape}
                options={[{ value: 'objects', label: t("csv-json-converter.arrayOfObjects") }, { value: 'arrays', label: t("csv-json-converter.arrayOfArrays") }]}
                onValueChange={value => setCsv({ shape: value as CsvSettings['shape'] })} />
              <SelectField label={t("csv-json-converter.emptyFields")} appearance="quiet" value={csv.emptyNull ? 'null' : 'empty'}
                options={[{ value: 'empty', label: t("csv-json-converter.emptyString") }, { value: 'null', label: 'null' }]}
                onValueChange={value => setCsv({ emptyNull: value === 'null' })} />
              <SelectField label={t("csv-json-converter.jsonIndentation")} appearance="quiet" value={String(csv.indent)}
                options={[{ value: '2', label: t("csv-json-converter.2Spaces") }, { value: '4', label: t("csv-json-converter.4Spaces") }, { value: '0', label: t("csv-json-converter.minified") }]}
                onValueChange={value => setCsv({ indent: Number(value) as CsvSettings['indent'] })} />
              {csv.infer && <p className={s.hint}>{t("csv-json-converter.infersLowercaseBooleansAndSafelyRepresentableDecimal")}</p>}
            </> : <>
              <CheckboxField label={t("csv-json-converter.flattenNestedObjects")} checked={json.flatten}
                onCheckedChange={flatten => setJson({ flatten })} />
              <SelectField label={t("csv-json-converter.lineEndings")} appearance="quiet" value={json.newline === '\n' ? 'LF' : 'CRLF'}
                options={[{ value: 'CRLF', label: 'CRLF' }, { value: 'LF', label: 'LF' }]}
                onValueChange={value => setJson({ newline: value === 'LF' ? '\n' : '\r\n' })} />
              <CheckboxField label={t("csv-json-converter.addUtf8Bom")} checked={json.bom} onCheckedChange={bom => setJson({ bom })} />
              <CheckboxField label={t("csv-json-converter.excelFormulaProtection")} checked={json.escapeFormulae}
                onCheckedChange={escapeFormulae => setJson({ escapeFormulae })}
                hint={t("csv-json-converter.prefixesFormulaLikeHeadersAndCellsWith")} />
              <p className={s.hint}>{t("csv-json-converter.missingFieldsAndNullBothBecomeEmpty")}</p>
            </>}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  </div>;
}
