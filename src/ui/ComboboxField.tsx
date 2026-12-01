import { Combobox } from '@base-ui/react/combobox';
import { CaretDownIcon, CheckIcon, MagnifyingGlassIcon, XIcon } from '@phosphor-icons/react';
import { useRef, useState } from 'react';
import { FieldFrame, useField, type FieldProps } from './Field';
import type { SelectOption } from './SelectField';
import controls from './controls.module.scss';
import selectStyles from './SelectField.module.scss';
import styles from './ComboboxField.module.scss';

export interface ComboboxFieldProps extends FieldProps {
  value: string;
  onValueChange: (value: string) => void;
  options: readonly SelectOption[];
  placeholder?: string;
  searchLabel: string;
  searchPlaceholder?: string;
  clearLabel: string;
  emptyLabel: string;
  name?: string;
}

export function ComboboxField({
  value,
  onValueChange,
  options,
  placeholder,
  searchLabel,
  searchPlaceholder = searchLabel,
  clearLabel,
  emptyLabel,
  name,
  ...field
}: ComboboxFieldProps) {
  const ids = useField(field);
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const selected = options.find(option => option.value === value) ?? null;
  const valueId = `${ids.id}-value`;

  return (
    <FieldFrame {...field} ids={ids}>
      <Combobox.Root<SelectOption>
        items={options}
        value={selected}
        onValueChange={(next, details) => {
          // The popup's clear button clears only the query.
          if (details.reason === 'clear-press') details.cancel();
          else if (next?.value !== value) onValueChange(next?.value ?? '');
        }}
        inputValue={query}
        onInputValueChange={setQuery}
        onOpenChangeComplete={open => { if (!open) setQuery(''); }}
        name={name}
        disabled={field.disabled}
        required={field.required}
      >
        <Combobox.Trigger
          id={ids.id}
          aria-labelledby={`${ids.labelId} ${valueId}`}
          aria-describedby={ids.describedBy}
          aria-invalid={!!field.error || undefined}
          className={`${controls.input} ${selectStyles.trigger}`}
        >
          <span id={valueId}>{selected?.label ?? placeholder}</span>
          <CaretDownIcon size={18} className={styles.chevron} aria-hidden="true" />
        </Combobox.Trigger>
        <Combobox.Portal>
          <Combobox.Positioner
            align="start"
            sideOffset={6}
            collisionPadding={12}
            className={selectStyles.positioner}
          >
            <Combobox.Popup
              aria-label={field.label}
              initialFocus={searchRef}
              className={`${selectStyles.popup} ${styles.searchPopup}`}
              data-combobox-popup=""
            >
              <Combobox.InputGroup className={styles.searchGroup}>
                <MagnifyingGlassIcon size={16} className={styles.searchIcon} aria-hidden="true" />
                <Combobox.Input
                  ref={searchRef}
                  aria-label={searchLabel}
                  placeholder={searchPlaceholder}
                  className={`${controls.input} ${styles.search}`}
                />
                <Combobox.Clear
                  keepMounted
                  tabIndex={0}
                  hidden={!query}
                  aria-label={clearLabel}
                  className={`${controls.button} ${controls.ghost} ${styles.clear}`}
                >
                  <XIcon size={16} aria-hidden="true" />
                </Combobox.Clear>
              </Combobox.InputGroup>
              <Combobox.Empty><span className={styles.empty}>{emptyLabel}</span></Combobox.Empty>
              <Combobox.List className={styles.list}>
                {(option: SelectOption) => (
                  <Combobox.Item
                    key={option.value}
                    value={option}
                    disabled={option.disabled}
                    className={`${selectStyles.item} ${styles.option}`}
                  >
                    <span>{option.label}</span>
                    <Combobox.ItemIndicator className={selectStyles.check}>
                      <CheckIcon size={18} aria-hidden="true" />
                    </Combobox.ItemIndicator>
                  </Combobox.Item>
                )}
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
    </FieldFrame>
  );
}
