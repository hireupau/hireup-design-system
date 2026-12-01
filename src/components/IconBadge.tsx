import type { ComponentProps } from 'react';
import { cx } from '../lib/cx';
import './IconBadge.base.css';

export interface IconBadgeProps extends ComponentProps<'span'> {
  /** Tint behind the icon. Default `accent`; `danger` for cancellations and problems. */
  tone?: 'accent' | 'danger' | 'success';
  /** 32 / 48px. Default `md` (48px). */
  size?: 'sm' | 'md';
}

/** A round tinted circle holding one icon (20px), used as the leading visual of a row when there is no person. Decorative. */
export function IconBadge({ tone = 'accent', size = 'md', className, ...props }: IconBadgeProps) {
  return <span aria-hidden="true" {...props} data-tone={tone} data-size={size} className={cx('ds-icon-badge', className)} />;
}
