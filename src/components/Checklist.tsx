import type { ComponentProps, ReactNode } from 'react';
import { cx } from '../lib/cx';
import './Checklist.base.css';

export interface ChecklistItem {
  label: ReactNode;
  done?: boolean;
}

export interface ChecklistProps extends Omit<ComponentProps<'ul'>, 'children'> {
  items: ChecklistItem[];
}

function Circle({ done }: { done?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" className="ds-checklist-icon">
      <circle cx="8" cy="8" r="6.75" fill={done ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" />
      {done && <path d="M5 8.2l2 2 4-4.4" fill="none" stroke="var(--color-text-inverse)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
}

/** A grey box of to-dos, each ticked off when done: "What to do next", "Verified documents". */
export function Checklist({ items, className, ...props }: ChecklistProps) {
  return (
    <ul {...props} className={cx('ds-checklist', className)}>
      {items.map((item, i) => (
        <li key={i} className="ds-checklist-item" data-done={item.done ? '' : undefined}>
          <Circle done={item.done} />
          <span>
            {item.label}
            {item.done && <span className="ds-visually-hidden"> (done)</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}
