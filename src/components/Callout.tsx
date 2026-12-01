import type { ComponentProps, ReactNode } from 'react';
import { cx } from '../lib/cx';
import './Callout.base.css';

export interface CalloutProps extends Omit<ComponentProps<'aside'>, 'title'> {
  /** One line saying what's on offer: "Earn up to $205.24 on Friday afternoon". */
  title: ReactNode;
  /** Why it fits, in one sentence. */
  description?: ReactNode;
  /** Usually an `ActionLink`: "Fill this gap". */
  action?: ReactNode;
  /** Content under the description, such as a small `ProgressBar`. */
  children?: ReactNode;
  /** `sm` (default): 14px title, for schedule gaps. `lg`: 18px title and body text, for a page-level prompt such as profile completion. */
  size?: 'sm' | 'lg';
  /** `accent` (default): lavender with a dark edge. `neutral`: page-coloured with a hairline, for a quieter insight. */
  tone?: 'accent' | 'neutral';
}

/** A tinted suggestion with a dark edge, placed among cards to point out an opportunity. At most one per section. */
export function Callout({ title, description, action, children, size = 'sm', tone = 'accent', className, ...props }: CalloutProps) {
  return (
    <aside {...props} data-size={size} data-tone={tone} className={cx('ds-callout', className)}>
      <div className="ds-callout-text">
        <p className="ds-callout-title">{title}</p>
        {description && <p className="ds-callout-description">{description}</p>}
        {children}
      </div>
      {action}
    </aside>
  );
}
