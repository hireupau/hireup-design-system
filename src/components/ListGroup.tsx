import type { ComponentProps, ReactNode } from 'react';
import { cx } from '../lib/cx';
import './ListGroup.base.css';

/** A rounded white panel of rows separated by hairlines, such as the notifications list. Holds `ListRow`s. */
export function ListGroup({ className, ...props }: ComponentProps<'ul'>) {
  return <ul {...props} className={cx('ds-list-group', className)} />;
}

export interface ListRowProps extends Omit<ComponentProps<'li'>, 'title'> {
  /** Leading visual: an `IconBadge`, or an `Avatar` (48px, `shape="arch"` for a photo). */
  leading?: ReactNode;
  /** A `Tag` above the title. */
  tag?: ReactNode;
  /** The row's title, in the `title` text style. */
  title: ReactNode;
  /** One line of detail under the title, in `color-text-muted`. */
  description?: ReactNode;
  /** Trailing action, usually an `ActionLink`. */
  action?: ReactNode;
}

/** One row of a `ListGroup`: leading visual, optional tag, title, description and a trailing action. */
export function ListRow({ leading, tag, title, description, action, className, ...props }: ListRowProps) {
  return (
    <li {...props} className={cx('ds-list-row', className)}>
      {leading && <div className="ds-list-row-leading">{leading}</div>}
      <div className="ds-list-row-content">
        {tag}
        <p className="ds-list-row-title">{title}</p>
        {description && <p className="ds-list-row-description">{description}</p>}
      </div>
      {action && <div className="ds-list-row-action">{action}</div>}
    </li>
  );
}
