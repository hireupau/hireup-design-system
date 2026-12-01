import type { ComponentProps, ReactNode } from 'react';
import { cx } from '../lib/cx';
import './Timeline.base.css';

export interface DateBadgeProps extends ComponentProps<'span'> {
  /** Short weekday: "Tue". Shown uppercase. */
  weekday: string;
  /** Day of the month: "24". */
  day: string | number;
  /** Today: dark badge (`color-surface-inverse`). */
  today?: boolean;
}

/** A round date marker: weekday over day number. Dark for today, white otherwise. */
export function DateBadge({ weekday, day, today, className, ...props }: DateBadgeProps) {
  return (
    <span {...props} data-today={today || undefined} className={cx('ds-date-badge', className)}>
      <span className="ds-date-badge-weekday">{weekday}</span>
      <span className="ds-date-badge-day">{day}</span>
    </span>
  );
}

function Root({ className, ...props }: ComponentProps<'ol'>) {
  return <ol {...props} className={cx('ds-timeline', className)} />;
}

export interface TimelineDayProps extends Omit<ComponentProps<'li'>, 'title'> {
  weekday: string;
  day: string | number;
  /** The day's heading: "Today", "Tomorrow", "Thursday". */
  label: ReactNode;
  today?: boolean;
  /** The day's cards: `BookingCard`s, a `Card`, a `Callout`. */
  children?: ReactNode;
}

function Day({ weekday, day, label, today, children, className, ...props }: TimelineDayProps) {
  return (
    <li {...props} className={cx('ds-timeline-day', className)}>
      <DateBadge weekday={weekday} day={day} today={today} aria-hidden="true" />
      <div className="ds-timeline-day-body">
        <h3 className="ds-timeline-day-label">
          {label}
          <span className="ds-visually-hidden">
            , {weekday} {day}
          </span>
        </h3>
        <div className="ds-timeline-day-items">{children}</div>
      </div>
    </li>
  );
}

/** A schedule down the page: a date badge and a connecting line on the left, each day's cards on the right. */
export const Timeline = { Root, Day };
