import type { ReactNode } from 'react';
import { Switch as BaseSwitch } from '@base-ui/react/switch';
import { cx, withClass } from '../lib/cx';
import './Switch.base.css';

export interface SwitchProps extends Omit<BaseSwitch.Root.Props, 'children'> {
  /** Label text, rendered to the right of the track. */
  children?: ReactNode;
}

/** An on/off toggle that takes effect immediately. Use Checkbox inside forms that submit. */
export function Switch({ children, className, ...props }: SwitchProps) {
  const track = (
    <BaseSwitch.Root {...props} className={withClass(cx('ds-switch', 'ds-focus-ring'), className)}>
      <BaseSwitch.Thumb className="ds-switch-thumb" />
    </BaseSwitch.Root>
  );
  if (children == null) return track;
  return (
    <label className="ds-choice-label">
      {track}
      {children}
    </label>
  );
}
