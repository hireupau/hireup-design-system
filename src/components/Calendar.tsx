import type { ComponentProps, CSSProperties, ReactNode } from 'react';
import { cx } from '../lib/cx';
import './Calendar.base.css';

export type CalendarEventKind = 'confirmed' | 'pending' | 'cancelled' | 'personal' | 'gap';

export interface CalendarDay {
  /** "Mon". */
  weekday: string;
  /** Day of the month. */
  day: string | number;
  today?: boolean;
  /** Hours the person is available, [from, to] in 24h decimals ([9, 17] = 9am–5pm), shown as a lavender band. `null`: not available. */
  available?: [number, number] | null;
}

export interface CalendarEvent {
  /** Index into `days`. */
  day: number;
  /** Start and end in 24h decimals: 9.5 = 9:30am. */
  start: number;
  end: number;
  /** Who or what: "Leila L", "Fitness". */
  title: ReactNode;
  /** The time as written: "9am – 11:30am". */
  time: ReactNode;
  /** One short line: "Weekly outing". */
  detail?: ReactNode;
  /** confirmed (navy), pending (dashed), cancelled (pink, struck through), personal (yellow, from another calendar), gap (open time to fill). */
  kind: CalendarEventKind;
  /** Footer label: "Hireup client" (default for bookings) or "Google Calendar". */
  source?: ReactNode;
  onClick?: () => void;
}

export interface WeekCalendarProps extends ComponentProps<'div'> {
  days: CalendarDay[];
  events: CalendarEvent[];
  /** First and last hour shown. Default 8 and 17. */
  startHour?: number;
  endHour?: number;
  /** Draws the current-time line on today's column, in 24h decimals. */
  now?: number;
}

const HOUR = 3.5625; // rem per hour (57px)
const fmtHour = (h: number) => `${((h + 11) % 12) + 1}${h < 12 ? 'am' : 'pm'}`;

/** A week of bookings by hour: a column per day with availability, bookings, personal events and gaps. Pair it with `CalendarLegend`. */
export function WeekCalendar({ days, events, startHour = 8, endHour = 17, now, className, ...props }: WeekCalendarProps) {
  const hours = Array.from({ length: endHour - startHour + 1 }, (_, i) => startHour + i);
  const y = (h: number) => `${(h - startHour) * HOUR}rem`;
  const kindLabel: Record<CalendarEventKind, string> = { confirmed: 'Confirmed', pending: 'Pending', cancelled: 'Cancelled', personal: 'Personal', gap: 'Open gap' };
  return (
    <div {...props} className={cx('ds-week-calendar', className)} style={{ '--ds-cal-hours': endHour - startHour, ...props.style } as CSSProperties}>
      <div className="ds-week-calendar-hours" aria-hidden="true">
        {hours.map((h) => (
          <span key={h} className="ds-week-calendar-hour" style={{ top: y(h) }}>
            {fmtHour(h)}
          </span>
        ))}
      </div>
      {days.map((d, i) => (
        <section key={i} className="ds-week-calendar-day" aria-label={`${d.weekday} ${d.day}${d.today ? ', today' : ''}`}>
          <div className="ds-week-calendar-date" data-today={d.today || undefined}>
            <span className="ds-week-calendar-weekday">{d.weekday}</span>
            <span className="ds-week-calendar-daynum">{d.day}</span>
          </div>
          <div className="ds-week-calendar-body">
            {d.available ? (
              <div className="ds-week-calendar-available" style={{ top: y(d.available[0]), height: `${(d.available[1] - d.available[0]) * HOUR}rem` }} aria-hidden="true" />
            ) : (
              <p className="ds-week-calendar-unavailable">Not available</p>
            )}
            {d.today && now !== undefined && now >= startHour && now <= endHour && <div className="ds-week-calendar-now" style={{ top: y(now) }} aria-label="Now" role="img" />}
            <ul className="ds-week-calendar-events">
              {events
                .filter((e) => e.day === i)
                .map((e, j) => {
                  const Tag = e.onClick ? 'button' : 'div';
                  return (
                    <li key={j} className="ds-week-calendar-slot" style={{ top: y(e.start), height: `${(e.end - e.start) * HOUR}rem` }}>
                      <Tag type={e.onClick ? 'button' : undefined} onClick={e.onClick} className={cx('ds-week-calendar-event', e.onClick && 'ds-focus-ring')} data-kind={e.kind}>
                        <span className="ds-visually-hidden">{kindLabel[e.kind]}: </span>
                        <span className="ds-week-calendar-event-title">{e.title}</span>
                        <span className="ds-week-calendar-event-time">{e.time}</span>
                        {e.detail && <span className="ds-week-calendar-event-detail">{e.detail}</span>}
                        {e.kind !== 'gap' && <span className="ds-week-calendar-event-source">{e.source ?? (e.kind === 'personal' ? 'Google Calendar' : 'Hireup client')}</span>}
                      </Tag>
                    </li>
                  );
                })}
            </ul>
          </div>
        </section>
      ))}
    </div>
  );
}

