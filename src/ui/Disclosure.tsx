import type { ReactNode } from 'react';
import { Accordion as BaseAccordion } from '@base-ui/react/accordion';
import { Collapsible as BaseCollapsible } from '@base-ui/react/collapsible';
import { CaretDownIcon } from '@phosphor-icons/react';
import s from './Disclosure.module.scss';

interface AccordionItem<Value extends string> {
  value: Value;
  title: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export function Accordion<Value extends string>({
  label, items, value, onValueChange, multiple, disabled,
}: {
  label: string;
  items: readonly AccordionItem<Value>[];
  value: Value[];
  onValueChange: (value: Value[]) => void;
  multiple?: boolean;
  disabled?: boolean;
}) {
  return (
    <BaseAccordion.Root role="group" aria-label={label} className={s.group} value={value} multiple={multiple}
      disabled={disabled} onValueChange={onValueChange} keepMounted>
      {items.map(item => (
        <BaseAccordion.Item key={item.value} value={item.value} disabled={item.disabled}>
          <BaseAccordion.Header className={s.heading}>
            <BaseAccordion.Trigger className={s.trigger}>
              <span>{item.title}</span>
              <CaretDownIcon className={s.caret} aria-hidden />
            </BaseAccordion.Trigger>
          </BaseAccordion.Header>
          <BaseAccordion.Panel className={`${s.panel} ${s.accordionPanel}`} inert={!value.includes(item.value)}>
            <div className={s.content}>{item.content}</div>
          </BaseAccordion.Panel>
        </BaseAccordion.Item>
      ))}
    </BaseAccordion.Root>
  );
}

export function Collapsible({ label, children, open, onOpenChange, disabled }: {
  label: string;
  children: ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <BaseCollapsible.Root open={open} onOpenChange={onOpenChange} disabled={disabled}>
      <BaseCollapsible.Trigger className={s.trigger}>
        <span>{label}</span>
        <CaretDownIcon className={s.caret} aria-hidden />
      </BaseCollapsible.Trigger>
      <BaseCollapsible.Panel className={`${s.panel} ${s.collapsiblePanel}`} keepMounted inert={!open}>
        <div className={s.content}>{children}</div>
      </BaseCollapsible.Panel>
    </BaseCollapsible.Root>
  );
}
