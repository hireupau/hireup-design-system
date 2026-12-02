import type { ComponentProps, ReactNode } from 'react';
import { cx } from '../lib/cx';
import './EmptyState.base.css';

export interface EmptyStateProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** A 28px icon, shown in an arch tile on the left. */
  icon?: ReactNode;
  /** One short line: "No sessions booked yet". */
  title?: ReactNode;
  /** What will show here, or what to do next. */
  description?: ReactNode;
  /** Usually one `ActionLink`. */
  action?: ReactNode;
}

/** A white card standing in for content that isn't there yet: an icon, a title, a line and an action. */
export function EmptyState({ icon, title, description, action, className, ...props }: EmptyStateProps) {
  return (
    <div {...props} data-icon={icon ? '' : undefined} className={cx('ds-empty-state', className)}>
      {icon && (
        <span className="ds-empty-state-icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <div className="ds-empty-state-text">
        {title && <p className="ds-empty-state-title">{title}</p>}
        {description && <p className="ds-empty-state-description">{description}</p>}
      </div>
      {action}
    </div>
  );
}
