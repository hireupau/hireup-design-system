import type { ReactNode } from 'react';
import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox';
import { cx, withClass } from '../lib/cx';
import { CheckIcon, MinusIcon } from './icons';
import './Checkbox.base.css';

export interface CheckboxProps extends Omit<BaseCheckbox.Root.Props, 'children'> {
  /** Label text, rendered to the right of the box. */
  children?: ReactNode;
}

export function Checkbox({ children, className, indeterminate, ...props }: CheckboxProps) {
  const box = (
    <BaseCheckbox.Root
      {...props}
      indeterminate={indeterminate}
      className={withClass(cx('ds-checkbox', 'ds-focus-ring'), className)}
    >
      <BaseCheckbox.Indicator className="ds-checkbox-indicator">
        {indeterminate ? <MinusIcon /> : <CheckIcon />}
      </BaseCheckbox.Indicator>
    </BaseCheckbox.Root>
  );
  if (children == null) return box;
  return (
    <label className="ds-choice-label">
      {box}
      {children}
    </label>
  );
}
