import type { ComponentProps, ReactNode } from 'react';
import { cx } from '../lib/cx';
import { LockIcon } from './icons';
import './NavRail.base.css';

export interface NavRailItem {
  id: string;
  label: string;
  /** A 16px icon. */
  icon: ReactNode;
  /** Show the yellow attention dot for something new. */
  dot?: boolean;
  /** Render as a link instead of a button. */
  href?: string;
  /** Not available yet: dimmed, with a small lock and `lockedHint` as its tooltip. Clicking it still calls `onValueChange`, so the page can explain. */
  locked?: boolean;
  lockedHint?: string;
}

export interface NavRailProps extends Omit<ComponentProps<'nav'>, 'onSelect'> {
  items: NavRailItem[];
  /** The id of the current page. */
  value?: string;
  onValueChange?: (id: string) => void;
  /** The brand mark at the top. */
  brand?: ReactNode;
}

/** The app's main navigation: a narrow white rail fixed to the left, with icon-and-label items. One per app. */
export function NavRail({ items, value, onValueChange, brand, className, 'aria-label': ariaLabel = 'Main', ...props }: NavRailProps) {
  return (
    <nav {...props} aria-label={ariaLabel} className={cx('ds-nav-rail', className)}>
      {brand && <div className="ds-nav-rail-brand">{brand}</div>}
      <ul className="ds-nav-rail-list">
        {items.map((item) => {
          const current = item.id === value;
          const inner = (
            <>
              <span className="ds-nav-rail-icon" data-locked={item.locked || undefined} title={item.locked ? item.lockedHint : undefined}>
                {item.icon}
                {item.locked && <LockIcon className="ds-nav-rail-lock" />}
              </span>
              <span className="ds-nav-rail-label">{item.label}</span>
              {item.dot && <span className="ds-nav-rail-dot" aria-label="New" role="img" />}
            </>
          );
          return (
            <li key={item.id}>
              {item.href ? (
                <a href={item.href} className="ds-nav-rail-item ds-focus-ring" aria-current={current ? 'page' : undefined} onClick={() => onValueChange?.(item.id)}>
                  {inner}
                </a>
              ) : (
                <button type="button" className="ds-nav-rail-item ds-focus-ring" aria-current={current ? 'page' : undefined} onClick={() => onValueChange?.(item.id)}>
                  {inner}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
