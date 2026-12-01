import type { ComponentProps, ReactNode } from 'react';
import { cx } from '../lib/cx';
import './Chip.base.css';

export interface ChipProps extends ComponentProps<'span'> {
  /** A 14px icon before the label. */
  icon?: ReactNode;
  /** A 36px round picture before the label (an `Avatar` or an image), for people or artists. */
  avatar?: ReactNode;
  /** A small mint count on the top-right corner: 8 shows "+8". */
  count?: number;
  /** `sm`: 12px text, for dense lists. */
  size?: 'sm' | 'md';
}

/** A static white pill naming one thing about a person: a support type, a value, an interest, a compliment. Not clickable. */
export function Chip({ icon, avatar, count, size = 'md', children, className, ...props }: ChipProps) {
  return (
    <span {...props} data-size={size} data-avatar={avatar ? '' : undefined} className={cx('ds-chip', className)}>
      {avatar && <span className="ds-chip-avatar">{avatar}</span>}
      {icon && (
        <span className="ds-chip-icon" aria-hidden="true">
          {icon}
        </span>
      )}
      {children}
      {count !== undefined && (
        <>
          <span className="ds-chip-count" aria-hidden="true">
            +{count}
          </span>
          <span className="ds-visually-hidden"> ({count} more)</span>
        </>
      )}
    </span>
  );
}

/** Wraps `Chip`s in rows with 12px gaps. */
export function ChipGroup({ className, ...props }: ComponentProps<'div'>) {
  return <div {...props} className={cx('ds-chip-group', className)} />;
}