const LEGEND: [CalendarEventKind | 'available', string][] = [
  ['confirmed', 'Confirmed'],
  ['pending', 'Pending'],
  ['cancelled', 'Cancelled'],
  ['personal', 'Personal'],
  ['gap', 'Open gap'],
  ['available', 'Available'],
];

/** The key to a `WeekCalendar`'s colours, in a 3 × 2 grid. Pass `items` to show only some kinds or to name them in the reader's words, such as a client's calendar. */
export function CalendarLegend({ items = LEGEND, className, ...props }: ComponentProps<'ul'> & { items?: [CalendarEventKind | 'available', string][] }) {
  return (
    <ul {...props} aria-label="Key" className={cx('ds-calendar-legend', className)}>
      {items.map(([kind, label]) => (
        <li key={kind} className="ds-calendar-legend-item">
          <span className="ds-calendar-legend-swatch" data-kind={kind} aria-hidden="true" />
          {label}
        </li>
      ))}
    </ul>
  );
}

export interface DateRangeSwitcherProps extends ComponentProps<'div'> {
  /** The range shown: "23 Nov – 29 Nov". */
  label: ReactNode;
  onPrevious?: () => void;
  onNext?: () => void;
  /** What a step is, for the buttons' labels: "week". */
  unit?: string;
}

/** A pill with previous and next arrows around a date range: ‹ 23 Nov – 29 Nov ›. */
export function DateRangeSwitcher({ label, onPrevious, onNext, unit = 'week', className, ...props }: DateRangeSwitcherProps) {
  const chevron = (d: string) => (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
  return (
    <div {...props} className={cx('ds-date-range', className)}>
      <button type="button" className="ds-date-range-step ds-focus-ring" onClick={onPrevious} aria-label={`Previous ${unit}`}>
        {chevron('M10 3.5 5.5 8l4.5 4.5')}
      </button>
      <span className="ds-date-range-label" aria-live="polite">
        {label}
      </span>
      <button type="button" className="ds-date-range-step ds-focus-ring" onClick={onNext} aria-label={`Next ${unit}`}>
        {chevron('M6 3.5 10.5 8 6 12.5')}
      </button>
    </div>
  );
}

export interface SyncStatusProps extends ComponentProps<'div'> {
  /** What it's connected to: "Connected with Google Calendar". */
  source: ReactNode;
  /** A small logo or icon before the source. */
  icon?: ReactNode;
  /** "Last updated: 10:10am". */
  updated?: ReactNode;
}

/** A muted line saying where data comes from and when it last refreshed. */
export function SyncStatus({ source, icon, updated, className, ...props }: SyncStatusProps) {
  return (
    <div {...props} className={cx('ds-sync-status', className)}>
      <span className="ds-sync-status-source">
        {icon && (
          <span className="ds-sync-status-icon" aria-hidden="true">
            {icon}
          </span>
        )}
        {source}
      </span>
      {updated && (
        <span className="ds-sync-status-updated">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M13 3.5v3h-3M3 12.5v-3h3" />
            <path d="M12.6 6.5A5 5 0 0 0 3.7 5M3.4 9.5a5 5 0 0 0 8.9 1.5" />
          </svg>
          {updated}
        </span>
      )}
    </div>
  );
}
