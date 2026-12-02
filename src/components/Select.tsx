import type { ReactNode } from 'react';
import { Select as BaseSelect } from '@base-ui/react/select';
import { cx } from '../lib/cx';
import { CheckIcon, ChevronUpDownIcon } from './icons';
import './Select.base.css';

export interface SelectItem {
  label: ReactNode;
  value: string;
  disabled?: boolean;
}

export interface SelectProps<Value extends string = string>
  extends Omit<BaseSelect.Root.Props<Value>, 'items' | 'children'> {
  items: SelectItem[];
  /** Visible label above the trigger. Omit when the select sits inside a labelled `Field`. */
  label?: ReactNode;
  placeholder?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function Select<Value extends string = string>({
  items,
  label,
  placeholder = 'Select…',
  size = 'md',
  className,
  ...props
}: SelectProps<Value>) {
  return (
    <BaseSelect.Root {...props} items={items}>
      <div className={cx('ds-select', className)}>
        {label != null && <BaseSelect.Label className="ds-field-label">{label}</BaseSelect.Label>}
        <BaseSelect.Trigger data-size={size} className="ds-select-trigger ds-focus-ring">
          <BaseSelect.Value className="ds-select-value" placeholder={placeholder} />
          <BaseSelect.Icon className="ds-select-icon">
            <ChevronUpDownIcon />
          </BaseSelect.Icon>
        </BaseSelect.Trigger>
      </div>
      <BaseSelect.Portal>
        <BaseSelect.Positioner className="ds-positioner" sideOffset={4} alignItemWithTrigger={false}>
          <BaseSelect.Popup className="ds-popup ds-select-popup">
            <BaseSelect.List className="ds-select-list">
              {items.map((item) => (
                <BaseSelect.Item
                  key={item.value}
                  value={item.value}
                  disabled={item.disabled}
                  className="ds-list-item ds-select-item"
                >
                  <BaseSelect.ItemText>{item.label}</BaseSelect.ItemText>
                  <BaseSelect.ItemIndicator className="ds-select-item-indicator">
                    <CheckIcon />
                  </BaseSelect.ItemIndicator>
                </BaseSelect.Item>
              ))}
            </BaseSelect.List>
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
}
