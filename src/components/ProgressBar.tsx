import type { ReactNode } from 'react';
import { Progress } from '@base-ui/react/progress';
import { withClass } from '../lib/cx';
import './ProgressBar.base.css';

export interface ProgressBarProps extends Omit<Progress.Root.Props, 'children'> {
  /** 0–100. */
  value: number;
  /** Names the bar for screen readers: "Profile complete". */
  label: string;
  /** Show the percentage after the bar. Default `true`. */
  showValue?: boolean;
  /** `md` (default): a 20px bar. `sm`: a slim 8px bar, for inside a `Callout` whose title already gives the number. */
  size?: 'sm' | 'md';
  children?: ReactNode;
}

/** A rounded bar showing how far along something is, with the percentage beside it, such as profile completion. */
export function ProgressBar({ value, label, showValue = true, size = 'md', className, ...props }: ProgressBarProps) {
  return (
    <Progress.Root {...props} value={value} aria-label={label} data-size={size} className={withClass('ds-progress', className)}>
      <Progress.Track className="ds-progress-track">
        <Progress.Indicator className="ds-progress-indicator" />
      </Progress.Track>
      {showValue && <Progress.Value className="ds-progress-value" />}
    </Progress.Root>
  );
}
