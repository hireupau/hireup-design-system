import type { ComponentProps, ReactNode } from 'react';
import { cx } from '../lib/cx';
import './Details.base.css';

export interface IconListItem {
  /** A 14–16px icon. */
  icon: ReactNode;
  label: ReactNode;
}

export interface IconListProps extends ComponentProps<'ul'> {
  items: IconListItem[];
  /** `muted` (default) for checklists and statuses; `strong` for facts such as personal details and documents. */
  tone?: 'muted' | 'strong' | 'accent';
  /** `2`: two columns, as for "Why they are a good fit". */
  columns?: 1 | 2;
}

/** A short list of facts or checks, each with a small icon: "Confirmed by David", "Working with Children Check". */
export function IconList({ items, tone = 'muted', columns = 1, className, ...props }: IconListProps) {
  return (
    <ul {...props} data-tone={tone} data-columns={columns} className={cx('ds-icon-list', className)}>
      {items.map((item, i) => (
        <li key={i} className="ds-icon-list-item">
          <span className="ds-icon-list-icon" aria-hidden="true">
            {item.icon}
          </span>
          <span>{item.label}</span>
        </li>
      ))}
    </ul>
  );
}

export interface KeyValueItem {
  label: ReactNode;
  value: ReactNode;
}

export interface KeyValueListProps extends ComponentProps<'dl'> {
  items: KeyValueItem[];
  /** `plain` (default): rows of label and value, muted. `boxed`: a grey box, as for "Pay estimate". `strong`: dark labels, as for preferences. */
  variant?: 'plain' | 'boxed' | 'strong';
}

/** Labels with values on one line each: availability by day, a pay estimate, yes/no preferences. */
export function KeyValueList({ items, variant = 'plain', className, ...props }: KeyValueListProps) {
  return (
    <dl {...props} data-variant={variant} className={cx('ds-key-value-list', className)}>
      {items.map((item, i) => (
        <div key={i} className="ds-key-value-row">
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export interface LabelledTextProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** The short label above: "Mobility". */
  label: ReactNode;
  /** The text, in muted body. */
  children?: ReactNode;
}

/** A small dark label above a muted paragraph, for notes in a plan: "Communication" → how to talk with someone. */
export function LabelledText({ label, children, className, ...props }: LabelledTextProps) {
  return (
    <div {...props} className={cx('ds-labelled-text', className)}>
      <p className="ds-labelled-text-label">{label}</p>
      <div className="ds-labelled-text-body">{children}</div>
    </div>
  );
}

export interface StatusNoteProps extends ComponentProps<'div'> {
  /** A 24px icon, such as a face, shown in a white circle. */
  icon: ReactNode;
  /** A small muted label above the note: "Update from David". */
  label?: ReactNode;
  children?: ReactNode;
}

/** A short quoted update from a person, with an icon, on a lavender ground: "Feeling tired, but still keen…". */
export function StatusNote({ icon, label, children, className, ...props }: StatusNoteProps) {
  return (
    <div {...props} className={cx('ds-status-note-wrap', className)}>
      {label && <p className="ds-status-note-label">{label}</p>}
      <div className="ds-status-note">
        <span className="ds-status-note-icon" aria-hidden="true">
          {icon}
        </span>
        <p className="ds-status-note-text">{children}</p>
      </div>
    </div>
  );
}
