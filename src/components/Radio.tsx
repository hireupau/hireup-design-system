import type { ReactNode } from 'react';
import { Radio as BaseRadio } from '@base-ui/react/radio';
import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group';
import { cx, withClass } from '../lib/cx';
import './Radio.base.css';

export function RadioGroup({ className, ...props }: BaseRadioGroup.Props) {
  return <BaseRadioGroup {...props} className={withClass('ds-radio-group', className)} />;
}

export interface RadioProps extends Omit<BaseRadio.Root.Props, 'children'> {
  /** Label text, rendered to the right of the circle. */
  children?: ReactNode;
}

/** One option inside a `RadioGroup`. */
export function Radio({ children, className, ...props }: RadioProps) {
  const dot = (
    <BaseRadio.Root {...props} className={withClass(cx('ds-radio', 'ds-focus-ring'), className)}>
      <BaseRadio.Indicator className="ds-radio-indicator" />
    </BaseRadio.Root>
  );
  if (children == null) return dot;
  return (
    <label className="ds-choice-label">
      {dot}
      {children}
    </label>
  );
}
