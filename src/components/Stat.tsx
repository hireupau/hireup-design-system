import type { ComponentProps, ReactNode } from 'react';
import { cx } from '../lib/cx';
import { InfoIcon } from './icons';
import './Stat.base.css';

export interface StatBarItem {
  /** Small label above the value: "Confirmed this week". */
  caption: ReactNode;
  /** The figure: "$435.55". */
  value: ReactNode;
  /** Optional `ActionLink` under the value. */
  action?: ReactNode;
}

export interface StatBarProps extends ComponentProps<'section'> {
  /** Two to four figures, shown side by side with hairlines between. */
  items: StatBarItem[];
}

/** A raised white bar of key figures, such as earnings at the top of a dashboard. One per page. */
export function StatBar({ items, className, ...props }: StatBarProps) {
  return (
    <section {...props} className={cx('ds-stat-bar', className)}>
      {items.map((item, i) => (
        <div key={i} className="ds-stat-bar-item">
          <p className="ds-stat-bar-caption">{item.caption}</p>
          <p className="ds-stat-bar-value">{item.value}</p>
          {item.action}
        </div>
      ))}
    </section>
  );
}

export type StatTileTone = 'default' | 'success' | 'pending' | 'accent';

export interface StatTileProps extends ComponentProps<'div'> {
  /** The number. */
  value: ReactNode;
  /** What it counts: "Confirmed sessions". */
  label: ReactNode;
  /** `success` (mint) for confirmed, `pending` (dashed) for waiting, `accent` (tint) for opportunities. Default `default`. */
  tone?: StatTileTone;
  /** Short explanation shown on hover of the info icon and read by screen readers. */
  hint?: string;
}

/** A count with a label, laid out in a row of three. Wrap tiles in `StatTiles`. */
export function StatTile({ value, label, tone = 'default', hint, className, ...props }: StatTileProps) {
  return (
    <div {...props} data-tone={tone} className={cx('ds-stat-tile', className)}>
      <div className="ds-stat-tile-top">
        <span className="ds-stat-tile-value">{value}</span>
        {hint && (
          <span className="ds-stat-tile-hint" title={hint} role="img" aria-label={hint}>
            <InfoIcon />
          </span>
        )}
      </div>
      <span className="ds-stat-tile-label">{label}</span>
    </div>
  );
}

/** A row of `StatTile`s, three across, stacking on narrow screens. */
export function StatTiles({ className, ...props }: ComponentProps<'div'>) {
  return <div {...props} className={cx('ds-stat-tiles', className)} />;
}
